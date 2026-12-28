// For browsers where WebGL or the vertex uniform budget is unavailable.
// Uses the same indexed mesh, four-weight pose palette, camera and skin as
// the shader, with per-vertex lights and a smaller transparent depth buffer.
(function (global) {
  "use strict";
  const { bones } = global.QueenSkeleton;
  const { min, max, ceil, floor } = Math;
  const width = 1024;

  function diffuseMap(source) {
    const sheet=document.createElement("canvas");
    sheet.width=sheet.height=width;
    const ctx=sheet.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(source,0,0,width,width);
    return ctx.getImageData(0,0,width,width).data;
  }

  function create(canvas,asset) {
    const ctx=canvas.getContext("2d",{alpha:true});
    if (!ctx) throw Error("No canvas context");
    const albedo=diffuseMap(asset.textures[0]);
    const {vertices,indices}=asset;
    const triangles=new Uint16Array(indices.buffer,indices.byteOffset,indices.length/2);
    const count=vertices.length/24;
    const shorts=new Int16Array(vertices.buffer,vertices.byteOffset,count*12);
    const uv=new Uint16Array(shorts.buffer,shorts.byteOffset,count*12);
    const normals=new Int8Array(vertices.buffer,vertices.byteOffset,vertices.length);
    const rows=new Float32Array(bones.length*12);
    const x=new Float32Array(count), y=new Float32Array(count), depth=new Float32Array(count);
    const u=new Float32Array(count), v=new Float32Array(count);
    const diffuse=new Float32Array(count), highlight=new Float32Array(count), rim=new Float32Array(count);
    let pixels, zBuffer;

    function project(camera,angle,flash) {
      const c=Math.cos(angle), s=Math.sin(angle);
      const w=canvas.width, h=canvas.height;
      for (let i=0;i<count;i++) {
        const base=i*24, start=i*12;
        const X=shorts[start]/48, Y=shorts[start+1]/48, Z=shorts[start+2]/48;
        const nx=normals[base+6]/127, ny=normals[base+7]/127, nz=normals[base+8]/127;
        let px=0, py=0, pz=0, ax=0, ay=0, az=0;
        for (let j=0;j<4;j++) {
          const a=vertices[base+18+j]/255;
          if (!a) break;
          const b=vertices[base+14+j]*12;
          px+=(rows[b]*X+rows[b+1]*Y+rows[b+2]*Z+rows[b+3])*a;
          py+=(rows[b+4]*X+rows[b+5]*Y+rows[b+6]*Z+rows[b+7])*a;
          pz+=(rows[b+8]*X+rows[b+9]*Y+rows[b+10]*Z+rows[b+11])*a;
          ax+=(rows[b]*nx+rows[b+1]*ny+rows[b+2]*nz)*a;
          ay+=(rows[b+4]*nx+rows[b+5]*ny+rows[b+6]*nz)*a;
          az+=(rows[b+8]*nx+rows[b+9]*ny+rows[b+10]*nz)*a;
        }
        const z=pz*c-px*s, inv=1/(1-z/1290);
        depth[i]=inv;
        x[i]=w*.5+(px*c+pz*s)*camera.scale*inv;
        y[i]=h*.5+(py+.28*(z-pz)-camera.cy)*camera.scale*inv;
        u[i]=uv[start+5]*(width-1)/65535*inv;
        v[i]=uv[start+6]*(width-1)/65535*inv;
        const dx=ax*c+az*s, dz=az*c-ax*s, dy=ay+.28*(dz-az);
        const key=max(0,-.46*dx-.77*dy+.48*dz);
        const shade=min(1,max(.5,.81+z*.0025))*min(1,max(.57,4.88-py*.008));
        const hDot=max(0,min(1,-.26*dx-.46*dy+.845*dz));
        const glint=hDot**24;
        const side=max(0,.88*dx-.41*dy-.25*dz);
        const edge=(1-min(1,Math.abs(dz)))**3;
        diffuse[i]=shade*(.47+.83*key+.14*side);
        highlight[i]=shade*(glint*136+edge*key*67+key*15);
        rim[i]=shade*(side*(13+edge*75)+flash*max(0,dz)*68);
      }
    }

    function raster(rage) {
      const w=canvas.width,h=canvas.height;
      if (!pixels || pixels.width!==w || pixels.height!==h) {
        pixels=ctx.createImageData(w,h);
        zBuffer=new Float32Array(w*h);
      }
      const out=pixels.data;
      out.fill(0);
      zBuffer.fill(0);
      for (let i=0;i<triangles.length;i+=3) {
        const a=triangles[i], b=triangles[i+1], c=triangles[i+2];
        const x0=x[a],y0=y[a], bx=x[b]-x0,by=y[b]-y0, cx=x[c]-x0,cy=y[c]-y0;
        const area=by*cx-bx*cy;
        if (area<=.000001) continue;
        const left=max(0,ceil(min(x0,x[b],x[c])-.5)), right=min(w-1,floor(max(x0,x[b],x[c])-.5));
        const top=max(0,ceil(min(y0,y[b],y[c])-.5)), bottom=min(h-1,floor(max(y0,y[b],y[c])-.5));
        if (right<left || bottom<top) continue;
        const db=-cy/area, dc=by/area;
        for (let scan=top;scan<=bottom;scan++) {
          const dy=scan+.5-y0;
          let wb=((left+.5-x0)*-cy+dy*cx)/area;
          let wc=((left+.5-x0)*by-dy*bx)/area;
          let pixel=scan*w+left;
          for (let col=left;col<=right;col++,pixel++,wb+=db,wc+=dc) {
            const wa=1-wb-wc;
            if (wb<0 || wc<0 || wa<0) continue;
            const z=wa*depth[a]+wb*depth[b]+wc*depth[c];
            if (z<=zBuffer[pixel]) continue;
            zBuffer[pixel]=z;
            const tx=floor((wa*u[a]+wb*u[b]+wc*u[c])/z+.5);
            const ty=floor((wa*v[a]+wb*v[b]+wc*v[c])/z+.5);
            const t=(ty*width+tx)*4;
            const light=wa*diffuse[a]+wb*diffuse[b]+wc*diffuse[c];
            const cool=wa*highlight[a]+wb*highlight[b]+wc*highlight[c];
            const warm=wa*rim[a]+wb*rim[b]+wc*rim[c];
            const at=pixel*4;
            out[at]=albedo[t]*light*.88+cool*.65+warm;
            out[at+1]=albedo[t+1]*light*.97+cool*.88+warm*(.54-rage*.29);
            out[at+2]=albedo[t+2]*light+cool+warm*(.32-rage*.22);
            out[at+3]=255;
          }
        }
      }
      ctx.putImageData(pixels,0,0);
    }

    function render(state) {
      const current=global.QueenMotion.animate(state);
      const {transforms,reach,fall,shock}=current;
      global.QueenMotion.palette(transforms,rows);
      const camera=global.QueenRenderer.frame(canvas,state.near,reach,fall);
      project(camera,state.angle,shock);
      raster(state.rage);
      return current;
    }
    return { render, software:true, dispose() { pixels=null; zBuffer=null; } };
  }

  global.QueenRaster={create};
})(window);
