/* The same rest skeleton drives the illustrated reliefs and the full meshes.
 * Work in standing heights, with +X toward the enemy and +Z toward the camera. */
(function(global) {
  "use strict";
  const {sin,cos,sqrt,min,max,hypot}=Math;
  // Calibrated rig compression for each displayed head-to-height ratio.
  const proportions=Object.freeze({"2.5":2.13,"3.5":1.145});
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const mix=(a,b,k)=>add(a,mul(sub(b,a),k));
  const unit=a=>mul(a,1/(hypot(...a)||1));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const side=(p,s)=>[s*p[0],p[1],p[2]];
  const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
  const span=(t,a,b)=>smooth((t-a)/(b-a));
  const wave=(t,a,b,c,d)=>span(t,a,b)*(1-span(t,c,d));
  const forward=yaw=>[sin(yaw),0,cos(yaw)];
  function rotation(yaw,pitch=0,roll=0) {
    const front=forward(yaw), right=[cos(yaw),0,-sin(yaw)];
    const up=add(mul(Y,cos(pitch)),mul(front,sin(pitch)));
    return [
      add(mul(right,cos(roll)),mul(up,sin(roll))),
      sub(mul(up,cos(roll)),mul(right,sin(roll))),
      sub(mul(front,cos(pitch)),mul(Y,sin(pitch)))
    ];
  }
  const rotate=(axes,p)=>add(add(mul(axes[0],p[0]),mul(axes[1],p[1])),mul(axes[2],p[2]));
  // An anchored affine transform in row-major form, also used by the CPU renderer.
  function matrix(rows,index,a,b,axes) {
    const t=sub(b,rotate(axes,a));
    for(let k=0;k<3;k++){
      const p=index*12+k*4;
      rows[p]=axes[0][k]; rows[p+1]=axes[1][k]; rows[p+2]=axes[2][k]; rows[p+3]=t[k];
    }
  }
  function align(p,q) {
    // Shortest-arc rotation, avoiding twisting the sleeve as the elbow lifts.
    const v=cross(p,q), d=1+dot(p,q);
    if (d<.00001) return a=>[-a[0],-a[1],a[2]];
    return a=>add(a,add(cross(v,a),mul(cross(v,cross(v,a)),1/d)));
  }
  function link(rows,index,a,b,u,v,yaw,width) {
    const basis=rotation(yaw), axis=unit(sub(b,a)), vector=sub(v,u);
    const scale=hypot(...vector)/(hypot(...sub(b,a))||1);
    const steer=align(rotate(basis,axis),unit(vector));
    matrix(rows,index,a,u,basis.map((e,j)=>steer(add(mul(e,width),mul(rotate(basis,axis),axis[j]*(scale-width))))));
  }
  // The elbow/knee is constrained to the intersection of the two bone spheres.
  function hinge(a,b,pole,l1,l2) {
    const v=sub(b,a), d=max(.00001,hypot(...v)), dir=mul(v,1/d);
    const along=(d*d+l1*l1-l2*l2)/(2*d);
    const offset=unit(sub(pole,mul(dir,dot(dir,pole))));
    return add(add(a,mul(dir,along)),mul(offset,sqrt(max(0,l1*l1-along*along))));
  }
  function boneLength(a,b) { return hypot(...sub(b,a)); }
  function transform(rows,j,p) {
    const i=j*12, [x,y,z]=p;
    return [0,4,8].map(k=>rows[i+k]*x+rows[i+k+1]*y+rows[i+k+2]*z+rows[i+k+3]);
  }

  // No timers affect combat. The action clock survives a complete DOM redraw.
  function solve(actor,time,compact=1) {
    const {rig:r,mode}=actor.material;
    const {kit,phase,action,impact}=actor;
    const kind=action?.kind || "", t=action ? time-action.start : -2;
    const age=impact ? time-impact.start : -2;
    const hurt=wave(age,0,.055,.082,.39)*(impact?.weight || 0);
    const fall=actor.down && !actor.impacts?.length ? (impact?span(age,.03,.51):1) : 0;
    const block=wave(t,0,.18,.48,.82)*(kind==="guard" || kind==="deflect");
    const cast=wave(t,0,.24,.43,.81)*(kind==="cast" || kind==="mend" || kind==="charge");
    const fire=kind==="shoot", melee=kind==="strike";
    const recoil=wave(t,.214,.26,.296,.5)*fire;
    const aim=wave(t,0,.169,.38,.7)*fire;
    const follow=wave(t,.282,.32,.35,.55)*(fire && kit==="twin");
    const coil=wave(t,0,.095,.112,.231)*melee;
    const thrust=wave(t,.113,.23,.31,.54)*melee;
    const ready=(actor.focus||0)*(1-max(aim,block,cast,coil,thrust,fall));
    const step=wave(t,0,.22,.39,.72)*(melee||fire||cast>0);
    const ease=wave(t,.38,.53,.54,.77)*(melee||fire||cast>0);
    const q=compact, flat=mode==="relief", h=1-.15*q, long=kit==="rifle" || kit==="heavy";
    const small=q===proportions["2.5"];
    const fist=kit==="fist" || kit==="claw";
    const haft=["axe","hammer","spear","pole"].includes(kit);
    const facing=flat?.56:.82;
    const breath=sin(2.48*time+phase)+.24*sin(4.96*time+phase*2+.79);
    const bob=sin(1.42*time+phase);
    const pivot=.55+.10*q, wide=1+q*.12, big=1+q*.67;
    const rows=actor.rows || (actor.rows=new Float32Array(18*12));
    // The small stance takes a breath on selection and settles through the knees.
    const spring=small ? .003*breath+.013*ready-.018*ease : 0;
    const height=(.429-.018*block-.032*aim-.041*thrust-.038*coil-.047*hurt-.225*fall+.004*breath-.013*step+spring)*h;
    const root=[-.006+.005*bob+.029*ready+.045*step+.034*thrust-.05*coil-.067*hurt-.013*recoil,height,.024*coil];
    const spine=rotation(pivot,.025+thrust*.09);
    const yaw=facing-.12*breath*.2-.28*aim+.15*recoil+.32*hurt-.47*coil+.63*thrust+.2*block;
    const pitch=.085+.015*breath+.05*ready+.18*aim+.08*block-.07*cast+.13*thrust-.36*hurt+.80*fall;
    const chest=rotation(yaw,pitch,.04*breath-.12*coil-.08*thrust+.32*hurt);
    const waist=rotation((pivot+yaw)*.5,pitch*.6);
    const bodyHeight=h+.005*breath;
    const place=(i,bone,base,anchor)=>matrix(rows,i,base,anchor,[mul(bone[0],wide),mul(bone[1],bodyHeight),mul(bone[2],wide)]);
    place(0,spine,[0,r.hip[1],0],root);
    const lumbar=[0,.548,0],sternum=[0,.616,0];
    place(1,waist,lumbar,transform(rows,0,lumbar));
    place(2,chest,sternum,transform(rows,1,sternum));
    const head=transform(rows,2,r.neck);
    const gaze=rotation((flat?.78:1.14-.111*q)+.043*bob+.18*aim-.33*hurt-.24*cast+.12*thrust,
      .026+.023*breath+.095*aim-.14*cast-.43*hurt+.64*fall,.035*bob+.17*aim+.25*hurt);
    matrix(rows,3,r.neck,head,gaze.map(axis=>mul(axis,big)));
    const look=[.986,0,.167], across=[.167,0,-.986];
    const feet=[],grips=[],arms=[];
    const guns=kit==="gun" || kit==="twin";
    const lift=.046*(wave(t,0,.089,.092,.206)+wave(t,.403,.55,.551,.72))*(melee||fire||cast>0);
    for(const s of [-1,1]){
      const leg=s<0 ? 10 : 13, arm=s<0 ? 4 : 7;
      const hip=side(r.hip,s),knee=side(r.knee,s),ankle=side(r.ankle,s);
      const top=transform(rows,0,hip);
      const bootScale=1+.10*q;
      const heel=[s*.113+(s>0?.079*step:.044*ease),ankle[1]*bootScale+(s>0?lift:.01*thrust),-.102*s];
      const joint=hinge(top,heel,[.90,0,s<0?1.32:-.02],boneLength(hip,knee)*h,boneLength(knee,ankle)*h);
      const footAngle=s<0?.58:1.31;
      link(rows,leg,hip,knee,top,joint,footAngle,wide);
      link(rows,leg+1,knee,ankle,joint,heel,footAngle,wide);
      matrix(rows,leg+2,ankle,heel,rotation(footAngle,.85*lift).map(axis=>mul(axis,bootScale)));
      const hem=rotation(pivot+.17*s+.076*bob,-.20-.09*step-.08*thrust-.14*cast+.05*breath,s*.12);
      place(s<0?16:17,hem,hip,top);
      feet.push([heel[0],heel[1]-ankle[1]*bootScale,heel[2]]);
      const socket=side(r.shoulder,s), armTop=transform(rows,2,socket);
      const elbow=side(r.elbow,s),wrist=side(r.wrist,s),grip=side(r.grip,s);
      arms.push({s,arm,socket,armTop,elbow,wrist,grip});
    }

    const upper=transform(rows,2,[0,.75,0]);
    const angle=-.31+.386*aim+.13*ready+.119*recoil+.34*hurt-.41*fall+(small?1.08:1.38)*block+.59*cast;
    const barrel=add(mul(look,cos(angle)),mul(Y,sin(angle)));
    const rise=add(mul(look,-sin(angle)),mul(Y,cos(angle)));
    const gripR=add(upper,[.047+.048*aim-.024*recoil+.064*block,-.136*h+(.145-.013*q)*aim+.007*breath+.093*block+.063*cast,.10+.018*aim+.022*q]);
    if(small && long){
      gripR[0]+=.057*block;
      gripR[1]-=.033*block+.023*aim;
    }
    const weapons=[];
    if(long) weapons.push({type:kit,base:gripR,basis:[barrel,rise,cross(barrel,rise)],shot:fire?t-.216:-2});
    for(const {s,arm,socket,armTop,elbow,wrist,grip} of arms){
      const near=s<0;
      let hand=add(upper,[near?.057:.159,(-.18+.018*breath)*h,-s*.149]);
      const flex=fist || kit==="blade" || kit==="shield" || haft;
      if(long) hand=near?gripR:add(gripR,add(mul(barrel,.17),[-.012,.008,-.029]));
      else if(kit==="bow"){
        const draw=aim*(1-span(t,.204,.238));
        hand=add(upper,near?[.117-.087*draw,-.121+.121*aim,.176]:
          [.273+.082*aim,-.106+.114*aim,.055]);
      }
      else if (guns) {
        const kick=near?recoil:follow;
        const deploy=kit==="twin"||near;
        if(deploy) {
          // Offset the two wrists in depth and height so the nearer pistol
          // clears the chin without stretching the forearm through the stock.
          if(small) hand=add(armTop,[
            (near?.15:.13)+(near?.117:.09)*aim-.023*kick+.024*ready,
            -.23*h+(near?.027:.047)+(near?.105:.165)*aim+.011*kick+.009*breath,
            near?.079:.028
          ]);
          else {
            hand=add(armTop,[.10+(.213-.04*q)*aim-.048*kick+.026*ready,-.23*h+.21*aim+.018*kick+.009*breath,.028*s]);
            if(!near) hand[1]+=.075*aim;
          }
        }
      } else if (flex) {
        const handBase=near?[.083,-.13+.013*bob,.131]:[.207,-.086+.01*breath,-.07];
        hand=add(upper,handBase);
        if(near) hand=add(hand,[-.12*coil+.25*thrust,.043*coil+.102*thrust,.049*coil-.13*thrust]);
        else hand=add(hand,[.025*coil-.123*thrust,.047*coil-.04*thrust,.033*thrust]);
      } else {
        hand=add(armTop,[near?.11:.09,near?-.152:-.22,-s*.064]);
        if (near) hand[1]+=.015*bob;
        if (kit==="staff" && near) hand[0]+=.093;
      }
      if(!long) {
        const raised=near && small;
        hand=mix(hand,add(upper,raised?[.154,-.037,.15]:[near?.102:.225,near?.014:.198,-s*.132]),cast);
        hand=mix(hand,add(upper,raised?[.205,-.018,.104]:[near?.178:.222,near?.047:-.028,-s*.049]),block);
      }
      if(!long) hand=mix(hand,add(armTop,[-.06,-.24,-s*.12]),hurt*.63+fall*.34);
      const l1=boneLength(socket,elbow)*h,l2=boneLength(elbow,wrist)*h;
      const handLength=boneLength(wrist,grip)*(1+.10*q);
      const armDir=unit(sub(hand,armTop));
      const limit=l1+l2+handLength;
      if (hypot(...sub(hand,armTop))>limit*1.045) hand=add(armTop,mul(armDir,limit*1.045));
      const bend=hinge(armTop,hand,[-.47,-1,-s*(.55+.32*block)],l1,l2+handLength);
      const joint=mix(bend,hand,l2/(l2+handLength));
      link(rows,arm,socket,elbow,armTop,bend,yaw,wide);
      link(rows,arm+1,elbow,wrist,bend,joint,yaw,wide);
      link(rows,arm+2,wrist,grip,joint,hand,yaw,1+.21*q);
      grips.push(hand);
      if(guns && (kit==="twin" || near)){
        const tilt=-.91+.95*aim+.27*(near?recoil:follow)+.16*ready+.44*hurt-.63*fall+
          (small?((near?.34:.22)*(1-aim)-.083*aim):0);
        const f=add(mul(look,cos(tilt)),mul(Y,sin(tilt)));
        weapons.push({type:"gun",base:hand,basis:[f,add(mul(look,-sin(tilt)),mul(Y,cos(tilt))),cross(f,Y)],shot:fire?t-(near?.214:.282):-2});
      }
      if(near && (haft || ["blade","staff"].includes(kit)) || !near && kit==="bow"){
        const a=kit==="staff" ? 1.049-.51*cast-(small?.56*hurt:0) :
          kit==="bow" ? 1.225+.34*aim : ["spear","pole"].includes(kit)?.3+.38*coil-.35*thrust :
          haft?.944+1.31*coil-1.43*thrust+.38*block:.70+1.55*coil-1.17*thrust+(small?.46:.64)*block;
        const f=add(mul(look,cos(a)),mul(Y,sin(a)));
        weapons.push({type:kit,base:hand,basis:[f,add(mul(look,-sin(a)),mul(Y,cos(a))),cross(look,Y)],shot:fire?t-.216:-2});
      }
      if(!near && kit==="shield") weapons.push({type:kit,base:hand,basis:rotation(-.79+.41*block,.06,-.1*hurt),shot:-2});
    }
    const nod=small?.020*bob-.072*ready+.067*coil-.052*ease:0;
    const face={size:.181+.11*q,tilt:.012*bob+.104*aim+.146*thrust+.16*block-.34*hurt+.48*fall-.063*cast+nod,
      base:add(head,[.003-.002*q-.018*aim-.03*hurt,.001+.012*aim,.088+.01*q]),
      mood:hurt>.44 || fall>.5 ? "hurt" : (time+phase)%4.18<.095 ? "blink" : "idle"};
    return {rows,grips,head,face,feet,weapons,block,cast,hurt,thrust,coil,step,fall,aim,recoil,t,age,
      flash:wave(age,0,.026,.051,.142),advance:thrust+.35*wave(t,.14,.226,.344,.67)};
  }
  global.CastMotion={proportions,solve,add,mul,sub,cross,unit,rotate,transform,wave,span};
})(globalThis);
