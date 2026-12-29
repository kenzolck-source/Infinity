(function(global) {
  "use strict";
  // Same skinned vertices and poses as the accelerated path. Used by WebViews
  // with WebGL disabled, on context loss, or with a low uniform limit.
  const {abs,min,max,ceil,floor}=Math;
  function prepare(mat) {
    const {image,indices,vertices}=mat, w=image.width,h=image.height;
    const map=document.createElement("canvas");map.width=w;map.height=h;
    const pen=map.getContext("2d",{willReadFrequently:true});
    pen.drawImage(image,0,0);
    const count=vertices.length/24,attr=new Int16Array(vertices.buffer,vertices.byteOffset,count*12);
    const bytes=new Int8Array(vertices.buffer,vertices.byteOffset,vertices.length);
    const uv=new Uint16Array(attr.buffer,attr.byteOffset,attr.length);
    const stream=()=>new Float32Array(count);
    const u=stream(),v=stream(),orig=stream(),x=stream(),y=stream(),z=stream(),sun=stream();
    for(let i=0;i<count;i++) {
      u[i]=(w-1)*uv[i*12+5]/65535;v[i]=(h-1)*uv[i*12+6]/65535;
      orig[i]=attr[i*12+1]/30000;
    }
    return {indices,vertices,attr,bytes,count,w,u,v,x,y,z,orig,sun,rgb:pen.getImageData(0,0,w,h).data};
  }
  function project(mesh,rows,item) {
    const {count,vertices,attr,bytes,x,y,z,sun,orig}=mesh;
    for(let i=0;i<count;i++) {
      const b=i*24,s=i*12;
      const X=attr[s]/30000,Y=orig[i],Z=attr[s+2]/30000;
      const nx=bytes[b+6]/127,ny=bytes[b+7]/127,nz=bytes[b+8]/127;
      let dx=0,dy=0,dz=0,light=0;
      for (let j=0;j<4;j++) {
        const weight=vertices[b+18+j]/255;
        if(!weight)continue;
        const k=vertices[b+14+j]*12;
        dx+=weight*(rows[k]*X+rows[k+1]*Y+rows[k+2]*Z+rows[k+3]);
        dy+=weight*(rows[k+4]*X+rows[k+5]*Y+rows[k+6]*Z+rows[k+7]);
        dz+=weight*(rows[k+8]*X+rows[k+9]*Y+rows[k+10]*Z+rows[k+11]);
        light+=weight*(.39*(rows[k]*nx+rows[k+1]*ny+rows[k+2]*nz)+
                 .76*(rows[k+4]*nx+rows[k+5]*ny+rows[k+6]*nz)+
                 .41*(rows[k+8]*nx+rows[k+9]*ny+rows[k+10]*nz));
      }
      x[i]=item.x+item.h*dx; y[i]=item.y-item.h*(dy-.17*dz);
      z[i]=item.z-.13*dz;sun[i]=light;
    }
  }
  function create(canvas) {
    const ctx=canvas.getContext("2d",{alpha:true}),cache=new WeakMap();
    let pixels,depth;
    function clear(){
      const w=canvas.width,h=canvas.height;
      if(!pixels||pixels.width!==w||pixels.height!==h) {
        pixels=ctx.createImageData(w,h);depth=new Float32Array(w*h);
      }
      depth.fill(Infinity);pixels.data.fill(0);
    }
    function draw(mat,rows,item){
      if(!cache.has(mat))cache.set(mat,prepare(mat));
      const mesh=cache.get(mat);
      project(mesh,rows,item);
      const {rgb,indices:idx,x,y,z,u,v,sun,orig,w:stride}=mesh;
      const out=pixels.data,w=canvas.width,h=canvas.height;
      const volume=mat.mode==="volume",face=mat.ink,gear=mat.solid;
      const [focus,fire,impact,fall]=item.shade;
      const alpha=1-fall*.5;
      const r=focus*28+impact*113+fire*38,g=focus*55+impact*32+fire*24,b=focus*70+impact*19+fire*12;
      for(let j=0;j<idx.length;j+=3) {
        const A=idx[j],B=idx[j+1],C=idx[j+2];
        if (volume && min(orig[A],orig[B],orig[C])>.796)continue;
        const x0=x[A],y0=y[A],bx=x[B]-x0,by=y[B]-y0,cx=x[C]-x0,cy=y[C]-y0;
        const area=bx*cy-by*cx;
        if(abs(area)<.00001)continue;
        const left=max(0,ceil(min(x0,x[B],x[C])-.5)),right=min(w-1,floor(max(x0,x[B],x[C])-.5));
        const top=max(0,ceil(min(y0,y[B],y[C])-.5)),bottom=min(h-1,floor(max(y0,y[B],y[C])-.5));
        if(left>right||top>bottom)continue;
        const db=cy/area,dc=-by/area;
        for(let py=top;py<=bottom;py++){
          const dy=py+.5-y0;
          let wb=(left+.5-x0)*db-cx*dy/area,wc=(left+.5-x0)*dc+bx*dy/area;
          let p=py*w+left;
          for(let px=left;px<=right;px++,wb+=db,wc+=dc,p++){
            const wa=1-wb-wc;
            if(wa<0||wb<0||wc<0)continue;
            const d=wa*z[A]+wb*z[B]+wc*z[C];
            if(d>depth[p] || volume && wa*orig[A]+wb*orig[B]+wc*orig[C]>.796)continue;
            const tx=floor(wa*u[A]+wb*u[B]+wc*u[C]+.5),ty=floor(wa*v[A]+wb*v[B]+wc*v[C]+.5);
            const at=(ty*stride+tx)*4;
            if(rgb[at+3]<107)continue;
            depth[p]=d;
            const key=wa*sun[A]+wb*sun[B]+wc*sun[C];
            const k=face?1:(key<-.21?.78:volume?1.13:gear?1.37:1.025);
            const off=p*4;
            out[off]=(rgb[at]*k+(face?impact*90:r+9))*alpha;
            out[off+1]=(rgb[at+1]*k+(face?0:g+7))*alpha;
            out[off+2]=(rgb[at+2]*k+(face?0:b+16))*alpha;
            out[off+3]=255;
          }
        }
      }
    }
    return {clear,draw,flush(){ctx.putImageData(pixels,0,0);},dispose(){pixels=depth=null;},software:true};
  }
  global.CastRaster={create};
})(window);
