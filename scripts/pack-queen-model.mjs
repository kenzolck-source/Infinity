// Usage: node scripts/pack-queen-model.mjs path/to/Hive-Queen.glb
// One offline build step. Requires FFmpeg with libwebp and the dev dependency
// meshoptimizer. The game itself only needs a browser and the packed asset.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import "../src/queen-skeleton.js";

const {bones,spine,head,jaw,sides,tail}=globalThis.QueenSkeleton;
const source=process.argv[2];
if (!source) throw Error("Expected a path to Hive-Queen.glb");
const glb=readFileSync(source);
const jsonEnd=20+glb.readUInt32LE(12);
const doc=JSON.parse(glb.toString("utf8",20,jsonEnd));
const bin=glb.subarray(jsonEnd+8);
if (doc.meshes.length!==1 || doc.accessors[0].count!==61804 || doc.images.length!==3)
  throw Error("The bind pose belongs to the original Hive-Queen.glb export.");
await Promise.all([MeshoptDecoder.ready,MeshoptSimplifier.ready]);

function view(index) {
  const v=doc.bufferViews[index];
  const ext=v.extensions?.EXT_meshopt_compression;
  if (!ext) return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  const {count,byteStride,byteOffset,byteLength,mode,filter}=ext;
  const result=new Uint8Array(count*byteStride);
  MeshoptDecoder.decodeGltfBuffer(result,count,byteStride,bin.subarray(byteOffset,byteOffset+byteLength),mode,filter);
  return result;
}

const mesh=doc.meshes[0].primitives[0];
function access(i,Type) {
  const a=doc.accessors[i], data=view(a.bufferView);
  return new Type(data.buffer,data.byteOffset+(a.byteOffset||0),data.byteLength/Type.BYTES_PER_ELEMENT);
}
const positions=access(mesh.attributes.POSITION,Float32Array);
const normals=access(mesh.attributes.NORMAL,Int8Array);
const uv=access(mesh.attributes.TEXCOORD_0,Float32Array);
const triangles=Uint32Array.from(access(mesh.indices,Uint16Array));
const vertexCount=positions.length/3;
const attributes=new Float32Array(vertexCount*5);
for(let i=0;i<vertexCount;i++) {
  attributes.set([uv[i*2],uv[i*2+1],normals[i*4]/127,normals[i*4+1]/127,normals[i*4+2]/127],i*5);
}
const [simplified]=MeshoptSimplifier.simplifyWithAttributes(
  triangles,positions,3,attributes,5,[.18,.18,.003,.003,.003],null,54000*3,.002
);
const [remap,count]=MeshoptSimplifier.compactMesh(simplified);
const indices=Uint16Array.from(simplified);
if(count>=65536) throw Error("Use a 16-bit mesh");

const original=[];
for (let i=0;i<vertexCount;i++) if (remap[i]<count) original[remap[i]]=i;
const coords=original.map(i=>[24-600*positions[i*3+2],320-600*positions[i*3+1],600*positions[i*3]]);

function distance([x,y,z],[[ax,ay,az],[bx,by,bz]]) {
  const dx=bx-ax,dy=by-ay,dz=bz-az;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz)));
  return Math.hypot(x-ax-dx*t,y-ay-dy*t,z-az-dz*t);
}

// Bind the crest as one rigid shell. Front and rear appendages can overlap
// in the portrait, so classify the rest of the mesh in all three dimensions.
function nearest(p) {
  const [x,y,z]=p, side=sides[x>0?1:0];
  if (Math.abs(x)<133 && y<147 && (y<120 || z>-30 || Math.abs(x)<31)) {
    if (Math.abs(x)<19 && z>53) {
      if (y<142 && z>73) return head;
      if (y>143-Math.abs(x)*.42) return jaw;
    }
    if (y<125 || Math.abs(x)<94) return head;
  }
  if (Math.abs(x)<18 && y>=147 && y<156 && z>57) return jaw;
  if (y<175 && Math.abs(x)<23 && z>8) return spine.links[3];
  if (y>151 && y<289 && Math.abs(x)<53 && z>20) {
    if (Math.abs(x)>12 && y>174) return side.rib;
    return y>252 ? spine.links[1] : spine.links[2];
  }
  if (y<245 && z<-24 && Math.abs(x)<96 && y>114) return side.spineFin;
  if (y>288 && y<375 && Math.abs(x)<35 && z>-48) return y>311 ? spine.links[0] : spine.links[1];
  let best=0, score=Infinity;
  for (let i=0;i<bones.length;i++) {
    if (i===jaw || i===head) continue;
    const d=distance(p,bones[i]);
    const adjust=spine.links.includes(i) ? -11 : tail.links.includes(i) && y>375 ? -6 : 0;
    if (d+adjust<score) { best=i; score=d+adjust; }
  }
  return best;
}

