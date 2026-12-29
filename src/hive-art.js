(function(global) {
  "use strict";
  // Illustrated cutouts. Pivots are measured on each atlas, independently of
  // CSS pixels. These creatures use the illustration directly in battle.
  const {min,max,sin,cos,atan2,hypot,round,PI}=Math;
  const {wave,span}=global.CastMotion;
  const definitions={
    "infected-worker":["outbreak",698,818],
    "mutant-dog":["outbreak",929,733],
    crawler:["outbreak",1200,794],
    "alien-queen":["queen",1360,1050],
    "alien-praetorian":["guard",1090,1000],
    "alien-warrior":["guard",940,953],
    facehugger:["brood",995,763],
    chestburster:["brood",755,900]
  };
  // source x, y, width, height, absolute socket x and y
  const shapes={
    mask:[20,71,292,310,156,207],coat:[344,6,261,407,450,338],
    sleeve:[636,25,300,381,859,91],bootleg:[986,4,222,410,1124,82],
    muzzle:[12,452,296,298,205,567],ribs:[310,469,326,238,471,581],
    forepaw:[644,426,286,378,863,488],haunch:[995,428,226,370,1138,509],
    beak:[30,836,262,394,213,982],hump:[294,819,339,407,481,1099],
    rake:[635,816,335,433,858,897],tibia:[983,826,258,417,1140,904],
    crown:[1,0,490,584,235,513],thorax:[490,0,337,632,656,416],
    stilt:[850,0,400,621,897,319],scythe:[4,620,442,630,167,706],
    hook:[448,651,345,593,744,713],sting:[795,627,456,621,847,1172],
    bug:[21,191,437,379,252,387],climber:[466,108,350,464,520,311],
    whip:[870,38,382,525,951,503],maw:[22,679,399,478,276,925],
    coil:[411,631,414,584,568,712],barb:[865,694,383,503,1177,760],
    helm:[25,8,365,459,220,316],cuirass:[404,4,380,504,554,393],
    claw:[784,8,386,480,1037,110],boot:[1193,1,282,492,1385,87],
    dome:[24,537,359,443,211,793],shell:[438,510,329,513,554,914],
    talon:[789,521,362,492,1072,599],shin:[1197,515,253,504,1361,585]
  };
  const art=new Map();
  function atlas(key) {
    if(!art.has(key)){
      const image=new Image();
      image.src="./src/assets/creatures/"+key+".webp";
      art.set(key,image.decode().then(()=>image).catch(e=>{art.delete(key);throw e;}));
    }
    return art.get(key);
  }
  // Move one socket and rotate its local frame. Front and far limbs differ
  // in brightness, apparent length and phase. Feet below use a fixed toe.
  function brush(c,image){
    return (shape,x,y,size,a=0,mirror=1,far=false)=>{
      const [l,t,w,h,px,py]=shapes[shape];
      c.save();
      c.translate(x,y);c.rotate(a);c.scale(size*mirror,size);
      if(far)c.filter="brightness(0.57) saturate(0.8)";
      c.drawImage(image,l,t,w,h,l-px,t-py,w,h);
      c.restore();
    };
  }
  function planted(put,shape,hipX,hipY,toeX,toeY,lengthX,lengthY,far) {
    const flip=toeX<hipX?-1:1;
    const dx=toeX-hipX,dy=toeY-hipY;
    const angle=atan2(dy,dx)-atan2(lengthY,lengthX*flip);
    put(shape,hipX,hipY,hypot(dx,dy)/hypot(lengthX,lengthY),angle,flip,far);
  }
  // The same leg drawing on the far side still points left. Rotate it around
  // the hip or shoulder to keep each claw on its own contact point.
  function reach(put,key,joint,foot,rest,far) {
    const dx=foot[0]-joint[0],dy=foot[1]-joint[1];
    const a=atan2(dy,dx)-atan2(rest[1],rest[0]);
    put(key,...joint,hypot(dx,dy)/hypot(...rest),a,1,far);
  }
  function local(x,y,a){
    return (u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)];
  }
  function worker(put,p) {
    const {clock:t,breathe:b,coil,slash,leap,brace,hurt,kick,fall}=p;
    const twitch=sin(5*t)*sin(1.51*t)**8;
    const x=11*sin(1.7*t)+40*coil-45*leap+47*hurt;
    const y=-324+8*b+51*coil+47*brace+163*fall;
    const a=-.19+.036*b+.32*coil-.49*leap+.33*hurt-.68*fall;
    const joint=local(x,y,a);
    reach(put,"bootleg",joint(-55,1),[-145-55*leap,-42-25*leap],[-52,319],true);
    put("sleeve",...joint(-52,-197),.94,.38+.099*sin(1.69*t)+.39*brace+.35*leap,1,true);
    put("coat",x,y,1,a);
    reach(put,"bootleg",joint(58,6),[98+57*leap,-4-44*leap],[-52,319],false);
    put("mask",...joint(-17,-248+5*b),.96,-.07+.055*b+.105*twitch+.38*kick-.30*leap+.12*brace);
    put("sleeve",...joint(72,-204),1.12,-.31+.07*twitch+.11*sin(1.5*t)-.38*coil+1.62*slash+.95*brace-.39*hurt);
  }
  function hound(put,p) {
    const {clock:t,breathe:b,coil,slash,leap,hurt,kick,fall}=p;
    const x=12+74*coil-48*leap+46*hurt,y=-295+7*b+82*coil+155*fall;
    const a=.11+.045*b-.13*coil+.29*leap+.21*hurt-.62*fall;
    const joint=local(x,y,a);
    reach(put,"haunch",joint(109,-13),[153+112*leap,-48-74*leap],[-83,258],true);
    reach(put,"forepaw",joint(-138,5),[-188-173*slash,-39-137*leap],[-143,277],true);
    put("ribs",x,y,1.35,a);
    reach(put,"haunch",joint(155,6),[298+87*leap,-1-58*leap],[-83,258],false);
    put("muzzle",...joint(-164,-23+8*b),1.02,.14+.052*sin(3*t)+.41*kick-.26*coil+.31*slash);
    reach(put,"forepaw",joint(-87,9),[-273-138*slash,-4-201*leap],[-143,277],false);
  }
  function crawler(put,p) {
    const {clock:t,breathe:b,coil,slash,leap,brace,hurt,kick,fall}=p;
    const x=82+15*sin(1.56*t)+59*coil-62*leap+58*hurt;
    const y=-338-11*b+64*coil+65*brace+155*fall;
    const a=.26+.039*b+.24*coil-.16*leap+.28*hurt-.72*fall;
    const joint=local(x,y,a);
    reach(put,"tibia",joint(78,16),[143+68*leap,-65-46*leap],[-64,288],true);
    reach(put,"rake",joint(-144,-80),[-401-86*leap,-46-78*leap],[-117,307],true);
    put("hump",x,y,1.4,a);
    reach(put,"tibia",joint(93,21),[339+57*leap,-24-43*leap],[-64,288],false);
    put("beak",...joint(-142,-87+9*b),1.14,.105+.061*sin(2*t)+.4*kick-.17*coil+.33*leap);
    // The heavy forearm sweeps in a circular arc rather than shortening
    // as its fingers pass in front of the chest.
    put("rake",...joint(29,-80),1.25,.012+.035*b-.47*coil+1.04*slash+.79*brace-.26*hurt+.41*fall);
  }
  function queen(put,p){
    const {clock:t,breathe:b,coil,slash,leap,lash,shriek,brace,hurt,kick,fall,look}=p;
    const sway=sin(1.67*t),lift=sin(2.04*t+.8);
    const hipX=-55+9*sway+36*coil-34*leap+37*hurt;
    const hipY=-252+5*b+53*coil-25*leap+23*brace+144*fall;
    const lean=-.16+.024*lift+.26*coil-.37*leap+.24*hurt+.12*shriek-.7*fall;
    const anchor=(x,y)=>[hipX+x*cos(lean)-y*sin(lean),hipY+y*cos(lean)+x*sin(lean)];
    const [nx,ny]=anchor(-3,-363+12*b);
    const [sx,sy]=anchor(71,-259+9*b);
    const [fx,fy]=anchor(-90,-282+9*b);
    put("sting",hipX+31,hipY+120,1.237,.275+.089*sway+.16*coil-1.04*lash+.49*fall);
    for (const side of [-1,1]){
      planted(put,"stilt",hipX+side*47,hipY-6,side*(side<0?287:342),-63,319,291,true);
    }
    put("scythe",fx,fy,.89,.37-.32*coil+.67*slash+.14*lift-.52*brace,1,true);
    put("hook",fx+31,fy+130,.477,.32+.1*sway-.45*brace+.47*leap,1,true);
    put("thorax",hipX,hipY,.974,lean);
    for(const side of [-1,1]){
      planted(put,"stilt",hipX+side*87,hipY+18,side*(side<0?469:444),side>0?2:-18,319,291,false);
    }
    put("hook",sx-1,sy+137,.57,-.011+.1*sway+.72*leap-.65*brace+.16*hurt);
    // The crown and claws follow the chest but do not share its axis.
    put("crown",nx-16,ny+34,.86,-.025-.046*b+.43*shriek+.14*coil-.25*leap+.26*kick+.054*look-.21*fall);
    put("scythe",sx,sy,1.02,-.434+.087*lift-.58*coil+1.564*slash+.46*brace-.42*shriek-.23*hurt+.33*fall);
  }
  function bug(put,p) {
    const {clock:t,breathe:b,coil,slash,leap,hurt,kick,fall}=p;
    const x=-58+19*sin(t*2.7)+19*coil-74*leap+47*hurt;
    const y=-245+10*b+69*coil-57*leap+46*hurt+124*fall;
    put("whip",x+116,y-41,1.07,.19+.15*sin(3*t)-.44*coil+.54*slash-.23*hurt+.81*fall);
    for(let i=0;i<8;i++){
      const back=i<4, j=i%4;
      const step=sin(3.3*t+j*2.3+(back?PI:0));
      if(i===4)put("bug",x,y,1.12,.19+.04*b+.13*coil-.34*leap+.34*kick-.42*fall);
      const h=x-76+71*j, v=y+23+21*sin(j);
      const foot=x+(j-1.48)*(back?228:260)+(back?20:0)+step*11;
      planted(put,"climber",h,v,foot+53*leap,(back?-63:0)-max(0,step)*19-leap*137+13*sin(j*2.69),242,244,back);
    }
  }
  function larva(put,p) {
    const {clock:t,breathe:b,coil,slash,leap,hurt,kick,shriek,fall}=p;
    const a=.11*sin(2*t)-.42*leap+.32*coil+.33*hurt-.88*fall;
    const x=-40+427*sin(a),y=-485+450*(1-cos(a));
    put("barb",x-7,y+125,.65,.3+sin(4*t)*.11+slash*.77,1,true);
    put("coil",x,y,.97,a);
    put("maw",x-16,y-23+12*b,1.035,-.13+.048*b+.25*coil+.38*kick-.31*leap+.45*shriek);
    put("barb",x+116,y+171,.79,-.38+.076*sin(2.2*t)-.51*coil+1.073*slash-.17*hurt);
  }
  function warrior(put,p,heavy){
    const {breathe:b,coil,slash,leap,brace,hurt,kick,fall,shriek,look}=p;
    const limb=heavy?"boot":"shin",arm=heavy?"claw":"talon";
    const x=12+34*coil-58*leap+35*hurt,y=-380+6*b+66*coil+41*brace+203*fall;
    const a=-.118+.21*hurt+.22*coil-.36*leap+.034*b-.52*fall;
    const joint=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)];
    const [neck,top]=joint(-12,-302+9*b);
    const [elbow,high]=joint(79,-249+8*b);
    put(limb,x-53,y,.85,.245+.04*b+.09*leap,1,true);
    put(arm,...joint(-68,-245),.97,.04+.101*b+.43*leap+.44*brace,1,true);
    put(heavy?"cuirass":"shell",x,y,.96,a);
    put(limb,x+52,y,.955,-.329-.069*leap+.037*coil);
    put(heavy?"helm":"dome",neck-53,top+.1*b*52,.83,-.069+.037*b+.24*kick-.16*leap+.32*shriek+.045*look);
    put(arm,elbow,high,1.126,-.52-.6*coil+.073*b+1.28*slash+.59*brace-.29*hurt-.17*fall);
  }
  const core=global.MainGodCore;
  const units=new Map();
  let reduced=false,paused=false,frame=0,last=0,time=0;
  function pose(unit) {
    const {kind,start}=unit.action, t=time-start;
    const hit=time-unit.impact.start;
    const attack=kind==="attack" || kind==="cleave";
    const at=unit.contact;
    const tempo=unit.profile==="brood"?1.55:unit.id==="mutant-dog"?1.35:unit.id==="crawler"?.74:1;
    const clock=time*(tempo+unit.rage*.15)+unit.seed;
    const hurt=unit.impact.weight*wave(hit,-.009,.081,.139,.4);
    return {
      clock,look:unit.look,breathe:sin(clock*2.47),
      coil:attack?wave(t,0,at*.43,at*.55,at):0,
      leap:attack?wave(t,at*.57,at*.963,at+.038,at+(unit.action.chain?.306:.405)):0,
      slash:attack?wave(t,at*.64,at+.025,at+.086,at+.44):0,
      lash:kind==="attack"?wave(t,.038,at-.12,at,at+.32):0,
      shriek:kind==="stress"?wave(t,0,.29,.68,1.1):0,
      brace:kind==="guard"||kind==="parry"?wave(t,0,.15,.47,.843):0,
      hurt,kick:unit.impact.weight*wave(hit,-.006,.059,.13,.29),
      flash:wave(hit,0,.03,.076,.15),
      fall:span(time-unit.dead,.043,.476),t,at
    };
  }
  function floor(c,p,w,lock) {
    c.save();c.scale(1,.196);
    const r=w*.442;
    const shadow=c.createRadialGradient(0,0,0,0,0,r);
    shadow.addColorStop(0,"#010107f2");shadow.addColorStop(.5,"#00020bb8");shadow.addColorStop(1,"#00030900");
    c.fillStyle=shadow;c.fillRect(-r,-r,2*r,2*r);
    if (lock && !p.fall) {
      c.lineWidth=6;c.strokeStyle="#ffb05aad";
      for(let i=0;i<3;i++){
        const turn=i*PI*2/3+.099*sin(.84*p.clock);
        c.beginPath();c.arc(0,0,r,turn,turn+1.73);c.stroke();
      }
    }
    c.restore();
  }
  function marks(c,p,unit) {
    const {t,at,leap,shriek,brace}=p;
    if(leap>0 && t>at-.1) {
      c.save();c.translate(-427,unit.id==="mutant-dog"?-224:unit.id==="crawler"?-306:-407);c.rotate(-.45);c.scale(.69,1);
      const start=-1.83+span(t,at-.11,at+.035)*.32;
      const end=start+span(t,at-.103,at+.061)*3.47;
      c.globalCompositeOperation="lighter";c.globalAlpha=wave(t,at-.11,at-.038,at+.037,at+.245);
      for(let i=0;i<3;i++) {
        for(const [color,weight] of [["#da341994",20],["#ffc17f",5]]) {
          c.strokeStyle=color;c.lineWidth=weight;
          c.beginPath();c.arc(i*57,23*i,348,PI-end,PI-start);c.stroke();
        }
      }
      c.restore();
    }
    if(shriek>0 || brace>0) {
      c.save();c.translate(-130,-492);c.scale(.72,1);
      for(let i=0;i<3;i++){
        const f=(t*1.81+.33*i)%1;
        c.lineWidth=10-7*f;c.strokeStyle=shriek?"#ffd4b4":"#8ed7ff";
        c.globalAlpha=max(shriek,brace)*(1-f);
        c.beginPath();c.arc(0,0,185+f*445,1.52,4.57);c.stroke();
      }
      c.restore();
    }
  }
  function draw(unit) {
    const {artwork,image,canvas,mount,ctx:c,profile,id}=unit;
    if(!image || !mount.isConnected || !unit.w || !unit.h)return;
    const p=pose(unit), h=unit.h,w=unit.w;
    const size=min(w/artwork[1],h/artwork[2]);
    const insect=profile==="brood"||id==="mutant-dog",large=profile==="queen";
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    c.translate(canvas.width/2,canvas.height/2+h*.447);
    c.scale(size,size);
    floor(c,p,artwork[1]*.835,unit.selected);
    const advance=p.leap*unit.approach;
    const offset=advance*(large?.86:1);
    canvas.style.translate=offset>.05 ? `${-offset}px ${p.leap*unit.approachY}px` : "";
    c.translate(88*p.hurt-11*p.leap, -p.leap*(insect?185:16)+p.fall*175);
    if(p.flash>0) c.filter=`brightness(${1+3*p.flash}) saturate(.64)`;
    c.globalAlpha=1-p.fall;
    const put=brush(c,image);
    if (large) queen(put,p);
    else if(id==="infected-worker") worker(put,p);
    else if(id==="mutant-dog") hound(put,p);
    else if(id==="crawler") crawler(put,p);
    else if(id==="facehugger") bug(put,p);
    else if(id==="chestburster") larva(put,p);
    else warrior(put,p,id==="alien-praetorian");
    c.filter="none";c.globalAlpha=1;
    if(!reduced)marks(c,p,unit);
    mount.dataset.active="true";
    if(unit.cue && p.t>=unit.cue[1]){
      global.MainGodAudio?.play(unit.cue[0],{gain:unit.cinematic?.71:1});
      unit.cue=null;
    }
  }
  function render(now) {
    frame=0;
    if (document.hidden || !units.size)return;
    if(last && !paused && !reduced) time+=min((now-last)/1000,.12);
    last=now;
    for (const u of units.values()) if (u.visible)draw(u);
    if(!paused&&!reduced && Array.from(units.values()).some(u=>u.visible && u.dead>time-.6))request();
  }
  function request() {
    if(!frame && units.size && !document.hidden)frame=requestAnimationFrame(render);
  }
  function reset() {last=0;request();}
  function resize(unit){
    const {mount,canvas}=unit,box=mount.getBoundingClientRect();
    const w=box.width,h=box.height;
    if(!w||!h)return;
    const scale=min(2,max(1.1,devicePixelRatio),1420/w);
    unit.w=round(w*scale);unit.h=round(h*scale);
    const width=round(unit.w*1.6),height=round(unit.h*1.48);
    if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
    // On phones the stat strip below the heroes is another row of .combat-columns.
    const stage=mount.closest(".combat-columns")?.querySelector(".squad-stage")?.getBoundingClientRect();
    const target=unit.action.target;
    const lead=stage ? stage.x+stage.width*(target?.[0]??(global.innerWidth<=680?.356:.435)) : box.left;
    const reachFactor=unit.id==="infected-worker"?.64:unit.id==="mutant-dog"?.59:.403;
    unit.approach=max(0,box.left+w/2-lead-min(h,w)*reachFactor);
    unit.approachY=stage && target ? min(h*.13,max(-h*.22,stage.y+stage.height*target[1]-box.top-h*.94)) : 0;
    request();
  }
  function make(id,key,index) {
    const artwork=definitions[id],profile=artwork[0];
    const canvas=document.createElement("canvas");
    canvas.className="hive-puppet";
    const unit={id,key,profile,artwork,canvas,ctx:canvas.getContext("2d"),seed:index*1.89+.87,
      action:{kind:"idle",start:0},impact:{start:-1,weight:0},dead:Infinity,
      look:0,visible:true,rage:0,contact:.332};
    unit.bounds=new ResizeObserver(()=>resize(unit));
    unit.visibility=new IntersectionObserver(([entry])=>{
      if (entry.target!==unit.mount)return;
      unit.visible=entry.isIntersecting;if(unit.visible)request();
    });
    atlas(profile).then(img=>{unit.image=img;request();}).catch(()=>{
      if(unit.mount)unit.mount.dataset.unavailable="true";
    });
    return unit;
  }
  function scene(app) {
    const keep=new Set();
    const root=app.querySelector(".combat-columns,.corridor-queen");
    if (root)root.querySelectorAll?.(".enemy-unit [data-hive]").forEach((el,i)=>hook(el,i));
    if(root?.classList.contains("corridor-queen"))hook(root,0,true);
    function hook(mount,index,cinematic=false) {
      const id=cinematic?"alien-queen":mount.dataset.hive;
      const key=cinematic?"prologue":mount.parentElement.dataset.enemyId+"/"+id;
      const unit=units.get(key)||make(id,key,index);
      const fresh=!units.has(key);
      units.set(key,unit);keep.add(key);
      unit.bounds.disconnect();unit.visibility.disconnect();
      unit.mount=mount;unit.cinematic=cinematic;unit.visible=true;
      unit.selected=!cinematic&&mount.parentElement.classList.contains("selected");
      unit.rage=cinematic?.38:1-Number(mount.dataset.hp);
      if(fresh&&cinematic&&!reduced){unit.action={kind:"stress",start:time+.52};unit.cue=["queen.roar",.19];}
      if(fresh&&!cinematic&&unit.rage===1)unit.dead=time-1;
      mount.dataset.renderer="illustration";
      mount.dataset.move=unit.lastMove||unit.action.kind;
      mount.append(unit.canvas);unit.bounds.observe(mount);unit.visibility.observe(mount);
      resize(unit);
      if(unit.image)draw(unit);
    }
    for(const [key,u] of units)if (!keep.has(key)){
      u.bounds.disconnect();u.visibility.disconnect();u.canvas.remove();units.delete(key);
    }
    if (!units.size) {cancelAnimationFrame(frame);frame=0;last=0;}
    else request();
  }
  function react(prev,next,meta) {
    if(meta.action==="formation-trial") {
      for(const unit of units.values()){
        unit.action={kind:"idle",start:time};unit.impact={start:-1,weight:0};
        unit.dead=Infinity;unit.lastMove="idle";unit.cue=null;
      }
      return;
    }
    if(reduced||prev.screen!=="combat"||!units.size)return;
    const events=core.getActionEvents(next);
    let nextSwing=0;
    for (const boss of prev.activeEnemies) {
      const u=units.get(boss.uid+"/"+boss.enemyId);
      if(!u||boss.hp<=0)continue;
      const hits=events.filter(h=>h.enemyUid===boss.uid);
      const loss=hits.reduce((n,h)=>n+h.loss,0),slain=loss>=boss.hp;
      const counter=hits.some(h=>h.source==="反擊");
      const acting=meta.action==="end-turn"&&!boss.stun&&(!slain||counter);
      if(acting) {
        const {kind}=core.getEnemyIntent(boss);
        const queen=u.profile==="queen";
        u.contact=queen ? (kind==="attack"?.408:.332) : (u.profile==="guard"||u.id==="crawler")?.285:.203;
        u.action={kind,start:time};
        if(kind==="attack" || kind==="cleave"){
          const victim=events.find(h=>h.attackerUid===boss.uid)?.characterId;
          if(kind==="attack" && !queen && victim)u.action.target=global.BattleCast?.anchor(victim);
          // Stagger overlapping lunges. Each victim reacts to the time of
          // the actual attacker, even when the front rank is struck twice.
          u.action.chain=prev.activeEnemies.length>1;
          u.action.start+=nextSwing;
          const ms=round((nextSwing+u.contact)*1000);
          (meta.contacts??=new Map()).set(boss.uid,ms);
          meta.contact=max(meta.contact||0,ms);
          nextSwing+=.24;
        }
        if(queen)u.cue=({attack:["queen.slash",.105],cleave:["queen.slash",.038],stress:["queen.roar",.19]})[kind];
      }
      const delay=(counter ? meta.contacts?.get(boss.uid)||285 : meta.strike||0)/1000;
      if(loss)u.impact={start:time+delay,weight:min(1.14,.5+loss/35)};
      else if(!acting&&hits.some(h=>h.absorbed))u.action={kind:"parry",start:time};
      if(slain)u.dead=time+delay;
      if(acting || loss || hits.length)u.lastMove=slain?"fall":loss?"hit":u.action.kind;
      u.mount.dataset.move=u.lastMove||u.action.kind;
    }
    request();
  }
  function setReduced(value) {
    reduced=value;
    if(reduced)for (const unit of units.values()) {
      unit.action={kind:"idle",start:time};unit.impact={start:-1,weight:0};unit.cue=null;
      if(isFinite(unit.dead))unit.dead=time-1;
    }
    reset();
  }
  document.addEventListener("visibilitychange",reset);
  global.HiveArt={has:id=>Object.hasOwn(definitions,id),scene,react,setReduced,suspend(value){paused=value;reset();}};
})(window);
