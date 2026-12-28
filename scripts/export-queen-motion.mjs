// Optional GLB for editors. The web game never loads this file or Three.js.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import "../src/queen-skeleton.js";
import "../src/queen-motion.js";

const require = createRequire(import.meta.url);
const {Vector3,Quaternion,Matrix4,BufferGeometry,BufferAttribute} = require(process.env.THREE_PATH || "three");
const {bones,spine,sides,jaw,tail} = globalThis.QueenSkeleton;
const {animate} = globalThis.QueenMotion;
const raw = readFileSync(process.argv[2] || "local-exports/Hive-Queen.glb");
const jsonEnd = 20 + raw.readUInt32LE(12);
const source = JSON.parse(raw.toString("utf8",20,jsonEnd));
if (source.meshes.length!==1 || source.accessors[0].count!==61804 || source.images.length!==3) {
  throw Error("Expected the original Hive-Queen.glb with three embedded material maps.");
}
const sourceBin = raw.subarray(jsonEnd+8);
const packed = readFileSync(new URL("../src/assets/queen-model.js",import.meta.url),"utf8");
const model = JSON.parse(packed.slice(packed.indexOf("{"),packed.lastIndexOf("}")+1));
const mesh = gunzipSync(Buffer.from(model.geometry,"base64"));
if (model.bones!==bones.length) throw Error("Incompatible skeleton");

const doc = {
  asset:{version:"2.0",generator:"MainGod Queen motion export"},
  scene:0,scenes:[{nodes:[0,1]}],nodes:[{name:"Hive Queen",mesh:0,skin:0}],
  meshes:[],skins:[],animations:[],accessors:[],bufferViews:[],buffers:[],
  images:[],textures:[],materials:[{
    name:"Carapace",pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:1}},
    normalTexture:{index:2}
  }]
};
const chunks = [];
let offset = 0;
const align = n=>(4-n%4)%4;
function bufferView(data,target) {
  const view={buffer:0,byteOffset:offset,byteLength:data.byteLength};
  if (target) view.target=target;
  const padding=align(data.byteLength);
  chunks.push(Buffer.from(data.buffer,data.byteOffset,data.byteLength),Buffer.alloc(padding));
  offset+=data.byteLength+padding;
  return doc.bufferViews.push(view)-1;
}
function access(array,type,extra={},target) {
  const componentType = array instanceof Uint8Array ? 5121 : array instanceof Uint16Array ? 5123 : 5126;
  const size = {SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type];
  const view = bufferView(array,target);
  return doc.accessors.push({bufferView:view,componentType,count:array.length/size,type,...extra})-1;
}

// Retain the three 4K source textures. The in-game mesh still has the
// original UV layout. The exported GLB has no decoder or sidecar files.
for (const texture of source.textures.slice(0,3)) {
  const {mimeType,bufferView:index}=source.images[texture.source];
  const {byteOffset=0,byteLength}=source.bufferViews[index];
  const bytes=sourceBin.subarray(byteOffset,byteOffset+byteLength);
  doc.textures.push({source:doc.images.push({bufferView:bufferView(bytes),mimeType})-1});
}

