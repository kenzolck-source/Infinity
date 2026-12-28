// The stage supplies time and actual combat events. Bone transforms are in
// bind space. A single palette drives the model, including the closing jaws.
(function (global) {
  "use strict";
  const {bones,spine,sides,tail,head,jaw}=global.QueenSkeleton;
  const {sin,cos,max}=Math;
  const blend=(a,b,k)=>a+(b-a)*k;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const len=a=>Math.hypot(...a)||1;
  const unit=a=>mul(a,1/len(a));
  const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const smooth=t=>t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);
  const wave=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
  function key(t,...frames) {
    for (let i=2;i<frames.length;i+=2) {
      if (t<=frames[i]) return blend(frames[i-1],frames[i+1],smooth((t-frames[i-2])/(frames[i]-frames[i-2])));
    }
    return frames.at(-1);
  }

  function pivot(centre, yaw=0, pitch=0, roll=0, shift=[0,0,0]) {
    const c=cos(yaw), s=sin(yaw), a=cos(pitch), b=sin(pitch), p=cos(roll), q=sin(roll);
    const offset=add(centre,shift);
    return v=>{
      const x=v[0]-centre[0],y=v[1]-centre[1],z=v[2]-centre[2];
      const tx=c*x+s*z, tz=c*z-s*x, ty=a*y-b*tz;
      return add([p*tx-q*ty,q*tx+p*ty,b*y+a*tz],offset);
    };
  }

  // Rotate one rigid segment from its bind direction to its solved direction.
  function align([from,to],start,end) {
    const u=unit(sub(to,from)), v=unit(sub(end,start)), n=cross(u,v);
    const k=1/max(.00001,1+dot(u,v));
    return point=>{
      const local=sub(point,from), a=cross(n,local);
      return add(start,add(local,add(a,mul(cross(n,a),k))));
    };
  }
  function plantedLeg(chain,desired,transforms) {
    const {points,links}=chain;
    const lengths=links.map(i=>len(sub(bones[i][1],bones[i][0])));
    const path=desired.slice();
    // Forward/backward reaching IK keeps the soles planted during recoil.
    for(let pass=0;pass<9;pass++) {
      path[links.length]=points.at(-1);
      for(let j=links.length-1;j>=0;j--)
        path[j]=add(path[j+1],mul(unit(sub(path[j],path[j+1])),lengths[j]));
      path[0]=desired[0];
      for(let j=0;j<links.length;j++)
        path[j+1]=add(path[j],mul(unit(sub(path[j+1],path[j])),lengths[j]));
    }
    links.forEach((i,j)=>{ transforms[i]=align(bones[i],path[j],path[j+1]); });
  }

  // The exported tail hangs below the soles. Coil it back into the depth
  // of the chamber. A strike uncoils from the hip before the barb crosses.
  const coilPath=[
    [0,378,17],[-18,416,-28],[-22,430,-70],[-11,436,-111],[15,436,-150],[44,430,-181],
    [74,426,-202],[116,423,-216],[158,422,-215],[207,416,-196],[247,404,-170],
    [286,376,-131],[304,350,-111],[326,290,-93],[332,218,-72],[320,138,-39],
    [291,85,8],[247,65,61],[211,66,100],[186,88,142],[191,162,170]
  ];
  const thrustPath=[
    ...coilPath.slice(0,9),[209,420,-198],[254,410,-176],[285,388,-125],[291,371,-91],
    [285,337,-33],[258,299,19],[208,256,84],[140,225,140],[85,202,193],
    [47,193,239],[20,193,293],[-40,205,349]
  ];
  function sweepTail(p,hip,transforms) {
    const {clock,flinch,coil,lash,whip,guard}=p;
    const sweep=pivot([216,392,-125],.45-1.35*whip,-.21*whip,.14*whip);
    const targets=coilPath.map(([x,y,z],i)=>{
      const k=i/20, bend=sin(clock*1.63-k*5.3), flick=sin(clock*2.16-k*7.3);
      const idle=[
        x+27*k*bend-34*coil*k+10*flinch*k,
        y+16*k*flick-17*coil*k+27*flinch*k-16*guard*k,
        z+35*k*bend+84*coil*k*k
      ];
      const strike=mix(thrustPath[i],sweep(thrustPath[i]),smooth((i-8)/7));
      return mix(idle,strike,lash);
    });
    const root=hip(coilPath[0]);
    const path=[root];
    tail.links.forEach((link,i)=>{
      const length=len(sub(bones[link][1],bones[link][0]));
      path.push(add(path[i],mul(unit(sub(targets[i+1],targets[i])),length)));
      transforms[link]=align(bones[link],path[i],path[i+1]);
    });
  }

  function limbs(p,side,chest,hip,transforms) {
    const {sign:s}=side;
    const {clock,air,flinch,recoil,wind,reach,guard,scream,sweep,fall}=p;
    const snap=s<0 ? p.left : p.right;
    const drift=sin(clock*1.78+s);
    side.arms.forEach(({points,links},i)=>{
      const front=i===1;
      const angles=[
        [s*(.055*drift-.13*guard-.27*snap), .16*guard, s*(.1-.15*air+.27*fall-.37*recoil-.25*wind-.22*scream)],
        [s*(.135*air+.21*wind-.14*reach),.11*drift-.18*guard,s*(.06*drift+.27*recoil+.12*scream-.09*wind)],
        front ? [
          -s*(.14*drift+1.22*snap+1.33*guard),.18*air+.48*snap+.74*guard,
          s*(.09*drift-.67*wind+.58*guard+.52*sweep)
        ] : [
          -s*(.12*air+.81*reach+1.05*guard),.12*drift+.49*guard,
          s*(-.12*drift-.29*wind+.21*guard+.28*reach)
        ],
        [s*.16*drift,.14*air+.36*snap+.25*guard,s*(.16*drift+.85*snap+.86*guard-.41*wind+.23*flinch)],
        [0,.17*drift,s*(.33*drift-.24*wind+.48*reach)]
      ];
      let parent=chest;
      links.forEach((index,j)=>{
        const local=pivot(points[j],...angles[j]);
        const root=parent;
        parent=v=>root(local(v));
        transforms[index]=parent;
      });
    });
    side.legs.forEach((leg,i)=>{
      const root=hip(leg.points[0]);
      const targets=leg.points.map(([x,y,z],j)=>{
        if (!j) return root;
        return [x+s*(j===2 ? 4*air+9*reach+13*fall : 0),y+3*air+23*fall,z+i*flinch*8];
      });
      plantedLeg(leg,targets,transforms);
    });
    const lift=pivot([0,248,30],-s*air*.10,air*.042,-s*.067*air,[s*air*3,-2*air,air*2]);
    transforms[side.rib]=v=>chest(lift(v));
    const spines=pivot([s*32,201,-10],-s*(.095*air+.15*recoil),.07*drift-.28*scream,s*.09*guard);
    transforms[side.spineFin]=v=>chest(spines(v));
  }


  function animate({clock,move,impact,gaze}) {
    const at=name=>move.kind===name ? move.time : -1;
    const air=.5-.5*cos(clock*1.93);
    const sway=sin(clock*1.31), wake=sin(clock*.89-.45);
    const cleave=at("cleave"), tailStrike=at("attack"), roar=at("stress"), block=at("guard");
    const wind=wave(cleave,0,.23,.25,.4)+wave(tailStrike,0,.27,.31,.5);
    const sweep=wave(cleave,.35,.64,.74,1.1);
    const reach=key(cleave,0,0,.25,0,.405,1,.49,.97,.74,.4,1.19,0);
    const left=wave(cleave,.2,.4,.52,.98), right=wave(cleave,.29,.46,.62,1.07);
    const scream=wave(roar,.16,.37,.96,1.42);
    const snarl=wave(roar,0,.14,.25,.39);
    const guard=wave(block,0,.36,.95,1.48)+wave(at("parry"),0,.095,.19,.57)*.72;
    const coil=wave(tailStrike,0,.23,.37,.49);
    const lash=wave(tailStrike,.26,.415,.55,1.01);
    const whip=wave(tailStrike,.394,.57,.72,.93);
    const twist=key(tailStrike,0,0,.26,1,.49,-1,.68,-.83,1.22,0);
    const strike=impact.time;
    const flinch=key(strike,0,0,.073,1,.145,.96,.37,-.19,.52,.085,.77,0)*impact.force;
    const recoil=wave(strike,.03,.16,.2,.57)*impact.force;
    const fall=smooth(at("fall")/.47);
    const side=impact.side;
    const dx=5*wake+side*(36*flinch+11*recoil)+twist*31;
    const dy=-12*air+13*guard+14*wind-9*scream+22*snarl+23*reach+115*fall;
    const dz=14*air-41*wind+107*reach+26*scream-69*recoil-65*fall;
    const turn=.075*wake+gaze.x*.065+twist*.36+.25*side*flinch;
    const roll=.045*sway-side*.21*recoil+.09*twist+.37*fall;
    const transforms=[];
    const hip=pivot([0,360,12],.06*wake,.03*sway,.09*flinch,[dx*.24,dy*.27,dz*.3]);
    const belly=pivot([0,303,32],turn*.48,.1*reach,roll*.5,[dx*.64,dy*.62,dz*.68]);
    const chest=pivot([0,246,34],turn,wind*.12-.25*reach,roll,[dx,dy,dz]);
    const neck=pivot([0,175,22],.04*sway,.03*air,-.12*side*flinch,[0,4*sin(clock*1.93-.65)+11*snarl+24*fall,37*reach+9*air]);
    const yaw=.21*sin(clock*.82)+gaze.x*.27+side*flinch*.35+twist*.18;
    const pitch=.025+.077*sin(clock*1.93-.7)-.18*gaze.y+.17*scream+.21*recoil-.25*snarl-.28*fall-.17*guard;
    const skull=pivot([0,148,37],yaw,pitch,.08*sway+.17*side*flinch+.034*scream*sin(clock*42));
    const gape=max(.034+.046*air,scream*(.91+.09*sin(clock*39)),wave(cleave,.15,.36,.55,.96),recoil*.66,fall*.69);
    const chin=pivot([0,134,43],0,-gape*.62,0,[0,5*gape,0]);
    transforms[spine.links[0]]=hip;
    transforms[spine.links[1]]=belly;
    transforms[spine.links[2]]=chest;
    transforms[spine.links[3]]=v=>chest(neck(v));
    transforms[head]=v=>chest(neck(skull(v)));
    transforms[jaw]=v=>transforms[head](chin(v));
    const p={clock,air,scream,reach,wind,guard,lash,coil,whip,left,right,sweep,recoil,flinch,fall};
    sides.forEach(side=>limbs(p,side,chest,hip,transforms));
    sweepTail(p,hip,transforms);
    return {transforms,gape,reach,fall,scream,shock:wave(impact.time,0,.042,.062,.19)*impact.force};
  }

  function palette(transforms,out) {
    for(let i=0;i<transforms.length;i++) {
      const f=transforms[i], t=f([0,0,0]), x=f([1,0,0]), y=f([0,1,0]), z=f([0,0,1]);
      for(let j=0;j<3;j++) {
        const k=12*i+4*j;
        out[k]=x[j]-t[j];out[k+1]=y[j]-t[j];out[k+2]=z[j]-t[j];out[k+3]=t[j];
      }
    }
  }
  global.QueenMotion={animate,palette};
})(globalThis);
