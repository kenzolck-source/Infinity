// Offline conversion of the owner's bind-pose GLBs and costume sheets.
// Usage: node scripts/pack-battle-cast.mjs local-exports/Formation [actor id ...]
// Only the selected party's material is loaded at runtime, even from file://.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
await Promise.all([MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const folder=process.argv[2];
if (!folder) throw Error("Provide the Formation source directory.");
const ff=(input,options)=>execFileSync("ffmpeg",["-v","error","-i","pipe:0",...options,"pipe:1"],{input,maxBuffer:120*1024*1024});
const jpg=(source,size)=>ff(source,["-vf","scale="+size+":-1:flags=lanczos","-quality","89","-compression_level","5","-f","webp"]);
const {abs,max,min,round}=Math;
const sat=v=>max(0,min(1,v));
const fit=(v,a,b)=>sat((v-a)/(b-a));
const center=v=>[...v].sort((a,b)=>a-b)[v.length>>1];

function parseGlb(file) {
  const raw=readFileSync(file);
  const end=20+raw.readUInt32LE(12);
  const doc=JSON.parse(raw.toString("utf8",20,end));
  const bin=raw.subarray(end+8);
  const mesh=doc.meshes[0].primitives[0];
  function view(index) {
    const v=doc.bufferViews[index];
    const ext=v.extensions?.EXT_meshopt_compression;
    if (!ext) return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
    const {count,byteStride,byteOffset=0,byteLength,mode,filter}=ext;
    const out=new Uint8Array(count*byteStride);
    MeshoptDecoder.decodeGltfBuffer(out,count,byteStride,bin.subarray(byteOffset,byteOffset+byteLength),mode,filter);
    return out;
  }
  function attr(i) {
    const a=doc.accessors[i], data=view(a.bufferView);
    const type=({5126:Float32Array,5123:Uint16Array,5120:Int8Array,5125:Uint32Array})[a.componentType];
    return new type(data.buffer,data.byteOffset+(a.byteOffset||0),data.byteLength/type.BYTES_PER_ELEMENT);
  }
  const pos=attr(mesh.attributes.POSITION), normal=attr(mesh.attributes.NORMAL), st=attr(mesh.attributes.TEXCOORD_0);
  const triangles=Uint32Array.from(attr(mesh.indices));
  const box=doc.accessors[mesh.attributes.POSITION], h=box.max[1]-box.min[1], n=box.count;
  if (doc.meshes.length!==1 || normal.length!==4*n || st.length!==2*n || pos.length!==3*n) throw Error("Check attributes in "+file);
  const coord=i=>[-pos[i*3+2]/h,(pos[i*3+1]-box.min[1])/h,pos[i*3]/h];
  const norm=i=>[-normal[i*4+2]/127,normal[i*4+1]/127,normal[i*4]/127];
  const uv=i=>[st[2*i],st[2*i+1]];
  const ti=doc.materials[mesh.material].pbrMetallicRoughness.baseColorTexture.index;
  const image=view(doc.images[doc.textures[ti].source].bufferView);
  const coords=Array.from({length:n},(_,i)=>coord(i));
  return {coords,coord,norm,uv,pos,triangles,image};
}

function slices(points,y,tolerance=.014) {
  const strip=points.filter(p=>abs(p[1]-y)<tolerance).sort((a,b)=>a[0]-b[0]);
  const spans=[];
  for (const p of strip) {
    const run=spans.at(-1);
    if (run && p[0]-run.hi<.013) {
      run.hi=p[0];run.front=max(run.front,p[2]);run.back=min(run.back,p[2]);run.n++;
    } else spans.push({lo:p[0],hi:p[0],front:p[2],back:p[2],n:1});
  }
  return spans.filter(s=>s.n>3);
}
if (process.env.CAST_PROFILE) {
  const {coords}=parseGlb(join(folder,"models",process.env.CAST_PROFILE+".glb"));
  for (let y=1;y>0;y-=.04) {
    console.log(round(y*100),slices(coords,y).map(s=>[s.lo,s.hi,s.back,s.front].map(v=>round(v*100)).join(",")).join(" / "));
  }
  process.exit(0);
}
function anchors(coords,longCoat) {
  const widthAt=(y,defaultX)=>{
    const spans=slices(coords,y);
    const s=spans.at(-1);
    return s && spans.length>=3 ? (s.lo+s.hi)*.5 : defaultX;
  };
  const wrist=widthAt(.535,.218), elbow=widthAt(.635,wrist*.73);
  // X coordinates are positive magnitudes. The actor's right arm is at -X.
  return {
    hip:[.062,.465,-.011],knee:[.084,.267,.004],ankle:[.1,.075,-.025],
    shoulder:[min(.11,wrist*.474),.753,-.01],elbow:[elbow,.635,0],
    wrist:[wrist,.53,.038],grip:[widthAt(.48,wrist+.016),.482,.056],
    neck:[0,.816,.005],longCoat
  };
}

function bind([x,y,z],r) {
  const ax=abs(x), side=x>=0?1:0, arm=4+3*side, leg=10+3*side;
  if(y>.816+max(0,ax-.06)*.76-max(0,z)*.11) return 3;
  const dy=r.shoulder[1]-y;
  const inner=min(r.wrist[0]-.048,r.shoulder[0]-.032+max(0,dy)*.49);
  if (y>.39 && y<.802 && ax>inner && ax>.081) {
    if (y<r.wrist[1]) return arm+2;
    if (y<r.elbow[1]) return arm+1;
    return arm;
  }
  if (y>.62) return 2;
  if (y>.555) return 1;
  if (r.longCoat && y<.508 && (ax>.105+(.46-y)*.135 || z<-.074 || (ax<.042 && z<-.037))) return 16+side;
  if (y>r.hip[1]) return 0;
  if (y>r.knee[1]) return leg;
  return y>r.ankle[1] ? leg+1 : leg+2;
}

// Smooth weights along the surface, not through the space between torso and arms.
// One position can have several different UVs and normals at texture seams.
function influences(points,indices,rig) {
  const ids=new Map(), links=[], labels=[];
  const map=points.map(p=>{
    const key=p.map(v=>round(v*32767)).join(",");
    if (!ids.has(key)) {
      ids.set(key,labels.length);
      labels.push(bind(p,rig));
      links.push(new Set());
    }
    return ids.get(key);
  });
  for (let j=0;j<indices.length;j+=3) {
    const a=map[indices[j]], b=map[indices[j+1]], c=map[indices[j+2]];
    links[a].add(b).add(c);
    links[b].add(a).add(c);
    links[c].add(a).add(b);
  }
  const n=18;
  let w=new Float32Array(labels.length*n),tmp=w.slice();
  labels.forEach((l,i)=>w[i*n+l]=1);
  for (let k=0;k<7;k++) {
    links.forEach((adj,i)=>{
      const anchor=labels[i], head=anchor===3, offset=i*n;
      const keep=head ? .58 : .37, part=(1-keep)/adj.size;
      for(let j=0;j<n;j++) tmp[offset+j]=keep*w[offset+j];
      for(const a of adj) for(let j=0;j<n;j++) tmp[offset+j]+=part*w[n*a+j];
    });
    [w,tmp]=[tmp,w];
  }
  return map.map((i,v)=>{
    const parts=[];
    for(let j=0;j<n;j++) if(w[i*n+j]>.006)parts.push([j,w[i*n+j]]);
    return parts.sort((a,b)=>b[1]-a[1]).slice(0,4);
  });
}

export function pack(id,data) {
  const {coords,normals,uv,indices,weights,texture,rig,mode}=data, count=coords.length;
  const raw=Buffer.alloc(24*count+2*indices.length);
  for(let i=0;i<count;i++){
    const off=i*24;
    for (let j=0;j<3;j++) {
      raw.writeInt16LE(round(coords[i][j]*30000),off+j*2);
      raw.writeInt8(max(-127,min(127,round(normals[i][j]*127))),off+6+j);
    }
    for(let j=0;j<2;j++)raw.writeUInt16LE(round(sat(uv[i][j])*65535),off+10+j*2);
    const row=weights[i], sum=row.reduce((s,w)=>s+w[1],0);
    if (!sum) throw Error("No weights on "+id);
    let total=0;
    row.forEach(([bone,share],j)=>{
      const v=j===row.length-1 ? 255-total : min(255-total,round(255*share/sum));
      raw[off+14+j]=bone;
      raw[off+18+j]=v;
      total+=v;
    });
  }
  indices.forEach((x,i)=>raw.writeUInt16LE(x,count*24+i*2));
  const result={mode,rig,vertices:count,triangles:indices.length/3,
    mesh:gzipSync(raw,{level:9}).toString("base64"),map:"data:image/webp;base64,"+texture.toString("base64")};
  const payload=`window.BattleWardrobe?.(${JSON.stringify(id)},${JSON.stringify(result)});\n`;
  mkdirSync("src/assets/fighters",{recursive:true});
  if(!/^[a-z0-9-]+$/.test(id)) throw Error("Invalid cast ID");
  writeFileSync("src/assets/fighters/"+id+".js",payload);
  console.log(id,mode,coords.length,result.triangles,payload.length);
}

function fromTripo(id,longCoat,adjust={},neck=0) {
  const d=parseGlb(join(folder,"models",id+".glb"));
  // Normalize exaggerated miniature bind poses before assigning the common
  // shoulder, elbow and hip pivots. Do not stretch the visible painted head.
  if(neck) d.coords=d.coords.map(([x,y,z])=>[
    x*.92,y<neck?y*(.817/neck):.817+(y-neck)*(.183/(1-neck)),z*.89
  ]);
  const attributes=new Float32Array(d.coords.length*5);
  d.coords.forEach((p,i)=>attributes.set([...d.uv(i),...d.norm(i)],i*5));
  const [simplified]=MeshoptSimplifier.simplifyWithAttributes(
    d.triangles,d.pos,3,attributes,5,[.10,.10,.002,.002,.002],null,10800*3,.006
  );
  const [remap,count]=MeshoptSimplifier.compactMesh(simplified);
  const original=[];
  remap.forEach((v,i)=>{if (v<count) original[v]=i;});
  const coords=original.map(i=>d.coords[i]), indices=Uint16Array.from(simplified);
  const rig={...anchors(d.coords,longCoat),...adjust};
  const weights=influences(coords,indices,rig);
  pack(id,{coords,normals:original.map(d.norm),uv:original.map(d.uv),indices,weights,
    texture:jpg(d.image,768),rig,mode:"volume"});
}
const volume={
  "zero":[false],
  "zheng-zha":[false],
  "chu-xuan":[true],
  "clone-chu-xuan":[true,{},.729],
  "zhan-lan":[true],
  "li-xiaoyi":[true,{},.72],
  "mou-gang":[true,{shoulder:[.135,.756,-.01]},.77],
  "zhang-jie":[false,{},.742]
};
const only=process.argv.slice(3);
if (!process.argv[1].endsWith('pack-costume-sheets.mjs')) for (const [id,options] of Object.entries(volume)) {
  if (only.length && !only.includes(id)) continue;
  fromTripo(id,...options);
}
