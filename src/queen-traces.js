// Steering the camera must not leave a trail. Keep samples in model space,
// then project them with the current orbit, lens and attack pose.
(function (global) {
  "use strict";
  const {sides,tail,jaw,bones}=global.QueenSkeleton;
  const blades=[...sides.map(s=>s.arms[1].links.at(-1)),tail.links.at(-1)];
  const soles=sides.flatMap(s=>s.legs.map(leg=>leg.links.at(-1)));
  const end=(pose,joint)=>pose.transforms[joint](bones[joint][1]);

  function create() {
    const floor=document.createElement("span");
    const streaks=document.createElement("canvas");
    floor.className="creature-floor";
    streaks.className="creature-traces";
    const ctx=streaks.getContext("2d");
    const shadows=[null,...soles].map(()=>{
      const el=document.createElement("i");
      floor.append(el);
      return {el,projected:""};
    });
    let width=0,height=0,dirty=false,lastMove,particles=[];
    const ribbons=blades.map(()=>[]);
    function resize(w,h) {
      width=w; height=h;
      const factor=Math.min(1.3,1320/Math.max(w,h,1));
      const x=Math.ceil(w*factor), y=Math.ceil(h*factor);
      if (x===streaks.width && y===streaks.height) return;
      streaks.width=x; streaks.height=y;
      if (w && h && ctx) ctx.setTransform(x/w,0,0,y/h,0,0);
      dirty=false;
    }

    function draw(pose,view,stopped) {
      if (!width || !height) return;
      const {move,near,angle}=view;
      const {scale,cy}=global.QueenRenderer.frame({width,height},near,pose.reach,pose.fall);
      const c=Math.cos(angle),s=Math.sin(angle);
      function project([x,y,z]) {
        const depth=z*c-x*s;
        const k=scale/(1-depth/1290);
        return {x:width*.5+(x*c+z*s)*k,y:height*.5+(y+.28*(depth-z)-cy)*k,k,depth};
      }
      for (let i=0;i<shadows.length;i++) {
        const p=project(i ? end(pose,soles[i-1]) : [0,513,0]);
        const size=p.k*(i ? 1.03 : 4.2);
        const text=`translate(${p.x.toFixed(1)}px,${(p.y+5*p.k).toFixed(1)}px) scale(${size.toFixed(3)})`;
        if (shadows[i].projected!==text) {
          shadows[i].projected=text;
          shadows[i].el.style.transform=text;
        }
      }
      if (!ctx) return;
      if (dirty) { ctx.clearRect(0,0,width,height); dirty=false; }
      if (lastMove!==move || stopped) {
        ribbons.forEach(trail=>trail.length=0);
        particles=[];
        lastMove=move;
      }
      const t=move.time;
      if (stopped || t<0) return;
      if (move.kind==="stress" && t>.27 && t<1.5) {
        // Individual droplets detach from the moving jaw. Once detached each
        // follows a ballistic path, independent of head turns and frame rate.
        for (let i=0;i<26;i++) {
          const birth=.275+(i%9)*.043+Math.floor(i/9)*.139;
          const age=t-birth;
          if (age<0 || age>.51) continue;
          const origin=particles[i] ||= end(pose,jaw);
          const vx=165*Math.sin(i*4.1),vy=-98+134*Math.sin(i*2.23);
          const vz=110+119*(.5+.5*Math.cos(i*7.3));
          const at=a=>project([origin[0]+vx*a,origin[1]+vy*a+540*a*a,origin[2]+vz*a]);
          const p=at(age),last=at(Math.max(0,age-.027));
          if (p.depth<10) continue;
          ctx.beginPath();
          ctx.moveTo(last.x,last.y);
          ctx.lineTo(p.x,p.y);
          ctx.strokeStyle=`rgba(193,226,234,${(.72-age*1.36)*Math.min(1,p.depth/84)})`;
          ctx.lineWidth=Math.max(.7,p.k*(i%3===0 ? 1.72 : .92));
          ctx.lineCap="round"; ctx.stroke();
          dirty=true;
        }
      }
      if (t<.19 || t>1.12 || !["cleave","attack"].includes(move.kind)) return;
      for (let i=0;i<blades.length;i++) {
        const whip=i===2;
        if (whip !== (move.kind==="attack")) continue;
        const trail=ribbons[i];
        const start=whip ? .265 : .21+i*.09;
        const stop=whip ? .64 : .475+i*.09;
        if (t>=start && t<=stop && t!==trail.at(-1)?.time) trail.push({time:t,point:end(pose,blades[i])});
        while (trail.length && trail[0].time<t-.155) trail.shift();
        if (trail.length<2) continue;
        const path=trail.map(sample=>project(sample.point));
        const fade=Math.max(0,1-Math.max(0,t-stop)/.15);
        for (let j=1;j<path.length;j++) {
          const a=path[j-1],b=path[j];
          const intensity=fade*j/path.length*Math.min(1,Math.max(0,(b.depth+10)/110));
          if (intensity<=0) continue;
          // Use the two neighbouring samples for a smooth tangent on
          // slower devices. The last point still meets the blade exactly.
          const before=path[j-2] || a, after=path[j+1] || b;
          ctx.beginPath(); ctx.moveTo(a.x,a.y);
          ctx.bezierCurveTo(a.x+(b.x-before.x)/6, a.y+(b.y-before.y)/6,
            b.x-(after.x-a.x)/6,b.y-(after.y-a.y)/6,b.x,b.y);
          ctx.lineCap="round";
          ctx.strokeStyle=`rgba(120,193,233,${.2*intensity})`;
          ctx.lineWidth=Math.max(.65,b.k*intensity*(whip?14:9));
          ctx.stroke();
          ctx.strokeStyle=`rgba(224,248,255,${.87*intensity})`;
          ctx.lineWidth=Math.max(.75,b.k*intensity*2.9);
          ctx.stroke();
          dirty=true;
        }
      }
    }

    return {draw,resize,mount(node,canvas) {node.append(floor,canvas,streaks);} };
  }
  global.QueenTraces={create};
})(window);
