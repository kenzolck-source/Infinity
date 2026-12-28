// One transparent surface, one depth buffer, a shared rig for up to six players.
// No 3D library, large texture atlas or remote fetch on the browser side.
(function(global){
  "use strict";
  const vertex=`
    precision highp float;
    attribute vec3 pos,normal;
    attribute vec2 uv;
    attribute vec4 joints,weights;
    uniform vec4 bones[54];
    uniform vec4 frame;
    uniform float depth;
    varying vec2 st;
    varying vec3 n;
    varying float height,bindY;
    vec4 row(int k) {
      return bones[int(joints.x)*3+k]*weights.x+bones[int(joints.y)*3+k]*weights.y+
        bones[int(joints.z)*3+k]*weights.z+bones[int(joints.w)*3+k]*weights.w;
    }
    void main() {
      vec4 a=row(0),b=row(1),c=row(2),p=vec4(pos/30000.,1.);
      vec3 w=vec3(dot(a,p),dot(b,p),dot(c,p));
      st=uv;
      n=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));
      gl_Position=vec4(frame.xy+vec2(w.x,w.y-.17*w.z)*frame.zw,depth-w.z*.13,1.);
      height=w.y;
      bindY=pos.y/30000.;
    }`;
  const fragment=`
    precision mediump float;
    uniform sampler2D skin;
    uniform vec4 light;
    varying vec2 st;
    varying vec3 n;
    varying float height,bindY;
    uniform float ink;
    void main() {
      if (ink<.5 && bindY>.796) discard;
      vec3 N=normalize(n);
      vec4 tex=texture2D(skin,st);
      if (tex.a<.42) discard;
      vec3 base=tex.rgb;
      if (ink>2.5) {
        float key=step(-.21,dot(N,vec3(.39,.76,.41)));
        vec3 flatColor=base*mix(vec3(.78,.78,.92),vec3(1.02,1.025,1.07),key)+vec3(.036,.025,.052);
        flatColor+=vec3(.11,.23,.28)*light.x+vec3(.47,.15,.06)*light.z;
        gl_FragColor=vec4(flatColor*(1.-.46*light.w),1.);return;
      }
      if (ink>1.5){gl_FragColor=vec4(base+light.z*vec3(.32,.07,.025),1.);return;}
      vec3 key=normalize(vec3(.4,.8,.55));
      float sun=clamp(dot(N,key),-.2,1.);
      float edge=pow(1.-abs(N.z),3.);
      float back=max(0.,dot(N,vec3(-.78,.60,-.15)));
      float warm=max(0.,dot(N,vec3(.88,.28,-.25)));
      float spec=pow(max(0.,dot(normalize(key+vec3(0.,0.,1.)),N)),32.);
      vec3 frost=vec3(.43,.79,1.), gold=vec3(1.,.68,.32);
      vec3 under=vec3(.72,.85,1.);
      float rawLuma=dot(base,vec3(.3,.55,.15));
      base=mix(vec3(rawLuma),base,1.32);
      vec3 coat=base*(.85+.34*sun+.12*smoothstep(.12,.21,sun));
      coat*=mix(under,vec3(1.08,1.04,.99),.5+.5*sun);
      coat+=frost*back*(.10+.61*edge)+gold*warm*(.10+.46*edge)+vec3(.15*spec);
      coat+=vec3(.14,.29,.38)*light.x*(.36+.7*edge)+gold*light.y*(.32+warm);
      coat+=vec3(1.,.36,.26)*light.z*.64;
      coat*=.78+.22*smoothstep(-.04,.13,height);
      float value=dot(coat,vec3(.29,.59,.12));
      float steps=floor(clamp(value,0.,.95)*5.6);
      vec3 color=(coat+.025)/max(.055,value+.025);
      coat=mix(vec3(.055,.06,.14)+steps*vec3(.048,.047,.042),
        color*(.12+.187*steps)+vec3(.025,.021,.06),.59+.35*min(1.,steps*.5));
      if(ink>.5) coat=vec3(.046,.056,.10)+base*vec3(1.14,1.16,1.14)*(.76+.48*step(-.21,sun));
      coat+=frost*step(.64,back)*.19;
      float bw=dot(coat,vec3(.29,.59,.12));
      gl_FragColor=vec4(mix(coat,vec3(bw*.59),light.w*.9),1.);
    }`;

  function create(canvas){
    const gl=canvas.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true});
    if (!gl || gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<59) throw Error("WebGL unavailable");
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);
      gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const attributes=[
      ["pos",3,gl.SHORT,false,0],["normal",3,gl.BYTE,true,6],["uv",2,gl.UNSIGNED_SHORT,true,10],
      ["joints",4,gl.UNSIGNED_BYTE,false,14],["weights",4,gl.UNSIGNED_BYTE,true,18]
    ].map(([name,...args])=>{
      const id=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(id);
      return [id,...args];
    });
    const uniform=name=>gl.getUniformLocation(program,name);
    const bones=uniform("bones[0]"),frame=uniform("frame"),light=uniform("light"),depth=uniform("depth");
    const ink=uniform("ink");
    const meshes=new Map();
    function allocate(material) {
      if (meshes.has(material))return meshes.get(material);
      const vbo=gl.createBuffer(),ebo=gl.createBuffer(),texture=gl.createTexture();
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,material.vertices,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ebo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,material.indices,gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,material.solid?gl.NEAREST:gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,material.solid?gl.NEAREST:gl.LINEAR);
      for (const what of [gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_S])gl.texParameteri(gl.TEXTURE_2D,what,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,material.image);
      const entry={vbo,ebo,texture};
      meshes.set(material,entry);
      return entry;
    }
    function draw(mat,rows,item) {
      const entry=allocate(mat);
      gl.bindBuffer(gl.ARRAY_BUFFER,entry.vbo);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,entry.ebo);
      gl.bindTexture(gl.TEXTURE_2D,entry.texture);
      for (const [i,n,type,normal,off] of attributes)gl.vertexAttribPointer(i,n,type,normal,24,off);
      const {x,y,h,z,shade}=item;
      gl.uniform4f(frame,2*x/canvas.width-1,1-2*y/canvas.height,2*h/canvas.width,2*h/canvas.height);
      gl.uniform1f(depth,z);
      gl.uniform1f(ink,mat.mode==='relief'?3:mat.ink?2:mat.solid?1:0);
      gl.uniform4fv(bones,rows);
      gl.uniform4fv(light,shade);
      gl.drawElements(gl.TRIANGLES,mat.indices.length,gl.UNSIGNED_SHORT,0);
    }
    function clear() {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    }
    function release(mat) {
      if(!meshes.has(mat))return;
      const {vbo,ebo,texture}=meshes.get(mat);
      gl.deleteBuffer(vbo);gl.deleteBuffer(ebo);gl.deleteTexture(texture);
      meshes.delete(mat);
    }
    function dispose(){
      for(const key of meshes.keys())release(key);
      gl.deleteProgram(program);
      if(!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return {draw,clear,release,dispose,flush(){}};
  }

  function render(renderer,items) {
    renderer.clear();
    const rows=new Float32Array(12);
    for(const item of items) {
      const {actor,pose}=item;
      renderer.draw(actor.material,pose.rows,item);
      const face=pose.face;
      if (face) {
        const c=Math.cos(face.tilt)*face.size,s=Math.sin(face.tilt)*face.size;
        rows.set([c,s,0,face.base[0], -s,c,0,face.base[1], 0,0,1,face.base[2]]);
        renderer.draw(actor.material.face || global.CastFaces.mesh(actor.id||"zero",face.mood),rows,item);
      }
      for(const w of pose.weapons) {
        for(let i=0;i<3;i++) {
          for(let k=0;k<3;k++)rows[i*4+k]=w.basis[k][i];
          rows[i*4+3]=w.base[i];
        }
        renderer.draw(global.CastGear.mesh(w.type),rows,item);
      }
    }
    renderer.flush();
  }

  async function unpack(value) {
    const {rig,mode}=value;
    const raw=Uint8Array.from(atob(value.mesh),ch=>ch.charCodeAt(0));
    const data=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const split=value.vertices*24;
    if(data.byteLength!==split+value.triangles*6) throw Error("Invalid actor asset");
    const image=new Image();
    image.src=value.map;
    await image.decode();
    let face;
    if (rig.face) {
      const img=value.portrait ? new Image() : image;
      if (value.portrait) {
        img.src=value.portrait;
        await img.decode();
      }
      const tile=document.createElement("canvas");
      tile.width=tile.height=220;
      const ctx=tile.getContext("2d"),[l,t,r,b]=rig.face;
      const k=Math.min(219/(r-l),191/(b-t)), w=(r-l)*k, h=(b-t)*k;
      ctx.drawImage(img,l,t,r-l,b-t,(220-w)/2,201-h,w,h);
      face=global.CastFaces.geometry(tile);
    }
    return {rig,mode,vertices:new Uint8Array(data,0,split),indices:new Uint16Array(data,split),image,face};
  }
  // Render into a small common pixel grid, with a one-pixel ink edge.
  // The floor, vignettes and other lighting remain at screen resolution.
  function inkSurface(){
    const buffer=document.createElement("canvas");
    const ctx=buffer.getContext("2d");
    return function(target,canvas){
      if (buffer.width!==canvas.width || buffer.height!==canvas.height) {
        buffer.width=canvas.width;
        buffer.height=canvas.height;
      }
      const w=target.canvas.width,h=target.canvas.height;
      target.imageSmoothingEnabled=false;
      ctx.globalCompositeOperation="copy";
      ctx.drawImage(canvas,0,0);
      ctx.globalCompositeOperation="source-in";
      ctx.fillStyle="#0b0b20";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      const x=Math.max(1,Math.round(w/canvas.width)),y=Math.max(1,Math.round(h/canvas.height));
      target.drawImage(buffer,-x,0,w,h);
      target.drawImage(buffer,x,0,w,h);
      target.drawImage(buffer,0,-y,w,h);
      target.drawImage(buffer,0,y,w,h);
      target.drawImage(canvas,0,0,w,h);
    };
  }
  global.CastRenderer={create,render,unpack,inkSurface};
})(globalThis);