// Weld the weights (not the normals or UVs) at texture seams. Diffusion uses
// only surface neighbours, so legs never inherit movement from a nearby tail.
const byPosition=new Map(), anchors=[], graph=[];
const welded=coords.map(p=>{
  const key=p.join("/");
  if (!byPosition.has(key)) {
    byPosition.set(key,graph.length);
    graph.push(new Set());
    anchors.push(nearest(p));
  }
  return byPosition.get(key);
});
for (let i=0;i<indices.length;i+=3) {
  const a=welded[indices[i]], b=welded[indices[i+1]], c=welded[indices[i+2]];
  graph[a].add(b).add(c);
  graph[b].add(a).add(c);
  graph[c].add(a).add(b);
}
const stride=bones.length;
let weights=new Float32Array(graph.length*stride), target=weights.slice();
anchors.forEach((joint,i)=>{ weights[i*stride+joint]=1; });
for (let round=0;round<13;round++) {
  graph.forEach((adjacent,i)=>{
    const keep=anchors[i]===jaw || anchors[i]===head ? .57 : .28;
    const start=i*stride;
    for (let k=0;k<stride;k++) target[start+k]=keep*weights[start+k];
    const flow=(1-keep)/adjacent.size;
    for (const j of adjacent) {
      const other=j*stride;
      for (let k=0;k<stride;k++) target[start+k]+=weights[other+k]*flow;
    }
  });
  [weights,target]=[target,weights];
}

const vertices=Buffer.alloc(count*24);
const clamp=(n,v)=>Math.min(n,Math.max(0,Math.round(n*v)));
for (let v=0;v<count;v++) {
  const at=v*24,i=original[v], offset=welded[v]*stride;
  for(let j=0;j<3;j++) vertices.writeInt16LE(Math.round(coords[v][j]*48),at+2*j);
  vertices.writeInt8(-normals[i*4+2],at+6);
  vertices.writeInt8(-normals[i*4+1],at+7);
  vertices.writeInt8(normals[i*4],at+8);
  vertices.writeUInt16LE(clamp(65535,uv[i*2]),at+10);
  vertices.writeUInt16LE(clamp(65535,uv[i*2+1]),at+12);
  const parts=[];
  for(let k=0;k<stride;k++) if (weights[offset+k]>.003) parts.push([k,weights[offset+k]]);
  const influences=parts.sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=influences.reduce((s,p)=>s+p[1],0);
  let left=255;
  influences.forEach(([k,w],j)=>{
    const value=j===influences.length-1 ? left : Math.min(left,clamp(255,w/sum));
    vertices[at+14+j]=k;
    vertices[at+18+j]=value;
    left-=value;
  });
  if (left) throw Error("Unbound vertex");
}

function texture(i,size,quality) {
  const image=view(doc.images[doc.textures[i].source].bufferView);
  const webp=execFileSync("ffmpeg",["-loglevel","error","-i","pipe:0","-vf",`scale=${size}:${size}:flags=lanczos`,
    "-vcodec","libwebp","-quality",String(quality),"-frames:v","1","-f","webp","pipe:1"],
    {input:image,maxBuffer:30*1024*1024,windowsHide:true});
  return "data:image/webp;base64,"+webp.toString("base64");
}
const asset={
  vertices:count,triangles:indices.length/3,bones:stride,
  geometry:gzipSync(Buffer.concat([vertices,Buffer.from(indices.buffer)]),{level:9}).toString("base64"),
  textures:[texture(0,2048,89),texture(1,768,72),texture(2,1536,88)]
};
const payload="// Generated by scripts/pack-queen-model.mjs\nwindow.HiveQueen = "+JSON.stringify(asset)+";\n";
writeFileSync(new URL("../src/assets/queen-model.js",import.meta.url),payload);
console.log({vertices:count,triangles:asset.triangles,bones:stride,geometry:asset.geometry.length,textures:asset.textures.map(x=>x.length),bytes:payload.length});