// Convert downward Y to right-handed glTF, with the planted front claws
// just above the floor. The model stands about three metres tall.
const point=([x,y,z])=>new Vector3(x,545.69-y,z).divideScalar(175);
const up=new Vector3(0,1,0);
const vertexCount=model.vertices;
const positions=new Float32Array(vertexCount*3), normals=new Float32Array(vertexCount*3);
const uv=new Float32Array(vertexCount*2);
const joints=new Uint8Array(vertexCount*4), weights=new Uint8Array(vertexCount*4);
for (let i=0;i<vertexCount;i++) {
  const start=24*i;
  point([0,2,4].map(d=>mesh.readInt16LE(start+d)/48)).toArray(positions,i*3);
  new Vector3(mesh.readInt8(start+6),-mesh.readInt8(start+7),mesh.readInt8(start+8)).normalize().toArray(normals,i*3);
  uv[2*i]=mesh.readUInt16LE(start+10)/65535;
  uv[2*i+1]=mesh.readUInt16LE(start+12)/65535;
  for (let j=0;j<4;j++) {
    const w=mesh[start+18+j];
    joints[i*4+j]=w ? mesh[start+14+j] : 0;
    weights[i*4+j]=w;
  }
}
const indices=new Uint16Array(mesh.buffer,mesh.byteOffset+24*vertexCount,model.triangles*3);
const geometry=new BufferGeometry();
geometry.setIndex(new BufferAttribute(indices,1));
geometry.setAttribute("position",new BufferAttribute(positions,3));
geometry.setAttribute("normal",new BufferAttribute(normals,3));
geometry.setAttribute("uv",new BufferAttribute(uv,2));
geometry.computeBoundingBox();
geometry.computeTangents();
const tangents=geometry.attributes.tangent.array;
const tangent=new Vector3(), normal=new Vector3();
for (let i=0;i<vertexCount;i++) {
  if (tangent.fromArray(tangents,4*i).lengthSq()>.99) continue;
  normal.fromArray(normals,3*i);
  tangent.set(1,0,0);
  if (Math.abs(normal.x)>.85) tangent.copy(up);
  tangent.cross(normal).normalize().toArray(tangents,4*i);
}
const {min,max}=geometry.boundingBox;
const attributes={
  POSITION:access(positions,"VEC3",{min:min.toArray(),max:max.toArray()},34962),
  NORMAL:access(normals,"VEC3",{},34962),
  TANGENT:access(tangents,"VEC4",{},34962),
  TEXCOORD_0:access(uv,"VEC2",{},34962),
  JOINTS_0:access(joints,"VEC4",{},34962),
  WEIGHTS_0:access(weights,"VEC4",{normalized:true},34962)
};
doc.meshes.push({primitives:[{attributes,material:0,indices:access(indices,"SCALAR",{},34963)}]});

const parent=[],labels=[];
function chain(part,base,names) {
  part.links.forEach((bone,i)=>{
    parent[bone]=i ? part.links[i-1] : base;
    labels[bone]=Array.isArray(names) ? names[i] : names+"."+(i+1);
  });
}
chain(spine,-1,["Pelvis","Abdomen","Chest","Neck","Crown"]);
parent[jaw]=spine.links.at(-1);
labels[jaw]="Jaw";
for (const side of sides) {
  const suffix=side.sign>0 ? ".L" : ".R";
  side.arms.forEach((arm,i)=>chain(arm,spine.links[2],(i ? "Claw" : "Scythe")+suffix));
  side.legs.forEach((leg,i)=>chain(leg,spine.links[0],(i ? "Foreleg" : "Hindleg")+suffix));
  parent[side.rib]=parent[side.spineFin]=spine.links[2];
  labels[side.rib]="Ribs"+suffix;
  labels[side.spineFin]="Spur"+suffix;
}
chain(tail,spine.links[0],"Tail");

const scale=new Vector3(1,1,1);
const bind=bones.map(([a,b])=>{
  const start=point(a);
  const rotation=new Quaternion().setFromUnitVectors(up,point(b).sub(start).normalize());
  return new Matrix4().compose(start,rotation,scale);
});
const inverse=Float32Array.from(bind.flatMap(mat=>mat.clone().invert().toArray()));
doc.skins.push({skeleton:1,joints:bones.map((_,i)=>i+1),inverseBindMatrices:access(inverse,"MAT4")});

