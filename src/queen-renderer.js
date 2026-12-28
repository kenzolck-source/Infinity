// Static indexed geometry, GPU skinning, and three material maps. The only
// per-frame upload is the pose palette (three vec4 rows per moving bone).
(function (global) {
  "use strict";
  const boneCount=global.QueenSkeleton.bones.length;
  const vertex=`
    precision highp float;
    attribute vec3 position, normal;
    attribute vec2 uv;
    attribute vec4 joints, weights;
    uniform vec4 pose[${3*boneCount}];
    uniform vec4 camera;
    uniform vec2 orbit;
    varying vec3 p,n;
    varying vec2 st;
    vec4 row(int offset) {
      return weights.x * pose[int(joints.x)*3+offset]
           + weights.y * pose[int(joints.y)*3+offset]
           + weights.z * pose[int(joints.z)*3+offset]
           + weights.w * pose[int(joints.w)*3+offset];
    }
    vec3 turn(vec3 v) {
      float z=v.z*orbit.x-v.x*orbit.y;
      return vec3(v.x*orbit.x+v.z*orbit.y,v.y+.28*(z-v.z),z);
    }
    void main() {
      vec4 v=vec4(position/48.,1.);
      vec4 x=row(0), y=row(1), z=row(2);
      p=turn(vec3(dot(x,v),dot(y,v),dot(z,v)));
      n=turn(vec3(dot(x.xyz,normal),dot(y.xyz,normal),dot(z.xyz,normal)));
      st=uv;
      float w=1.-p.z/1290.;
      gl_Position=vec4((p.x-camera.x)*camera.y,(camera.z-p.y)*camera.w,-p.z/1030.,w);
    }`;

  const fragment=`
    #extension GL_OES_standard_derivatives : enable
    precision highp float;
    varying vec3 p,n;
    varying vec2 st;
    uniform sampler2D shell,metal,relief;
    uniform vec3 lighting;
    vec3 bump(vec3 N) {
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec2 u=dFdx(st),v=dFdy(st);
      vec3 a=cross(dy,N),b=cross(N,dx);
      vec3 T=a*u.x+b*v.x,B=a*u.y+b*v.y;
      float k=inversesqrt(max(1.e-13,max(dot(T,T),dot(B,B))));
      vec3 normalMap=texture2D(relief,st).xyz*2.-1.;
      return normalize(N*normalMap.z+.8*k*(T*normalMap.x+B*normalMap.y));
    }
    void main(){
      vec3 view=normalize(vec3(-p.x,273.-p.y,1290.-p.z));
      vec3 N=bump(normalize(n));
      vec3 base=texture2D(shell,st).rgb;
      base=pow(base,vec3(1.09));
      vec2 mr=texture2D(metal,st).gb;
      vec3 R=reflect(-view,N);
      vec3 key=normalize(vec3(-.48,-.79,.5));
      vec3 fill=normalize(vec3(.95,-.45,-.27));
      float top=max(0.,dot(N,key));
      float rim=pow(1.-clamp(dot(N,view),0.,1.),3.);
      float gloss=mix(16.,90.,1.-mr.x);
      float shine=pow(max(0.,dot(R,key)),gloss);
      float side=pow(max(0.,dot(R,fill)),gloss*.58);
      float back=max(0.,dot(N,fill));
      vec3 ice=vec3(.63,.88,1.);
      vec3 fire=mix(vec3(1.,.61,.31),vec3(1.,.23,.06),lighting.x);
      vec3 coat=base*vec3(.9,.97,1.)*(.59+.86*top+.17*back);
      vec3 light=ice*(.72*shine+rim*(.16+.35*top)+.073*top)
                +fire*(side*.56+(.035+.34*rim)*back);
      float ambient=.56+.44*smoothstep(-120.,75.,p.z);
      float floorShade=1.-.41*smoothstep(492.,545.,p.y);
      vec3 result=coat+light*(.69+.34*mr.y)+lighting.y*vec3(.24,.09,.03)*max(0.,N.z);
      gl_FragColor=vec4(result*ambient*floorShade,1.);
    }`;

  async function unpack(asset) {
    if(asset.bones!==boneCount) throw Error("Queen skeleton version mismatch");
    const decoded=atob(asset.geometry);
    const bytes=new Uint8Array(decoded.length);
    for(let i=0;i<bytes.length;i++) bytes[i]=decoded.charCodeAt(i);
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    const data=new Uint8Array(await new Response(stream).arrayBuffer());
    const textures=await Promise.all(asset.textures.map(async url=>{
      const im=new Image();
      im.src=url;
      await im.decode();
      return im;
    }));
    const split=asset.vertices*24;
    if(data.length!==split+asset.triangles*6) throw Error("Invalid Queen model");
    return {vertices:data.subarray(0,split),indices:data.subarray(split),textures};
  }

  function frame(canvas,zoom,reach,fall) {
    const aspect=canvas.width/canvas.height;
    const h=Math.max(631,657/aspect)*(1-zoom*.42-.08*reach+.027*fall);
    return {scale:canvas.height/h,cy:296-zoom*111-11*reach};
  }

  function create(canvas,asset) {
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true});
    if(!gl || !gl.getExtension("OES_standard_derivatives") || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<3*boneCount+2) throw Error("WebGL unavailable");
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const uniform=name=>gl.getUniformLocation(program,name);
    const textures=asset.textures.map((image,i)=>{
      const texture=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.uniform1i(uniform(["shell","metal","relief"][i]),i);
      return texture;
    });
    const vertices=gl.createBuffer(), indices=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    gl.bufferData(gl.ARRAY_BUFFER,asset.vertices,gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,asset.indices,gl.STATIC_DRAW);
    for(const [name,size,type,normalized,offset] of [
      ["position",3,gl.SHORT,false,0],["normal",3,gl.BYTE,true,6],["uv",2,gl.UNSIGNED_SHORT,true,10],
      ["joints",4,gl.UNSIGNED_BYTE,false,14],["weights",4,gl.UNSIGNED_BYTE,true,18]
    ]) {
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,size,type,normalized,24,offset);
    }
    const pose=uniform("pose[0]"),camera=uniform("camera"),orbit=uniform("orbit"),lighting=uniform("lighting");
    const rows=new Float32Array(12*boneCount);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    function render(state) {
      const current=global.QueenMotion.animate(state);
      const {transforms,shock,reach,fall}=current;
      global.QueenMotion.palette(transforms,rows);
      const {scale,cy}=frame(canvas,state.near,reach,fall);
      const angle=state.angle || 0;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4fv(pose,rows);
      gl.uniform4f(camera,0,2*scale/canvas.width,cy,2*scale/canvas.height);
      gl.uniform2f(orbit,Math.cos(angle),Math.sin(angle));
      gl.uniform3f(lighting,state.rage,shock,0);
      gl.drawElements(gl.TRIANGLES,asset.indices.length/2,gl.UNSIGNED_SHORT,0);
      return current;
    }
    function dispose() {
      textures.forEach(t=>gl.deleteTexture(t));
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
    }
    return {render,dispose};
  }

  global.QueenRenderer={unpack,create,frame};
})(window);
