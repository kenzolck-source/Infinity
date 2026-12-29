// Battle readouts. No timers here decide damage, card costs or the next turn.
(function (global) {
  "use strict";
  const {min,max,ceil,cos,sin,PI}=Math;
  const core=global.MainGodCore;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const reduced=()=>document.documentElement.dataset.motion==="reduced";
  const point=(r,a)=>[60+r*sin(a),60-r*cos(a)].map(v=>v.toFixed(2)).join(" ");
  const owned=new Set();
  let serial=0;

  // Separate facets let a card light up the exact segments it will spend.
  function dial(energy,limit) {
    const n=clamp(ceil(max(energy,limit)),1,24);
    const arc=PI*2/n,trim=min(.047,arc*.104);
    const index=Array.from({length:n},(_,i)=>i);
    const cellClass=i=>"power-cell"+(i<energy?" powered":"")+(i>=limit?" overflow":"");
    const cells=index.map(i=>{
      const a=i*arc+trim,b=(i+1)*arc-trim,c=(a+b)*.5;
      const path=`M${point(51,a)} A51 51 0 ${b-a>PI?1:0} 1 ${point(51,b)}
        L${point(45.8,b-trim)} A45.8 45.8 0 ${b-a-trim*2>PI?1:0} 0 ${point(45.8,a+trim)}Z`;
      return `<g class="${cellClass(i)}" data-cell="${i}">
        <path d="${path}" fill="currentColor"/>
        <path class="cell-edge" d="M${point(50.6,a)} A50.6 50.6 0 ${b-a>PI?1:0} 1 ${point(50.6,b)}" fill="none" stroke-width="1.4"/>
        <path class="cell-gem" d="M${point(56,c)}L${point(53,c+.039)} ${point(50,c)} ${point(53,c-.039)}Z"/>
      </g>`;
    }).join("");
    const ticks=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 60 60)" d="M52 6 L57 6 60 1 63 6 68 6 M60 9 L63 13 60 16 57 13Z"/>`).join("");
    return `<svg class="energy-dial" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g class="dial-lines" fill="none" stroke-width=".7">
        <circle cx="60" cy="60" r="54" stroke-dasharray="34.5 7.91" stroke-dashoffset="17.25"/>
        <circle cx="60" cy="60" r="57" stroke-dasharray=".8 3.675"/>
        <circle cx="60" cy="60" r="43.5"/>
        <path d="M60 17L103 60 60 103 17 60Z M60 17L97 81 23 81Z M23 39H97L60 103Z" opacity=".38"/>
      </g>
      <g fill="#153455" stroke="#cfac6b" stroke-width=".85">${ticks}</g>
      ${cells}
      <g class="orbit" fill="none" stroke-linecap="round">
        <circle cx="60" cy="60" r="41.5" stroke-dasharray="19 6 3 25 22 55.38" stroke-width="1.5"/>
        <path d="M60 12L61.6 17 66 18.5 61.5 20 60 26 58.4 20 54 18.5 58.5 17Z" stroke="none" fill="#fffbe4"/>
      </g>
    </svg>
    <span class="energy-bank" aria-hidden="true">${index.map(i=>`<i class="${cellClass(i)}" data-cell="${i}"></i>`).join("")}</span>`;
  }
  function clearFlow(root){
    root.querySelector(".charge-flow")?.remove();
    root.removeAttribute("aria-description");
    delete root.dataset.forecast;
  }
  function preview(app,state,key="",next=null) {
    const root=app.querySelector(".energy-glass");
    if(!root)return;
    clearFlow(root);
    const card=key && state.hand.find(item=>item.uid===key.split("/")[0]);
    const spent=card && next && !next.hand.some(item=>item.uid===card.uid) ? core.getCardCost(state,card) : 0;
    const left=state.energy-spent;
    const after=next?.screen==="combat"?next.energy:left;
    const gain=max(0,after-left);
    for(const cell of root.querySelectorAll(".power-cell")){
      const i=Number(cell.dataset.cell);
      cell.classList.toggle("pay",i>=left && i<state.energy);
      cell.classList.toggle("receive",i>=left && i<after);
    }
    if(!key || (!spent && !gain))return;
    root.dataset.forecast=spent?"spend":"gain";
    // A net cost of two may still require three points before the refund.
    if(gain && key!=="end"){
      const flow=part(root.querySelector(".charge-name"),"charge-flow","span");
      if(spent)part(flow,"debit","b").textContent="−"+spent;
      part(flow,"credit","b").textContent="+"+gain;
      root.setAttribute("aria-description",`${spent?"消耗 "+spent+"，":""}回復 ${gain}，餘下 ${after} 能量`);
    }
  }

  // All motion is local to the current board. Replacing a hand never leaves an
  // old projectile in the document or holds up input for a visual effect.
  function animate(el,frames,duration,delay=0,dispose=false,fill="backwards") {
    const a=el.animate(frames,{duration,delay,fill,easing:"linear"});
    owned.add(a);
    a.onfinish=a.oncancel=()=>{owned.delete(a);if(dispose)el.remove();};
    return a;
  }
  function clear(){
    for(const a of owned)a.cancel();
    owned.clear();
    document.querySelectorAll(".hud-burst,.hud-contact,.hud-flux,.hud-delta,.hud-wound,.hud-glint,.hud-wave,.hud-chip").forEach(el=>el.remove());
  }
  function part(parent,name,tag="i") {
    const el=document.createElement(tag);
    el.className=name;el.setAttribute("aria-hidden","true");
    parent.append(el);return el;
  }
  function conduct(root,dest,back,delay,count) {
    const board=root.closest(".formation");
    if(!board||!dest?.width)return;
    const field=board.getBoundingClientRect();
    const source=(root.querySelector(".energy-bank")?.offsetWidth ? root.querySelector(".energy-bank") : root).getBoundingClientRect();
    const sx=source.left+source.width*.56-field.left,sy=source.top+source.height*.46-field.top;
    const tx=clamp(dest.x+dest.width*.5-field.x,12,field.width-12);
    const ty=dest.y+dest.height*.22-field.y;
    const bend=min(142,max(38,Math.hypot(tx-sx,ty-sy)*.24));
    const layer=part(board,"hud-flux","div");
    // Vector paths follow the original, possibly scrolled, card position.
    layer.innerHTML=`<svg aria-hidden="true" width="100%" height="100%">
       ${Array.from({length:min(3,count)},(_,i)=>{
          const path=`M${sx} ${sy} Q${sx+(tx-sx)*.53} ${min(sy,ty)-bend+i*22} ${tx} ${ty}`;
          return `<g style="--arc-delay:${delay+i*30}ms"><path d="${path}" pathLength="1"/><path d="${path}" pathLength="1"/><path d="${path}" pathLength="1"/></g>`;
       }).join("")}</svg>`;
    if(back)layer.classList.add("returning");
    animate(layer,[{opacity:1},{opacity:1}],delay+535,0,true);
  }
  function powerBurst(root,delta,delay,refund=false) {
    const gain=delta>0,compact=global.innerWidth<=940;
    const label=part(root,"hud-delta"+(gain?" restored":""));
    label.textContent=(gain?"+":"−")+Math.abs(delta);
    animate(label,[
      {opacity:0,transform:"translateY(5px) scale(.55)"},
      {opacity:1,transform:"translateY(-3px) scale(1.25)",offset:.15},
      {opacity:1,transform:"translateY(-1px) scale(1)",offset:.32},
      {opacity:1,transform:"translateY(-2px) scale(1)",offset:.68},
      {opacity:0,transform:compact?"translateX(10px) scale(.82)":"translateY(-21px) scale(.86)"}
    ],gain?830:refund?560:720,delay,true);
  }
  function pulse(root,delay,gain) {
    const value=root.querySelector(".charge-value");
    animate(value,[{transform:"scale(1)"},{transform:"scale(.76)",offset:.14},
      {transform:"scale(1.29)",filter:"brightness(1.7)",offset:.32},{transform:"scale(.96)",offset:.71},
      {transform:"scale(1)"}],369,delay,false,"none");
    const ripple=part(root,"hud-wave"+(gain?" recharge":""));
    animate(ripple,[{opacity:0,transform:"scale(.57)"},{opacity:.92,transform:"scale(.97)",offset:.25},
       {opacity:0,transform:"scale(1.53)"}],505,delay,true);
    // The desktop ring throws sparks on payment and draws them in on charge.
    const compact=global.innerWidth<=940,r=compact?17:root.offsetWidth*.44;
    const count=compact?5:10;
    for(let i=0;i<count;i++){
      const chip=part(root,"hud-chip"+(gain?" recharge":""));
      const a=360*i/count+19;
      const pos=(d,t)=>`rotate(${a+t}deg) translateY(${-d*r}px) scale(${d>1.5?.55:1})`;
      animate(chip,[{opacity:0,transform:pos(gain?1.78:.72,-24)},
        {opacity:1,transform:pos(gain?1.37:1.07,0),offset:.35},
        {opacity:0,transform:pos(gain?.58:1.57+(i%3)*.16,12)}],310+(i%3)*52,delay+(i%4)*24,true);
    }
  }
  function energy(app,before,prev,next,meta) {
    if(reduced())return;
    const root=app.querySelector(".energy-glass");
    if(!root)return;
    const turn=next.screen==="combat" && (prev.screen!=="combat"||prev.turn!==next.turn||meta.action==="formation-trial");
    const item=prev.hand?.find(card=>card.uid===meta.cardUid);
    const cost=!turn && item && !next.hand?.some(card=>card.uid===item.uid) ? core.getCardCost(prev,item):0;
    const left=turn?0:prev.energy-cost;
    const now=next.energy;
    const gain=now-left;
    if(!turn&&!cost&&!gain)return;
    if(next.screen!=="combat"){
      // The finishing strike keeps the previous board alive for a moment.
      root.dataset.energy=now;
      root.setAttribute("aria-label",`能量 ${now} / ${prev.maxEnergy}`);
      root.querySelector(".charge-value b").textContent=now;
      root.querySelectorAll(".power-cell").forEach(cell=>{
        cell.classList.toggle("powered",Number(cell.dataset.cell)<now);
        cell.classList.remove("pay","receive");
      });
      clearFlow(root);
    }
    // Paying and refunding on the same play are two distinct beats.
    const refuel=turn?min(570,(meta.contact||0)+85):cost?420:135;
    if(cost){
      conduct(root,before?.rect,false,0,cost);
      powerBurst(root,-cost,0,gain>0);
    }
    if(gain>0 && !turn) {
      const from=meta.action==="resonate"?app.querySelector('[data-action=resonate][data-id=surge]')?.getBoundingClientRect():before?.rect;
      conduct(root,from,true,cost?160:0,gain);
      powerBurst(root,gain,cost?560:195);
    }
    if(turn && meta.action==="end-turn" && now>prev.energy)powerBurst(root,now-prev.energy,refuel+85);
    const gauge=root.querySelector(global.innerWidth<=940?".energy-bank":".energy-dial");
    for(const cell of gauge.querySelectorAll(".power-cell")){
      const i=Number(cell.dataset.cell);
      const spend=cost && i>=left && i<prev.energy;
      const charge=i>=left && i<now;
      if(!spend && !charge)continue;
      const burnAt=spend?min(160,(prev.energy-i-1)*22):0;
      const lightAt=refuel+(i-left)*min(64,320/max(1,gain));
      const duration=(charge?lightAt+292:burnAt+215)-burnAt;
      const frames=[];
      if(spend){
        frames.push({color:"#ffe59a",offset:0},{color:"#fffde4",filter:"drop-shadow(0 0 5px #ffc256)",offset:69/duration},
          {color:"#fa8e34",offset:112/duration},{color:"#233e53",filter:"none",offset:215/duration});
      }
      if(charge){
        // One timeline per facet, including any that are spent then refunded.
        if(!spend)frames.push({color:"#233e53",filter:"none",offset:0});
        frames.push({color:"#233e53",filter:"none",offset:1-292/duration},
          {color:"#fffefa",filter:"drop-shadow(0 0 6px #93faff)",offset:1-210/duration},
          {color:"#86fbff",offset:1-134/duration},{offset:1});
      }
      animate(cell,frames,duration,burnAt);
    }
    if(cost)pulse(root,0,false);
    if(gain>0)pulse(root,refuel,true);
  }
  // Track the committed value in text and ARIA. Only the lacquer and its
  // afterimage travel between the two ends of a hit.
  function health(unit,old,entity,delay=0,steps=[]) {
    if(reduced() || old.hp===entity.hp && old.maxHp===entity.maxHp)return;
    const meter=unit.querySelector(".hp"),track=meter?.querySelector(".meter-track");
    const fill=track?.querySelector("span");
    if(!fill || !old.maxHp || !entity.maxHp)return;
    const percent=(hp,cap)=>clamp(hp*100/cap,0,100);
    const a=percent(old.hp,old.maxHp),b=percent(entity.hp,entity.maxHp);
    const healing=entity.hp>old.hp;
    const change=Boolean(entity.phaseTwoTriggered)!==Boolean(old.phaseTwoTriggered);
    const hits=steps.length?steps:[{delay,loss:old.hp-entity.hp}];
    const frames=[{width:a+"%",offset:0}],echoFrames=[{width:a+"%",offset:0}];
    const duration=hits.at(-1).delay+(healing?515:685);
    const trail=healing||change?null:part(track,"hud-wound wound");
    let from=a,remaining=old.hp;
    hits.forEach(({loss,delay:at},index)=>{
      remaining-=loss;
      const to=index===hits.length-1?b:percent(remaining,entity.maxHp);
      const gap=(hits[index+1]?.delay??duration)-at;
      const stop=min(healing?465:102,gap*.7);
      frames.push({width:from+"%",offset:at/duration},{width:to+"%",offset:(at+stop)/duration});
      if(trail)echoFrames.push({width:from+"%",offset:(at+min(183,gap*.34))/duration,easing:"cubic-bezier(.18,.75,.3,1)"},
        {width:to+"%",offset:(at+gap*.99)/duration});
      // A separate glint can break past the rail while its fill stays clipped.
      const tip=part(meter,"hud-glint"+(healing?" restore":""));
      tip.style.left=track.offsetLeft+track.offsetWidth*to/100+"px";
      tip.style.top=track.offsetTop+track.offsetHeight*.5+"px";
      animate(tip,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1.45)",offset:.12},
        {opacity:.96,transform:"scale(.91)",offset:.34},{opacity:0,transform:"scale(.33)"}],460,at,true);
      if(!healing && loss>0 && unit.matches(".enemy-unit:only-of-type")){
        for(let i=0;i<6;i++){
          const chip=part(tip,"hud-chip");
          const angle=-62+i*28;
          animate(chip,[{transform:`rotate(${angle}deg)`,opacity:1},
            {transform:`rotate(${angle}deg) translateY(${-21-i%3*13}px) scale(.3)`,opacity:0}],
            310+i%3*44,at+32,true,"none");
        }
      }
      const label=meter.querySelector("strong");
      animate(label,[{transform:"scale(1)"},{transform:"scale(1.19)",color:healing?"#90ffd5":"#ffb288",offset:.17},
        {transform:"scale(1)"}],min(355,gap),at,false,"none");
      from=to;
    });
    frames.push({width:b+"%",offset:1});
    animate(fill,frames,duration);
    if(trail)animate(trail,[...echoFrames,{width:b+"%",offset:1}],duration,0,true);
    animate(track,[{filter:"brightness(1)"},{filter:"brightness(2.35)",offset:.12},
      {filter:"brightness(1.4)",offset:.35},{filter:"brightness(1)"}],415,hits[0].delay);
  }
  // Cut-corner numerals keep their silhouette at phone resolution. Draw them
  // as a single SVG per hit, with a dark extrusion, a rim and a hot face.
  const glyph={
    "0":"M13 0H44L55 11V63L42 76H11L0 65V13ZM21 16L17 20V57L20 60H34L38 56V19L35 16Z",
    "1":"M3 13L24 0H39V76H20V23L3 32Z",
    "2":"M0 13L13 0H45L55 10V34L18 56V60H55L51 76H0V47L37 25V16H20L17 19V25H0Z",
    "3":"M2 10L12 0H54V15L34 32H44L55 43V64L43 76H10L0 66V54H17L21 60H34L37 57V48L34 45H14V33L34 16H2Z",
    "4":"M29 0H50V43H58L56 58H50V76H32V58H0V43ZM32 21L17 43H32Z",
    "5":"M3 0H56L53 16H19L18 29H45L55 39V64L43 76H10L0 66V55H17L20 60H34L37 57V47L34 44H0Z",
    "6":"M14 0H53L50 15H22L18 19V31L25 27H45L55 37V65L44 76H11L0 65V14ZM18 45V57L21 61H34L37 58V45L34 42H23Z",
    "7":"M1 0H56L55 15L24 76H4L37 16H17L15 26H0Z",
    "8":"M12 0H44L54 10V30L47 37L56 45V65L45 76H10L0 66V46L9 37L2 30V10ZM21 15L18 18V28L21 31H34L37 28V18L34 15ZM21 45L17 49V58L20 61H35L39 57V48L36 45Z",
    "9":"M12 0H44L55 11V62L41 76H2L5 61H34L38 57V45L30 49H10L0 39V12ZM17 19V31L20 34H33L38 30V19L34 15H21Z",
    "−":"M1 32H38L35 45H-2Z",
    "+":"M15 17H28V31H43V44H28V59H15V44H0V31H15Z"
  };
  function digits(value){
    const id="strike-"+(++serial);
    let x=0;
    const ink=Array.from(value,(char,i)=>{
      const left=x;
      x+=char==="1"?46:char==="−"?43:char==="+"?50:60;
      return `<g transform="translate(${left} 0)"><g class="punch-glyph" style="--n:${i}">
        <path fill-rule="evenodd" d="${glyph[char]}"/></g></g>`;
    }).join("");
    return `<svg class="hud-figure" viewBox="0 0 ${x+23} 102" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-ink" x1="0" x2=".1" y1="0" y2="1">
          <stop stop-color="#fff"/><stop offset=".41" stop-color="var(--shine)"/>
          <stop offset=".45" stop-color="var(--lit)"/><stop offset="1" stop-color="var(--base)"/>
        </linearGradient>
        <g id="${id}" stroke-linejoin="round">${ink}</g>
      </defs>
      <g transform="translate(19 9) skewX(-11)">
        <use href="#${id}" y="5" stroke="#150e18" stroke-width="10" fill="#1e1014"/>
        <use href="#${id}" y="3" stroke="var(--shade)" stroke-width="6.5" fill="var(--shade)"/>
        <use href="#${id}" stroke="var(--shine)" stroke-width="2.4" fill="url(#${id}-ink)"/>
      </g>
    </svg>`;
  }
  const shield=`<svg class="ward-gem" viewBox="0 0 60 72" aria-hidden="true">
    <path d="M30 3L56 14V36Q53 55 30 69Q7 55 4 36V14Z" stroke="#041734" stroke-width="5" fill="#68ccff"/>
    <path d="M30 4L55 15 30 24 5 15Z" fill="#e9fcff"/>
    <path d="M30 13L48 20V35Q46 49 30 59Q14 49 12 35V20Z" fill="#1466c1" stroke="#aff8ff" stroke-width="2"/>
    <path d="M30 14L30 58Q46 48 47 35V20Z" fill="#083c87"/>
    <path d="M30 18L34 30 44 33 34 37 30 52 26 37 16 33 26 30Z" fill="#f1ffff"/>
  </svg>`;
  // Put the VFX on the combatant, keeping the health numbers uncovered.
  function surface(unit) {
    if(!unit.classList.contains("combat-character"))return unit;
    const where=global.BattleCast?.readout(unit.dataset.unit);
    const stage=unit.closest(".combat-columns")?.querySelector(".squad-stage[data-ready]");
    if(!where||!stage)return unit;
    const mark=part(stage,"hud-contact");
    mark.style.cssText=`left:${where[0]*100}%;top:${(where[1]+where[2]*.56)*100}%;height:${where[2]*97}%;`;
    return mark;
  }
  function impact(unit,value,tone,secondary,strong=false) {
    const field=unit.closest(".combat-columns");
    if(!field)return;
    const foe=unit.classList.contains("enemy-unit");
    const stage=field.querySelector(".squad-stage");
    const moving=!reduced();
    const bounds=field.getBoundingClientRect(),box=unit.getBoundingClientRect();
    const spread=field.querySelectorAll(".enemy-unit").length>1;
    const mobile=global.innerWidth<=680;
    const actor=!foe && stage?.dataset.ready && global.BattleCast?.readout(unit.dataset.unit);
    const lane=stage?.getBoundingClientRect() || bounds;
    const damage=tone==="loss",number=/^[+−]\d+$/.test(value);
    const ward=tone==="shield" && number;
    const major=damage && strong;
    const layer=part(field,"hud-burst "+tone+(foe?" foe":" ally")+(major?" major":""),"div");
    layer.dataset.value=value;layer.dataset.for=unit.dataset.unit;
    if(secondary==="燃燒"||secondary==="中毒")layer.dataset.element=secondary;
    if(!moving)layer.classList.add("quiet");
    // A shorter arc on the side with many units keeps the party readable.
    const base=foe ? spread?min(box.width*.31,lane.height*.132):min(box.width*.198,lane.height*.191):min(lane.width*.038,lane.height*.113);
    const size=clamp(base*(major?1.16:damage?.91:.81),mobile?17:25,mobile?45:108);
    const width=number?size*((ward?1.51:.72)+.61*(value.length-1)):min(184,size*2.25);
    const dx=foe?(spread?.53:.59):.5;
    let x=actor ? lane.x+lane.width*actor[0] : box.x+box.width*dx;
    let y=actor ? lane.y+lane.height*actor[1] : box.y+box.height*(foe?(spread?.41:.355):.5);
    x=clamp(x-bounds.x,width*.53+4,bounds.width-width*.53-4);
    y=clamp(y-bounds.y,size*.8+10,lane.height-size*.72);
    for(const old of field.querySelectorAll(".hud-burst"))if(old!==layer && old.dataset.for===unit.dataset.unit){
      if(old.classList.contains("previous"))old.remove();
      else old.classList.add("previous");
    }
    layer.style.cssText=`left:${x}px;top:${y}px;--size:${size}px;`;
    if(ward){
      layer.classList.add("ward");
      layer.innerHTML=shield+digits(value);
    } else if(number){
      layer.innerHTML=digits(value);
    } else {
      const label=part(layer,"hud-word","span");label.textContent=value;
    }
    if(secondary)part(layer,"hud-caption","small").textContent=secondary;
    if(!moving){
      setTimeout(()=>layer.remove(),870);
      return;
    }
    if(major && foe && !spread){
      part(layer,"strike-flare");
      const scenery=field.querySelector(".field-scenery");
      if(scenery)animate(scenery,[{translate:"0"},{translate:"-5px 1px",offset:.14},
        {translate:"3px -2px",offset:.34},{translate:"-1px 1px",offset:.64},{translate:"0"}],202);
    }
    const sign=foe?1:-1;
    const travel=min(foe?38:23,size*.55);
    const duration=major?1080:damage?930:815;
    animate(layer,[
      {opacity:0,transform:`translate(${-sign*8}px,12px) rotate(${-sign*12}deg) scale(.34)`},
      {opacity:1,transform:`translate(0,0) rotate(${-sign*7}deg) scale(${major?1.34:1.19})`,offset:.095},
      {opacity:1,transform:`translate(0,3px) rotate(${-sign*2}deg) scale(.94)`,offset:.178},
      {opacity:1,transform:`translate(0,0) rotate(${-sign*4}deg) scale(1.03)`,offset:.29},
      {opacity:1,transform:`translate(${sign*travel*.18}px,${-travel*.26}px) rotate(${-sign*4}deg) scale(1)`,offset:.70},
      {opacity:0,transform:`translate(${sign*travel*.45}px,${-travel}px) rotate(${-sign*3}deg) scale(.82)`}
    ],duration,0,true);
  }
  global.CombatHud={dial,preview,energy,health,surface,impact,clear};
})(globalThis);