// Skin matrices in the game already include inverse bind. Recover each
// joint's world transform, then express it in its parent's local frame.
function sample(kind,time,clock,side) {
  const hit=kind==="hit";
  const {transforms}=animate({
    clock,gaze:{x:0,y:0},move:{kind,time},
    impact:{time:hit ? time : -1,force:hit ? 1 : 0,side}
  });
  const world=transforms.map((fn,i)=>{
    const origin=point(fn([0,0,0]));
    const vector=axis=>point(fn(axis)).sub(origin).multiplyScalar(175);
    const change=new Matrix4().makeBasis(vector([1,0,0]),vector([0,-1,0]),vector([0,0,1]));
    change.setPosition(origin.sub(point([0,0,0]).applyMatrix4(change)));
    return change.multiply(bind[i]);
  });
  return world.map((mat,i)=>{
    const local=parent[i]<0 ? mat : world[parent[i]].clone().invert().multiply(mat);
    const pos=new Vector3(),rot=new Quaternion();
    local.decompose(pos,rot,new Vector3());
    return {pos,rot:rot.normalize()};
  });
}
const initial=sample("idle",0,0,1);
initial.forEach(({pos,rot},i)=>{
  const node={name:labels[i],translation:pos.toArray(),rotation:rot.toArray()};
  const children=parent.flatMap((p,j)=>p===i ? [j+1] : []);
  if (children.length) node.children=children;
  doc.nodes.push(node);
});

const clips=[
  ["Idle","idle",6.5],["Cleave","cleave",1.25],["TailStrike","attack",1.3],
  ["Screech","stress",1.5],["Guard","guard",1.56],["Parry","parry",.7],
  ["RecoilLeft","hit",.85,-1],["RecoilRight","hit",.85,1],["Fall","fall",.6]
];
for (const [name,kind,duration,side=1] of clips) {
  const count=Math.ceil(duration*(kind==="idle" ? 30 : 60))+1;
  const times=Float32Array.from({length:count},(_,i)=>i*duration/(count-1));
  const input=access(times,"SCALAR",{min:[0],max:[times.at(-1)]});
  const anim={name,channels:[],samplers:[]};
  const tracks=bones.map(()=>({translation:[],rotation:[]}));
  times.forEach((time,i)=>{
    const idle=kind==="idle";
    const clock=idle ? time : .21*Math.sin(Math.PI*i/(count-1));
    const pose=sample(kind,time,clock,side);
    // Close the breathing loop smoothly while keeping the independent tail,
    // neck and rib cycles. Action clips start and finish on the idle pose.
    if (idle && time>duration-1.3) {
      const target=sample(kind,time,time-duration,side);
      const x=1-(duration-time)/1.3;
      const blend=x*x*(3-2*x);
      pose.forEach(({pos,rot},k)=>{
        pos.lerp(target[k].pos,blend);
        rot.slerp(target[k].rot,blend);
      });
    }
    pose.forEach(({pos,rot},k)=>{
      const tr=tracks[k];
      const q=rot.toArray();
      const last=tr.rotation.length-4;
      const flip=i && q.reduce((a,n,j)=>a+n*tr.rotation[last+j],0)<0;
      tr.rotation.push(...(flip ? q.map(v=>-v) : q));
      tr.translation.push(...pos.toArray());
    });
  });
  tracks.forEach((tr,i)=>{
    for (const path of ["translation","rotation"]) {
      const a=tr[path], n=path==="translation" ? 3 : 4;
      if (a.every((value,j)=>Math.abs(value-a[j%n])<1e-7)) continue;
      const output=access(Float32Array.from(a),n===3 ? "VEC3" : "VEC4");
      const sampler=anim.samplers.push({input,output})-1;
      anim.channels.push({sampler,target:{node:i+1,path}});
    }
  });
  doc.animations.push(anim);
}
doc.buffers.push({byteLength:offset});
const json=Buffer.from(JSON.stringify(doc));
const text=Buffer.concat([json,Buffer.alloc(align(json.length),32)]);
const words=(...data)=>Buffer.from(new Uint32Array(data).buffer);
const glb=Buffer.concat([words(0x46546c67,2,28+text.length+offset,text.length,0x4e4f534a),
  text,words(offset,0x004e4942),...chunks]);
mkdirSync("local-exports",{recursive:true});
writeFileSync("local-exports/Hive-Queen-Motion.glb",glb);
console.log({bytes:glb.length,triangles:model.triangles,bones:bones.length,animations:clips.map(c=>c[0])});
