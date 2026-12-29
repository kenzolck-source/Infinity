(function(global) {
  "use strict";
  // Observe the committed combat events. Never use combat RNG for presentation.
  const core=global.MainGodCore,renderer=global.CastRenderer;
  const {proportions,solve,wave,span,add,mul,sub}=global.CastMotion;
  const {sin,cos,min,max,round,PI}=Math;
  const pending=new Map(),materials=new Map();
  const kits={
    zero:"rifle","chu-xuan":"twin","clone-chu-xuan":"twin","zheng-zha":"fist",
    "zhan-lan":"mage","zhang-jie":"gun","li-xiaoyi":"blade","mou-gang":"shield",
    "tanjiro-kamado":"blade","naruto-uzumaki":"fist","frieren-mage":"staff"
  };
  // Some roles are story titles. Set the combat prop explicitly where a
  // translated job name alone is ambiguous.
  const specialties={
    bow:"clint-barton zhang-heng ming-yanwei ganyu yoimiya kujou-sara lancelot-fairy",
    gun:"stacker-pentecost max-rockatansky leon-kennedy sherry-birkin ada-wong falco-edgerunners taro-sakamoto shin-asakura",
    twin:"natasha-romanoff yukio-okumura rebecca-edgerunners",
    heavy:"ba-wang mina-ashiro helena-harper maine-edgerunners",
    rifle:"riza-hawkeye wang-xia chris-redfield bsaa-agent imperator-furiosa",
    blade:"giyu-tomioka ichigo-kurosaki levi-ackerman nero-dmc5 gintoki-sakata shinpachi-shimura toshirou-hijikata sougo-okita kotaro-katsura diana-prince-wonder-woman tarnished-elden-lord yuta-okkotsu nanami-kento beidou raiden-ei kamisato-ayaka william-adams-nioh hattori-hanzo-nioh okatsu-nioh tachibana-ginchiyo aki-hayakawa riyoh-gachiakuta sung-jinwoo igris-shadow yuzuriha-kunoichi psyger-zero benimaru-kijin shion-ogre rin-okumura erza-scarlet percival-hope tristan-holy-demon bmw-tiger-vanguard",
    spear:"zhongli-morax xiao-genshin xiangling maki-zenin enjin-gachiakuta noelle-valkyrie arthur-pencilgon shalltear-valkyrie bmw-erlang-shen bmw-yellow-wind-sage bmw-red-boy",
    pole:"v-dmc5 kagura-yato bmw-destined-one bmw-true-great-sage",
    hammer:"thor-odinson nobara-kugisaki higuruma-hiromi arataki-itto",
    axe:"nepheli-loux kikoru-shinomiya yasuke-nioh stark-warrior albedo-guardian bmw-zhu-bajie",
    staff:"arot amon van-hohenheim ranni-dark-moon fuku-nioh fern-apprentice ainz-ooal-gown bmw-bodhisattva-lingji",
    mage:"elena sarah ningguang yuno-spirit-dive sangonomiya-kokomi lucy-heartfilia kiwi-edgerunners melina-kindling-maiden lucy-kushinada momo-ayase bmw-kangjin-star",
    fist:"song-tian shiva-gangtian izumi-curtis edward-elric david-martinez denji-chainsaw natsu-dragneel hayato-suo"
  };
  for(const [kit,ids] of Object.entries(specialties))for(const id of ids.split(" "))kits[id]=kit;
  const palette={hammer:"#6ccfff",axe:"#ff9953",pole:"#ffc276",rifle:"#ffbb61",gun:"#ffd393",twin:"#86cdff",heavy:"#ff995c",blade:"#fb7746",
    fist:"#ff813e",staff:"#adceff",mage:"#5cf3e9",shield:"#8ed7ff",bow:"#98f7cf",spear:"#ffd180"};
  function weapon(id) {
    if(kits[id])return kits[id];
    const role=core.charactersById[id]?.role||"";
    if (/弓|箭|射手/.test(role))return "bow";
    if (/雙槍/.test(role))return "twin";
    if (/遠程|狙擊|步槍|火力|槍手/.test(role))return "rifle";
    if (/長槍|槍兵|棍/.test(role))return "spear";
    if (/盾|守護|護衛/.test(role))return "shield";
    if (/刀|劍|斬|刺客/.test(role))return "blade";
    if (/法|術|治療|支援|精神|咒|魔導|醫師|念力|召喚/.test(role))return "mage";
    return "fist";
  }
  global.BattleWardrobe=(id,data)=>pending.get(id)?.(data);
  function costume(id) {
    if(!core.charactersById[id] || !/^[a-z0-9-]+$/.test(id))return Promise.reject(new Error("Unknown actor"));
    if(materials.has(id))return materials.get(id);
    const script=document.createElement("script");
    const p=new Promise((resolve,reject)=>{
      let seen=false;
      pending.set(id,data=>{seen=true;resolve(data);});
      script.onload=()=>{if(!seen)reject(new Error("Costume mismatch: "+id));};
      script.onerror=()=>reject(new Error("Costume unavailable: "+id));
      script.src="./src/assets/fighters/"+id+".js";
      document.head.append(script);
    }).then(renderer.unpack).finally(()=>{
      pending.delete(id);script.remove();
      if (materials.size>12) for(const key of materials.keys()){
        if(!pending.has(key)&&key!==id)materials.delete(key);
        if(materials.size<=12)break;
      }
    }).catch(error=>{materials.delete(id);throw error;});
    materials.set(id,p);
    return p;
  }
  function player(id,i) {
    const kit=weapon(id);
    return {id,kit,phase:1.17+i*1.73,focus:0,color:palette[kit],material:null};
  }
  function performer(state,uid) {
    const alive=core.getAliveActiveParty(state),instance=state.hand.find(x=>x.uid===uid);
    if (!instance)return null;
    const card=core.effectiveCard(instance);
    const owner=alive.find(p=>p.id===instance.ownerId);
    if(owner)return owner.id;
    const preference=card.type==="guard" ? ["shield","heavy","fist"] :
      card.type==="attack" ? (/射|槍|彈|擊/.test(card.name)?["rifle","gun","twin","bow"]:["blade","fist","spear"]) :
      ["mage","staff","twin"];
    return (alive.find(m=>preference.includes(weapon(m.id))) || alive[0])?.id;
  }
  function moveFor(actor,card) {
    if(card?.type==="guard")return "guard";
    if(card && card.id!=="strategist-calculation" && card.type!=="attack" && !card.damage && !card.damageAll)
      return /治療|恢復/.test(card.text)?"mend":"charge";
    if(["twin","gun","rifle","bow","heavy"].includes(actor.kit))return "shoot";
    return ["staff","mage"].includes(actor.kit)?"cast":"strike";
  }

  // Sort the floor, never the order of the deck or the list of legal targets.
  const formations=[
    [],
    [[.55,.813,1.11]],
    [[.18,.667,.94],[.73,.857,1.04]],
    [[.115,.663,.89],[.745,.755,1.04],[.328,.922,1]],
    [[.222,.566,.938],[.762,.647,.979],[.018,.807,.998],[.515,.902,1.047]],
    [[.065,.581,.893],[.497,.608,.923],[.825,.799,1],[.005,.865,.995],[.397,.949,1.06]],
    [[.10,.567,.875],[.468,.574,.897],[.838,.598,.904],[.012,.853,.976],[.365,.932,1.035],[.751,.884,.994]]
  ];
  function baseX(sx){return global.innerWidth<=680?.075+.398*sx:.224+.309*sx;}
  function anchor(id){
    const list=stage?.actors;
    const actor=list?.find(a=>a.id===id);
    if(!actor)return;
    return stage.foot(actor.slot);
  }
  function readout(id){
    const actor=stage?.actors.find(a=>a.id===id);
    if(actor?.material)return stage.readout(actor.slot);
  }
  const close=kit=>["blade","shield","fist","spear","pole","hammer","axe"].includes(kit);
  function positions(actors) {
    const n=actors.length, rank=actors.slice().sort((a,b)=>Number(close(a.kit))-Number(close(b.kit)));
    const byRange=[[],[0],[0,1],[0,2,1],[2,0,1,3],[0,3,1,4,2],[0,3,1,4,2,5]];
    rank.forEach((actor,i)=>{actor.slot=byRange[n][i];});
  }
  function point(item,position) {
    return [item.x+position[0]*item.h,item.y-item.h*(position[1]-position[2]*.17)];
  }
  function glow(ctx,x,y,r,color,opacity) {
    if(opacity<.005)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,"transparent");
    ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
  }
  function ground(ctx,item,now){
    const {x,y,h,actor,pose}=item;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(h,h*.235);
    glow(ctx,-.02,0,.349,"#010209",.85);
    for(const heel of pose.feet)glow(ctx,heel[0]+.025,heel[2]*.72,.128,"#010208",.99);
    const alpha=max(actor.focus,pose.step,pose.block,pose.cast);
    if(alpha>.02) {
      glow(ctx,0,0,.33,actor.color,alpha*.5);
      ctx.lineWidth=.009;ctx.strokeStyle=actor.color;
      ctx.globalAlpha=alpha;
      for(let i=0;i<3;i++){
        const a=i*2*PI/3+now*1.6;
        ctx.beginPath();ctx.arc(0,0,.266,a,a+1.8);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function paint(ctx,item,time) {
    const {x,y,h,actor,pose}=item;
    const {t,block,cast,hurt,age}=pose;
    const {action,color}=actor;
    const target=actor.target || [x+h*2.4,y-.6*h];
    ctx.save();ctx.globalCompositeOperation="lighter";
    if(actor.focus>.01){
      const cy=y-h*.999;
      ctx.fillStyle="#ffdc8e";ctx.globalAlpha=actor.focus;
      ctx.beginPath();ctx.moveTo(x-6,cy-6);ctx.lineTo(x+6,cy-6);ctx.lineTo(x,cy);ctx.fill();ctx.globalAlpha=1;
    }
    const flash=(a,b,k,c,w=4)=>{
      ctx.strokeStyle=c;ctx.globalAlpha=k;ctx.lineWidth=w;
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.globalAlpha=1;
    };
    const ray=(a,b,t,c)=>{
      const k=wave(t,0,.026,.055,.22);
      if(k<=0)return;
      const v=span(t,0,.036),end=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v];
      flash(a,end,k*.3,c,8);flash(a,end,k,"#ffdda0",1.9);
      glow(ctx,...a,h*.22,c,k*.82);glow(ctx,...end,h*.19,c,k*.6);
      for(let j=0;j<10;j++){
        const angle=j*2.4,L=h*(.1+.12*(j%2))*k;
        flash(a,[a[0]+cos(angle)*L,a[1]+sin(angle)*L*.53],k,c,1+j%2);
      }
    };
    const tactician=action?.card==="strategist-calculation";
    for (const w of pose.weapons) {
      if (w.type==="bow") {
        const top=point(item,add(add(w.base,mul(w.basis[0],.331)),mul(w.basis[1],.139)));
        const bottom=point(item,add(add(w.base,mul(w.basis[0],-.331)),mul(w.basis[1],.139)));
        const draw=pose.aim*(1-span(t,.206,.234));
        const rest=add(w.base,mul(w.basis[1],.144));
        const pull=point(item,add(rest,mul(sub(pose.grips[0],rest),draw)));
        flash(top,pull,.91,"#bceaf8",1);flash(pull,bottom,.91,"#bceaf8",1);
        if(reduced)continue;
        const arrow=wave(t,.01,.113,.20,.248);
        if(arrow>0) flash(pull,[pull[0]+h*.498,pull[1]],arrow,"#f2b46c",2);
        ray(point(item,w.base),target,w.shot,color);continue;
      }
      if (w.shot<0 || w.shot>.24)continue;
      const end=add(add(w.base,mul(w.basis[0],w.type==="gun"?.119:.50)),mul(w.basis[1],.04));
      ray(point(item,end),tactician?[x+h*.57,y-h*.55]:target,w.shot,color);
    }
    if(reduced){ctx.restore();return;}
    if(tactician && t>=0 && t<.81) {
      const k=wave(t,.1,.3,.54,.78);
      ctx.strokeStyle=color;
      ctx.save();ctx.translate(x+h*.57,y-h*.55);ctx.scale(.5,1);ctx.rotate(t*2);
      for(const r of [.23,.31]){
        ctx.beginPath();
        ctx.globalAlpha=k*.9;ctx.lineWidth=2;
        for(let n=0;n<9;n++)ctx.lineTo(h*r*cos(PI*n/4),h*r*sin(PI*n/4));
        ctx.stroke();
      }
      ctx.restore();
    }
    if(action?.kind==="strike" && t>0 && t<.65) {
      const k=wave(t,.079,.21,.286,.48);
      const hand=point(item,pose.grips[0]);
      if(actor.id==="naruto-uzumaki"){
        const center=[hand[0]+h*.067,hand[1]];
        glow(ctx,...center,h*.38,"#3699ff",k);
        glow(ctx,...center,h*.17,"#b4faff",k);
        for(let j=0;j<6;j++) {
          ctx.save();ctx.translate(...center);ctx.rotate(time*10+j*PI/3);ctx.scale(1,.39);ctx.strokeStyle="#9ceeff";ctx.globalAlpha=k;
          ctx.lineWidth=h*.011;ctx.beginPath();ctx.arc(0,0,h*(.11+j*.02),j,j+3.8);ctx.stroke();ctx.restore();
        }
      } else if(["fist","shield","hammer"].includes(actor.kit)) {
        const center=[hand[0]+h*(actor.kit==="hammer"?.29:.054),hand[1]];
        ctx.save();ctx.translate(...center);ctx.scale(.514,1);
        ctx.strokeStyle=color;ctx.globalAlpha=k;ctx.lineWidth=h*.018;
        ctx.beginPath();ctx.arc(0,0,h*(.058+.34*span(t,.15,.369)),0,2*PI);ctx.stroke();
        glow(ctx,0,0,h*.35,color,.68*k);
        ctx.restore();
        for(let i=0;i<4;i++){
          const yy=hand[1]+(i-1.5)*h*.048;
          flash([hand[0]-h*(.21+i*.034),yy-4],[center[0]+h*.069,yy],k*.75,color,2);
        }
      } else if(actor.kit==="spear"||actor.kit==="pole"){
        const line=point(item,add(pose.weapons[0].base,mul(pose.weapons[0].basis[0],.668)));
        flash([x,y-h*.546],line,k*.4,"#ff9941",12);
        flash(hand,line,k,"#ffedaa",3);
        glow(ctx,...line,h*.226,color,.89*k);
      } else {
        ctx.save();ctx.translate(x+h*.24,y-h*.6);ctx.rotate(-.97+t*4);ctx.scale(1,.69);
        const start=-1.94+span(t,.135,.391)*2.47,end=-1.939+span(t,.083,.263)*2.54;
        for(const [r,c,thickness] of [[.537,"#ff6832",.105],[.55,"#ffd99a",.026],[.466,"#57cdff",.047],[.43,"#a3e9ff",.008]]){
          ctx.globalAlpha=k;ctx.strokeStyle=c;ctx.lineWidth=h*thickness;ctx.beginPath();ctx.arc(0,0,h*r,start,max(start,end));ctx.stroke();
        }
        ctx.restore();
      }
    }
    if(cast>.004) {
      const wand=pose.weapons.find(w=>w.type==="staff");
      const a=point(item,wand ? add(wand.base,mul(wand.basis[0],.52)) : pose.grips[1]);
      const tint=action?.kind==="mend"?"#60ffc2":color;
      glow(ctx,...a,h*.24,tint,cast);
      ctx.strokeStyle=tint;ctx.globalAlpha=cast;
      for(let i=0;i<3;i++){
        ctx.save();ctx.translate(...a);ctx.rotate(i*1.08+t*3);ctx.scale(1,.61);
        ctx.lineWidth=1.34;ctx.beginPath();ctx.arc(0,0,h*(.1+i*.047)*cast,0,PI*2);ctx.stroke();ctx.restore();
      }
      if(action?.kind==="cast")ray(a,target,t-.218,tint);
    }
    if(block>.01){
      ctx.save();ctx.translate(x+h*.204,y-h*.508);ctx.scale(.42,1);ctx.lineWidth=3;ctx.strokeStyle="#96ddff";
      ctx.globalAlpha=block;ctx.beginPath();ctx.arc(0,0,h*.343*block,0,PI*2);ctx.stroke();
      glow(ctx,0,0,h*.338,"#65c9ff",block*.59);ctx.restore();
    }
    if(age>=0 && age<.42) {
      const k=actor.impact?.weight===0?wave(age,0,.06,.128,.392):hurt;
      const c=hurt?"#ff6b32":"#84ebff";
      const start=[x+h*.101,y-h*.559];
      glow(ctx,...start,h*.26,c,k);
      for(let i=0;i<11;i++) {
        const a=i*2.399,L=(age*.73+.025)*(i%3+1)*h;
        const particle=r=>[start[0]+cos(a)*r,start[1]+sin(a)*r+.48*age*age*h];
        flash(particle(.58*L),particle(.8*L),min(1,k),c,i%3+1);
      }
    }
    ctx.restore();
  }
  // A visual preference shared by the stage, gallery and companion, independent of save slots.
  const ratioKey="main-god-head-ratio";
  let headRatio="2.5";
  try {
    const saved=global.localStorage.getItem(ratioKey);
    if(Object.hasOwn(proportions,saved))headRatio=saved;
  } catch {}
  let reduced=false,paused=false,stage=null,viewer=null;
  function setRatio(value) {
    if(typeof value!=="string" || !Object.hasOwn(proportions,value) || value===headRatio)return;
    headRatio=value;
    try {global.localStorage.setItem(ratioKey,value);} catch {}
    stage?.refreshRatio();
    viewer?.refreshRatio();
  }
  function create(party,mini=false,large=false) {
    let held=false;
    const actors=party.map((m,i)=>player(m.id,i));
    positions(actors);
    const display=document.createElement("canvas");
    display.className="cast-surface";
    display.setAttribute("aria-hidden","true");
    const ctx=display.getContext("2d"),ink=renderer.inkSurface();
    let grid=document.createElement("canvas"), rig;
    let mount,visible=true,disposed=false,frame=0,clock=1,last=0,scale=1;
    let enemyPositions=new Map(),unit=0,rearLift=0;
    const resize=new ResizeObserver(fit);
    const onScreen=new IntersectionObserver(([e])=>{
      visible=e.isIntersecting;last=0;if (visible)schedule();
    });
    function schedule(){
      if(!frame && !disposed && !document.hidden && mount && visible)frame=requestAnimationFrame(draw);
    }
    function foot(slot){
      const [sx,sy]=formations[actors.length][slot];
      return [baseX(sx),sy-(slot<actors.length-3?rearLift:0)];
    }
    function readout(slot){
      if(mini || !unit || !display.height)return;
      const [x,y]=foot(slot);
      const height=unit*formations[actors.length][slot][2]/display.height;
      return [x,y-height*(headRatio==="2.5"?1.025:1.055),height];
    }
    // A phone has no spare portrait column. Pin each prediction above its
    // fighter, then put it back on the portrait on a wider screen.
    function positionForecast(badge){
      const actor=actors.find(a=>a.id===badge.dataset.ally);
      if(!actor?.el || mini)return;
      const spot=global.innerWidth<=680 && actor.material && readout(actor.slot);
      const host=spot ? mount : actor.el;
      if(badge.parentElement!==host)host.append(badge);
      if(spot){
        badge.style.setProperty("--mark-x",spot[0]*100+"%");
        badge.style.setProperty("--mark-y",spot[1]*100+"%");
      }
    }
    function fit(){
      if(!mount)return;
      const dpr=min(2,max(1,devicePixelRatio),2240/max(mount.clientWidth,1));
      const w=round(mount.clientWidth*dpr),h=round(mount.clientHeight*dpr);
      if(!w||!h)return;
      const phone=global.innerWidth<=680;
      const n=actors.length;
      unit=mini?min(h*(large?.71:.845),w*(large?.66:.912)):min(h*(n>=5?.388:n===4?.407:.473),w*(phone?(n>=5?.191:.229):n>=5?.128:.148));
      // Keep front-row hair and raised weapons clear of the back row's boots.
      // On tall, narrow screens the width limit already leaves that space.
      rearLift=n>=5?max(0,.97*unit/h-.286):0;
      scale=max(1,round(unit/(rig?.software?132:mini?360:166)));
      if(display.width!==w || display.height!==h || grid.width!==round(w/scale)){
        display.width=w;display.height=h;grid.width=round(w/scale);grid.height=round(h/scale);
      }
      const bounds=mount.getBoundingClientRect();
      enemyPositions=new Map(Array.from(mount.parentElement.querySelectorAll(".enemy-unit"),e=>{
        const b=e.getBoundingClientRect();
        return [e.dataset.enemyId,[(b.left+b.width*.46-bounds.left)*dpr,(b.top+b.height*.41-bounds.top)*dpr]];
      }));
      if(!mini)mount.parentElement.querySelectorAll(".forecast-badge[data-ally]").forEach(positionForecast);
      schedule();
    }
    function hook(el,members) {
      resize.disconnect();onScreen.disconnect();mount=el;
      mount.dataset.headRatio=headRatio;
      mount.append(display);resize.observe(mount);onScreen.observe(mount);
      actors.forEach((actor,i)=>{
        actor.down=members[i].hp<=0;
        actor.el=mount.parentElement.querySelector(`.combat-character[data-unit="${actor.id}"]`);
        actor.el?.classList.toggle("called",Boolean(actor.highlight));
      });
      fit();
    }
    function draw(now) {
      frame=0;
      if(held||!mount?.isConnected||document.hidden||!visible||disposed||!unit)return;
      if(rig?.software && last && now-last<32 && !paused&&!reduced){schedule();return;}
      const dt=paused||reduced||!last?0:min(.089,(now-last)/1000);
      clock+=dt;last=now;
      const w=display.width,h=display.height;
      const items=[];
      ctx.clearRect(0,0,w,h);
      for(const a of actors) {
        if(!a.material)continue;
        const [base,sy]=foot(a.slot);
        a.focus=reduced?0:a.focus+((a.highlight?1:0)-a.focus)*(1-Math.exp(-dt*13));
        while(a.impacts?.length && a.impacts[0].start<=clock)a.impact=a.impacts.shift();
        const pose=solve(a,clock,proportions[headRatio]), t=pose.t;
        const height=unit*(mini?1:formations[actors.length][a.slot][2]);
        let x=mini?w*(large?.399:.438):w*base, y=mini?h*(large?.849:.936):h*sy;
        const target=enemyPositions.get(a.action?.target) || (mini?[w*.925,h*.476]:[w*.73,h*.44]);
        a.target=target;
        const active=wave(t,.024,.224,.33,.705);
        if(mini){
          x+=height*(active*.099-.058*pose.hurt-.03*pose.coil);
          y-=height*.04*wave(t,.073,.198,.236,.356);
        }else {
          const step=a.action?.kind==="strike" ? max(height*.27,target[0]-x-height*(a.kit==="spear"||a.kit==="pole"?1.18:a.kit==="blade"||a.kit==="axe"||a.kit==="hammer"?1.02:.74)) : height*.152;
          x+=active*step+height*(.073*a.focus-.095*pose.hurt-.052*pose.coil);
          const shift=a.action?.kind==="strike" ? h*.806-y : 0;
          y+=active*shift-height*(.077*wave(t,.078,.159,.173,.237)+.045*wave(t,.391,.5,.53,.69));
        }
        const flash=pose.weapons.some(v=>v.shot>0&&v.shot<.09);
        const shade=[a.focus,flash?1:0,pose.flash*Number(a.impact?.weight>0),pose.fall];
        const item={actor:a,pose,x,y,z:.44-a.slot*.144-.52*active,h:height,shade};
        items.push(item);ground(ctx,item,clock);
      }
      if(items.length && rig){
        const fx=grid.width/w,fy=grid.height/h;
        renderer.render(rig,items.map(v=>({...v,x:v.x*fx,y:v.y*fy,h:v.h*fy})));
        ink(ctx,grid);
        for(const item of items)if(!reduced||item.actor.kit==="bow")paint(ctx,item,clock);
        mount.dataset.ready=items.length;
        mount.dataset.renderer=rig.software?"cpu":"webgl";
      }
      if(!paused && !reduced)schedule();
    }
    function focus(id){
      for(const a of actors){
        a.highlight=a.id===id;
        a.el?.classList.toggle("called",a.highlight);
      }
      if(mount)mount.dataset.acting=id||"";
      schedule();
    }
    function reset(){
      last=0;
      if(reduced)for(const a of actors){a.action=null;a.impact=null;a.impacts=null;a.focus=0;}
      schedule();
    }
    function fallback(){
      rig?.dispose();rig=null;
      grid=document.createElement("canvas");
      if(global.CastRaster) {rig=global.CastRaster.create(grid);fit();}
    }
    try{
      rig=renderer.create(grid);
      grid.addEventListener("webglcontextlost",e=>{e.preventDefault();if(!disposed)fallback();});
    }catch{fallback();}
    function destroy(){
      disposed=true;cancelAnimationFrame(frame);resize.disconnect();onScreen.disconnect();
      document.removeEventListener("visibilitychange",reset);
      rig?.dispose();rig=null;mount=null;display.remove();
    }
    document.addEventListener("visibilitychange",reset);
    function load(actor) {
      costume(actor.id).then(value=>{
        if(disposed||!actors.includes(actor))return;
        actor.material=value;schedule();
      }).catch(err=>console.warn("Keeping character portrait.",err.message));
    }
    actors.forEach(load);
    function select(id) {
      if(!mini || !core.charactersById[id] || actors[0].id===id)return;
      const previous=actors[0].material;
      if(previous){rig?.release?.(previous);rig?.release?.(previous.face);}
      actors[0]=player(id,0);
      actors[0].slot=0;
      if(mount){delete mount.dataset.ready;mount.dataset.actor=id;}
      ctx.clearRect(0,0,display.width,display.height);
      load(actors[0]);schedule();
    }
    function pose(kind) {
      const a=actors[0];
      if(!mini || !a)return;
      const move=kind==="attack"?moveFor(a):kind;
      const sample=reduced ? move==="hit"?.082:move==="idle"?0:.254 : 0;
      a.action={kind:move,start:clock-sample};
      a.impact=move==="hit"?{start:clock-sample,weight:1}:null;
      if(mount)mount.dataset.pose=move;
      schedule();
    }
    return {actors,focus,reset,destroy,hook,foot,readout,positionForecast,now:()=>clock,select,pose,
      hold(value){held=value;reset();},
      refreshRatio(){mount.dataset.headRatio=headRatio;schedule();}};
  }
  function scene(app,state) {
    const mount=app.querySelector(".squad-stage,.cast-preview");
    const mini=mount?.classList.contains("cast-preview");
    const party=mini?[{id:mount.dataset.actor,hp:1}]:mount?core.getActiveParty(state):[];
    const key=mini?"companion":mount ? state.activeEncounterId+"/"+party.map(m=>m.id).join(",") : "";
    if(!key || stage?.key!==key){
      stage?.destroy();stage=null;
    }
    if(!key)return;
    if(!stage)stage={...create(party,mini),key};
    if(mini)stage.select(party[0].id);
    stage.hook(mount,party);
    if(mini){
      const button=mount.closest("button");
      button.addEventListener("pointerenter",()=>stage?.pose("guard"));
      for(const tile of app.querySelectorAll("[data-try-cast]")) {
        function show() {
          const id=tile.dataset.tryCast;
          stage?.select(id);button.dataset.characterId=id;
          const label=button.querySelector(".companion-name");
          label.textContent=state.party.find(m=>m.id===id)?.name||core.charactersById[id]?.name;
        }
        tile.addEventListener("pointerenter",show);
        tile.addEventListener("focusin",show);
      }
    }
  }
  function react(prev,next,meta) {
    if(!stage || reduced || prev.screen!=="combat")return;
    const {actors}=stage;
    if(meta.action==="formation-trial")for(const a of actors){a.action=null;a.impact=null;a.impacts=null;a.focus=0;}
    const at=stage.now(),hits=core.getActionEvents(next);
    meta.liveParty=actors.every(a=>a.material);
    stage.focus("");
    if(meta.action==="play-card" && !next.hand.some(c=>c.uid===meta.cardUid)){
      const instance=prev.hand.find(c=>c.uid===meta.cardUid);
      const actor=actors.find(a=>a.id===performer(prev,meta.cardUid));
      if(actor?.material && instance) {
        const card=core.effectiveCard(instance),kind=moveFor(actor,card);
        const target=hits.find(h=>h.enemyUid)?.enemyUid||prev.selectedTargetId;
        actor.action={kind,target,start:at,card:card.id};
        meta.strike=kind==="strike"?235:kind==="shoot"?249:225;
      }
    }
    if(meta.action==="resonate"){
      for(const a of actors)if (!a.down)a.action={kind:meta.id==="aegis"?"guard":"charge",start:at};
    }
    if(meta.action==="end-turn") {
      for(const a of actors) {
        const received=hits.filter(h=>h.characterId===a.id);
        if(!received.length)continue;
        a.impacts=received.map(hit=>({
          start:at+(meta.contacts?.get(hit.attackerUid) || meta.contact || 203)/1000,
          weight:hit.loss?min(1,.58+hit.loss/35):0
        })).sort((x,y)=>x.start-y.start);
        a.impact=a.impacts.shift();
        if(!a.impact.weight)a.action={kind:"deflect",start:Math.max(at,a.impact.start-.22)};
      }
    }
  }
  function preview(state,key) {
    stage?.focus(key ? performer(state,key.split("/")[0]) : null);
  }
  function setReduced(value) {reduced=value;stage?.reset();viewer?.reset();}
  function suspend(value) {paused=value;stage?.reset();viewer?.reset();}
  function showActor(el,id) {
    stage?.hold(true);
    const party=[{id,hp:1}];
    viewer=create(party,true,true);viewer.hook(el,party);
    return {
      select:viewer.select,pose:viewer.pose,
      close(){viewer?.destroy();viewer=null;stage?.hold(false);}
    };
  }
  function celebrate(){if(stage?.key==="companion"&&!reduced)stage.pose("charge");}
  global.BattleCast={scene,react,preview,anchor,readout,positionForecast:badge=>stage?.positionForecast(badge),
    setReduced,suspend,showActor,celebrate,getRatio:()=>headRatio,setRatio};
})(window);
