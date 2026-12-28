// Decode the four A-poses per page and fit sections of the actual silhouette
// to the shared bind pose. Only the runtime meshes and their own maps ship.
import { readFileSync,existsSync,writeFileSync } from "node:fs";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {pack} from "./pack-battle-cast.mjs";
const base=process.argv[2], pages=JSON.parse(readFileSync(join(base,"sheets.json"),"utf8").replace(/^\uFEFF/,""));
const {abs,min,max,round,cos,sin,PI}=Math;
const W=328,H=562,limit=(k,a,b)=>max(a,min(k,b)),mix=(a,b,k)=>a+(b-a)*k;
function ff(args,input) {
  return execFileSync("ffmpeg",["-v","error",...args],{input,maxBuffer:20*1024*1024});
}
function loadSheet(index) {
  const stem=join(base,"sheets","crew-"+String(index+1).padStart(2,"0"));
  const file=[".jpg",".png",".webp"].map(ext=>stem+ext).find(path=>existsSync(path));
  const raw=ff(["-i",file,"-vf",`scale=${W*4}:${H}:flags=lanczos`,"-pix_fmt","rgba","-f","rawvideo","pipe:1"]);
  const flags=new Uint8Array(W*H*4);
  const stack=[];
  const stride=W*4;
  function visit(i) {
    if (flags[i]||i<0||i>=flags.length) return;
    flags[i]=1;
    if (min(raw[4*i],raw[4*i+1],raw[4*i+2])<180) return;
    raw[4*i+3]=0;
    stack.push(i);
  }
  for(let i=0;i<stride;i++){visit(i);visit((H-1)*stride+i);}
  while(stack.length){
    const k=stack.pop();visit(k-1);visit(k+1);visit(k+stride);visit(k-stride);
  }
  // Isolate columns even if the artist moved one of the figures off the grid.
  const counts=Array.from({length:stride},(_,x)=>{
    let n=0;
    for(let y=0;y<H;y++)if(raw[(y*stride+x)*4+3])n++;
    return n;
  });
  const cuts=[0];
  for(let c=1;c<4;c++){
    let cost=Infinity,pos=W*c;
    for(let x=W*c-85;x<W*c+85;x++){
      const f=counts[x]+abs(x-W*c)*.041;
      if(f<cost){pos=x;cost=f;}
    }
    cuts.push(pos);
  }
  cuts.push(stride);
  return slot=>{
    const left=cuts[slot],width=cuts[slot+1]-left;
    const dest=Buffer.alloc(W*H*4);
    for(let x=0;x<W;x++) for(let y=0;y<H;y++){
      const k=4*(y*stride+left+Math.floor(width*x/W));
      const to=4*(y*W+x);
      dest.writeUInt32LE(raw.readUInt32LE(k),to);
    }
    return dest;
  };
}
function fitSprite(id,rgba,params={}) {
  const occupied=(x,y)=>rgba[(round(y)*W+round(x))*4+3]>0;
  function runs(y){
    const spans=[];
    for(let i=0;i<W;i++){
      if(!occupied(i,y))continue;
      let k=i;
      while(k<W-1&&occupied(k+1,y))k++;
      if(k-i>=3)spans.push([i,k]);
      i=k;
    }
    return spans;
  }
  const scan=Array.from({length:H},(_,y)=>runs(y));
  const filled=scan.map(s=>s.some(([a,b])=>b-a>8));
  const top=filled.indexOf(true), bottom=filled.lastIndexOf(true), height=bottom-top;
  if(height<295)throw Error("Check costume height for "+id);
  const at=t=>round(top+t*height);
  const sample=y=>scan[limit(round(y),top,bottom)];
  const bounds=(a,b)=>{
    const runs=scan.slice(max(0,round(a)),min(H,round(b))).flat();
    return [min(...runs.map(v=>v[0])),max(...runs.map(v=>v[1]))];
  };
  const width=y=>sample(y).reduce((w,[l,r])=>w+r-l,0);
  let neck=at(.335), best=Infinity;
  for(let y=at(.253);y<at(.407);y++){
    const f=(width(y-2)+width(y)+width(y+2))/3+abs(at(.323)-y)*.52;
    if (f<best){best=f;neck=y;}
  }
  neck=params.neck || neck;
  const [hl,hr]=bounds(top,neck);
  const chin=neck+1;
  const split=at(params.crotch||.71), kY=at(.833);
  const center=Array.from({length:21},(_,i)=>{
    const row=sample(split-35+i);
    const area=row.find(([a,b])=>a<W*.51&&b>W*.49);
    return area?(area[0]+area[1])/2:W/2;
  }).sort((a,b)=>a-b)[10];
  const cx=params.cx||center;
  const Y=(y,a,b)=>limit((y-a)/(b-a),0,1);
  const two=(a,b,k)=> k<=0 ? [[a,1]] : k>=1 ? [[b,1]] : [[a,1-k],[b,k]];
  // Each ring samples the original painting. An oval cross-section preserves
  // thickness in foreshortened poses and gives the profile a real side light.
  const coords=[],normals=[],uv=[],indices=[],weights=[];
  function solid(sections,fn,segments=14) {
    let start=coords.length;
    for(let j=0;j<=sections;j++) {
      const t=j/sections;
      const [x,y,z,w,d,lo,hi,v,bones]=fn(t);
      for(let i=0;i<segments;i++){
        const a=2*PI*i/segments, dx=sin(a), dz=cos(a);
        coords.push([x+dx*w,y,z+dz*d]);
        normals.push([dx,(j===0?.7:j===sections?-.52:0),dz]);
        const horizontal=.5+.465*Math.sin(a+.14);
        uv.push([limit(mix(lo,hi,horizontal)/W,0,1),limit(v/H,0,1)]);
        weights.push(bones);
        if(!j)continue;
        const p=start+j*segments+i,q=start+j*segments+((i+1)%segments);
        indices.push(p-segments,p,q,q,q-segments,p-segments);
      }
    }
    for(let j=1;j<segments-1;j++){
      const bot=start+sections*segments;
      indices.push(start,start+j,start+j+1,bot,bot+j+1,bot+j);
    }
  }
  function range(y,lo,hi) {
    const spans=sample(y).map(([a,b])=>[max(a,lo),min(b,hi)]).filter(([a,b])=>b>a);
    if(!spans.length)return [lo,hi];
    return [spans[0][0],spans.at(-1)[1]];
  }
  const rig={hip:[.062,.465,-.011],knee:[.084,.267,.004],ankle:[.1,.075,-.025],
    shoulder:[.097,.753,-.01],elbow:[.167,.635,0],wrist:[.212,.53,.038],grip:[.228,.482,.056],
    neck:[0,.816,.005],face:[max(hl-2,0),max(0,top-2),min(W-1,hr+2),chin],longCoat:false};
  const bodyWidth=height*.238;
  const bodyY=neck+.026*height;
  const palm=at(.677);
  const scaleW=height*.92;
  const ext=s=> (y,axis,minPos,maxPos)=>{
    const lo=cx+minPos*s,hi=cx+maxPos*s;
    return range(y,min(lo,hi),max(lo,hi));
  };
  solid(21,t=>{
    const sy=mix(neck+3,split+.026*height,t),m=Y(sy,bodyY,split);
    const side=bodyWidth*(.415+.048*Math.sin(m*2*PI));
    const [lo,hi]=range(sy,cx-side,cx+side);
    const y=mix(.826,.435,t);
    const radius=limit((hi-lo)/(2*scaleW),.076,.127)*(t===0?.75:1);
    const joint=y>.56?two(1,2,Y(y,.566,.669)):two(0,1,Y(y,.48,.56));
    return [0,y,0,radius,radius*.8,lo,hi,sy,joint];
  },18);
  for (const s of [-1,1]){
    const arm=s<0?4:7,leg=s<0?10:13;
    const outer=ext(s);
    const start=neck+height*.042;
    let end=palm;
    for(let y=at(.741);y>at(.594);y--){
      const run=sample(y).find(([l,r])=>s>0 ? r>cx+height*.178&&l>cx+height*.129 : l<cx-height*.178&&r<cx-height*.129);
      if(run){end=y-1;break;}
    }
    solid(23,t=>{
      const sy=mix(start,end,t);
      const y=mix(.792,.436,t);
      const dx=.092+.155*t;
      const aim=height*(.106+.126*t);
      const [lo,hi]=outer(sy,cx,aim-height*.055,aim+height*.065);
      const radius=limit((hi-lo)/scaleW*.55,.032,.064)*(t===0||t===1?.77:1);
      const joint=y>.581?two(arm,arm+1,Y(y,.663,.601)):two(arm+1,arm+2,Y(y,.552,.51));
      const z=y>.635 ? mix(-.01,0,Y(y,.753,.635)) : mix(0,.065,Y(y,.635,.446));
      return [s*dx,y,z,radius,radius,lo,hi,sy,joint];
    },12);
    solid(30,t=>{
      const sy=mix(split-.034*height,bottom-3,t);
      const y=mix(.49,0,t);
      const kneeY=Y(y,.465,.267), boot=Y(y,.267,.075);
      const ax=.062+.022*kneeY+.016*boot;
      const [lo,hi]=outer(sy,cx,height*(.002+.04*boot),height*(.13+.031*boot));
      const foot=Y(y,.079,.03);
      const w=limit((hi-lo)/scaleW*.5,.038,.067)+foot*.008;
      const joint=y>.16?two(leg,leg+1,Y(y,.302,.224)):two(leg+1,leg+2,Y(y,.093,.059));
      const z=-.011+.015*kneeY-.029*boot+.035*foot;
      return [s*ax,y,z,w,w*(1.06+.69*foot),lo,hi,sy,joint];
    },12);
    const coat=sample(split-6).some(([a,b])=>s<0 ? a<cx-.145*height&&b>cx-.095*height : b>cx+.145*height&&a<cx+.095*height);
    if(coat || params.coat) {
      rig.longCoat=true;
      solid(11,t=>{
        const y=mix(.541,.315,t);
        const sy=mix(split-.085*height,split+height*.089,t);
        const [lo,hi]=outer(sy,cx,.082*height,.182*height);
        return [s*(.085+t*.035),y,-.054,.052-.008*t,.033,lo,hi,sy,two(0,s<0?16:17,.1+.9*min(1,t*3))];
      },8);
    }
  }
  const texture=ff(["-f","rawvideo","-s",`${W}x${H}`,"-pix_fmt","rgba","-i","pipe:0","-c:v","libwebp","-quality","94","-f","webp","pipe:1"],rgba);
  console.log("Fit",id,[top,chin,split,bottom,cx,hl,hr].join(","));
  if(params.portrait) {
    const file=join("src/assets/fighters",id+".js");
    const raw=readFileSync(file,"utf8");
    const [key,asset]=JSON.parse("["+raw.slice(raw.indexOf("(")+1,raw.lastIndexOf(")"))+"]");
    if(key!==id || asset.mode!=="volume")throw Error("Pack the Tripo mesh before its face: "+id);
    asset.rig.face=rig.face;
    asset.portrait="data:image/webp;base64,"+texture.toString("base64");
    writeFileSync(file,'window.BattleWardrobe?.('+JSON.stringify(id)+','+JSON.stringify(asset)+');\n');
  }else pack(id,{coords,normals,uv,indices,weights,texture,rig,mode:"relief"});
}
const only=process.argv.slice(3);
for(let i=0;i<pages.length;i++){
  const page=pages[i];
  if (!page || !page.some(p=>p&&(!only.length || only.includes(p.id))))continue;
  const extract=loadSheet(i);
  page.forEach((p,slot)=>{
    if(!p || (only.length && !only.includes(p.id)))return;
    fitSprite(p.id,extract(slot),p);
  });
}
