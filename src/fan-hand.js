(function(global){
  "use strict";
  // Four-person practice uses the same cards and action events as the campaign.
  // The button stays in its lane. Only the illustrated leaf inside it tilts and lifts.
  const {min,max,abs,round}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v));
  const reduced=()=>document.documentElement.dataset.motion==="reduced";
  let hand=null;
  const anims=new Set();
  const arrivals=new Map();
  const px=n=>`${round(n*10)/10}px`;

  function switcher(spread){
    const label=spread?"切換至並排手牌":"切換至扇形手牌";
    const d=spread?"M2 5h5v14H2zM10 5h5v14h-5zM18 5h4v14h-4z":"M7 20 1 8l5-2m11 14 6-12-5-2M8 3h8v17H8zM10 15h4";
    return `<button class="fan-switch" data-action="hand-style" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  }
  function piles(state){
    return ["drawPile","discardPile"].map((id,i)=>{
      const n=state[id].length, label=i?"棄牌":"抽牌";
      return `<button data-action="view-pile" data-pile="${id}" aria-label="${label}堆，${n} 張" class="fan-pile${n?"":" empty"}">
        <span class="stack"><i></i><i></i><i></i></span><span>${label} <b>${n}</b></span></button>`;
    }).join("");
  }
  // Engraving is inside the card, so the same face works for the flying copy.
  const rim=`<svg class="fan-rim" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 250" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="currentColor">
      <path d="M14 3H166L177 14V236L166 247H14L3 236V14Z"/>
      <path stroke-width=".65" opacity=".72" d="M17 6H163L174 17V233L163 244H17L6 233V17Z"/>
      <path stroke-width="1.3" d="M4 48V13L15 3H53M127 3H165L176 14V48M3 201V236L14 247H48M132 247H166L177 236V201"/>
      <path d="M8 224L12 235L29 242M151 242L168 235L172 224M47 5H75L81 8H99L105 5H133"/>
    </g>
    <path fill="currentColor" d="M86 5L90 1.4L94 5L90 11ZM2 170L7 181L3 205ZM178 170L173 181L177 205ZM5 233L12 238L30 245H15ZM175 233L168 238L150 245H165Z"/>
  </svg>`;
  const gem=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 1L42 8L47 24L40 40L24 47L8 40L1 24L7 8Z" fill="#0b1420" stroke="#fbd29a"/>
    <path d="M24 4L39 10L44 24L38 38L24 44L10 38L4 24L10 10Z" fill="#256493"/>
    <path d="M10 10L24 4L39 10L34 15L15 14L4 24Z" fill="#86ebff"/><path d="M10 10L15 14L11 30L4 24Z" fill="#439dff"/>
    <path d="M11 30L24 39L36 30L34 14L14 14Z" fill="#0a2f5c"/>
    <path d="M4 24L11 30L24 39L24 44L10 38Z" fill="#298dda"/><path d="M24 44L38 38L44 24L37 29L24 39Z" fill="#78eaff"/>
    <path d="M11 9L24 5L36 9M5 22L10 11L25 6" stroke="#fff" stroke-width="1" fill="none"/>
  </svg>`;
  function card({action,card,owner,cost,brief,size,index,film,charges,disabledReason,art,rarity,type,escapeHtml}){
    const id=owner?.id||card.type;
    const portrait=owner?art.image(art.characterArt(owner.id),"","fan-portrait"):"";
    const glyph={attack:"battle",support:"aegis",tactic:"elite",guard:"aegis"}[card.type]||"deck";
    const use=owner?`${type} · ${escapeHtml(owner.name)}`:type;
    const name=escapeHtml(card.name);
    return `<button class="skill-card fan-slot ${card.type} ${card.rarity}" ${action}>
      <span class="fan-leaf">
        <span class="fan-face ${card.type}" data-theme="${id}" aria-hidden="true">
          <span class="fan-paint">${portrait}${art.image(art.skillArt(card.id),"","fan-spell")}</span>
          <span class="fan-veil"></span>${rim}
          <span class="fan-jewel">${gem}<b>${card.unplayable?"!":cost}</b></span>
          <span class="fan-rank">${rarity}</span>
          ${film?'<span class="card-film" title="有專屬影片"></span>':""}
          <span class="fan-legend">${art.icon(glyph)}</span>
          <strong class="fan-title${size>10.5?" tiny":size>8?" long":""}">${name}</strong>
          ${brief.replace('class="brief','class="fan-rule')}
          <span class="fan-suit"><span>${use}</span>${charges?"<i>✧</i>":""}${index<9?`<kbd>${index+1}</kbd>`:""}</span>
          ${disabledReason?`<span class="fan-lock">${escapeHtml(disabledReason)}</span>`:""}
          <span class="fan-gloss"></span>
        </span>
      </span>
    </button>`;
  }

  function bind(rail){
    if(!rail.classList.contains("fan-rail"))return;
    const slots=Array.from(rail.querySelectorAll(".fan-slot"));
    if(!slots.length)return;
    const rack=hand={rail,slots,active:-1};
    let last="";
    function layout(){
      if(hand!==rack)return;
      const width=rail.clientWidth, height=rail.clientHeight;
      const phone=global.innerWidth<=680, tablet=global.innerWidth<=940;
      if(!width||!height)return;
      const key=[width,height,phone,tablet].join();
      if(key!==last){
        if(last)stop();
        last=key;
        const n=slots.length;
        const h=Math.floor(height*(tablet?.80:.78)), w=round(h*.732);
        const minStep=phone?.79:tablet?.69:.62;
        const side=round(w*(tablet?.151:.156));
        const pitch=Math.floor(clamp((width-w-side*2)/max(1,n-1),w*minStep,w*.97));
        const span=w+(n-1)*pitch+side*2;
        const scrolling=span>width+1;
        const pad=side+(w-pitch)*.5;
        Object.assign(rack,{width,w,h,pitch,pad,scrolling,phone,tablet,end:max(0,span-width)});
        rail.classList.toggle("pan",scrolling);
        rail.classList.toggle("dense",pitch<w*.825 || phone);
        rail.style.setProperty("--leaf-w",px(w));
        rail.style.setProperty("--leaf-h",px(h));
        rail.style.setProperty("--stride",px(pitch));
        rail.style.setProperty("--wing",px(pad));
        rail.style.setProperty("--zoom",phone?1.08:tablet?1.16:1.295);
        rail.style.setProperty("--visible-text",clamp(pitch/w-.032,.65,.97).toFixed(3));
        rail.style.setProperty("--trim",clamp(110-100*pitch/w,11,32)+"%");
      }
      const {w,h,pitch,pad,scrolling}=rack;
      const center=(slots.length-1)*.5;
      const midpoint=scrolling?(rail.scrollLeft+width*.5-pad)/pitch-.5:center;
      const radius=scrolling?max(1.58,(width-w)*.5/pitch):max(1.8,center);
      for(let i=0;i<slots.length;i++){
        const t=clamp((i-midpoint)/radius,-1,1);
        const tilt=t*(tablet?9.5:12);
        const drop=t*t*h*(tablet?.116:.149);
        const el=slots[i];
        el.style.setProperty("--arc",tilt.toFixed(2)+"deg");
        el.style.setProperty("--drop",px(drop));
      }
      spread(rack);
      restack();
      return rack.end;
    }
    slots.forEach(el=>{
      el.addEventListener("contextmenu",event=>event.preventDefault());
      if(el.disabled){
        el.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")focus(el.dataset.cardUid);});
        el.addEventListener("pointerleave",()=>focus(""));
      }
    });
    rack.layout=layout;
    layout();
    return layout;
  }
  function spread({rail,slots,active,w,h,pitch,tablet,phone,scrolling,width,pad}){
    const mid=(slots.length-1)*.5;
    const x=i=>scrolling?pad+pitch*(i+.5)-rail.scrollLeft:width*.5+(i-mid)*pitch;
    const shift=active<0?0:clamp(x(active),w*.664,width-w*.664)-x(active);
    slots.forEach((slot,i)=>{
      const hot=i===active;
      slot.classList.toggle("raised",hot);
      const dir=i<active?-1:1;
      const room=(dir<0?x(i):width-x(i))-w*.58;
      const gap=w*(phone?.082:tablet?.147:.225)*Math.pow(.68,abs(i-active)-1);
      const dx=active<0?0:hot?shift:dir*max(0,min(room,gap+dir*shift));
      slot.style.setProperty("--slide",px(dx));
      slot.style.setProperty("--raise",hot?px(-h*(phone?.066:tablet?.083:.226)):"0px");
    });
  }
  function focus(uid){
    if(!hand)return;
    const i=uid?hand.slots.findIndex(el=>el.dataset.cardUid===uid):-1;
    if(hand.active===i)return;
    if(i>=0)arrivals.get(hand.slots[i])?.();
    hand.reader?.remove();
    hand.reader=null;
    hand.active=i;
    // Only deliberate holds get a quiet cue. Passing over several cards
    // quickly should not play one sound for every pointer crossing.
    clearTimeout(hand.cue);
    if(i>=0 && !reduced() && global.MainGodAudio?.getState().unlocked){
      hand.cue=global.setTimeout(()=>global.MainGodAudio.play("card.pick"),95);
    }
    spread(hand);
    restack();
  }
  // A scroll viewport clips raised cards. Mount the magnified view beside it
  // while leaving the original slot in charge of touch, mouse and keyboard.
  function restack(){
    if(!hand)return;
    const {rail,slots,active,tablet,w,h,phone,scrolling}=hand;
    if(active<0 || !(tablet || scrolling)){
      hand.reader?.remove();
      hand.reader=null;
      return;
    }
    const parent=rail.parentElement;
    const box=rail.getBoundingClientRect(),p=parent.getBoundingClientRect();
    const slot=slots[active], b=slot.getBoundingClientRect();
    const zoom=min(phone?1.38:1.23,(box.width-8)/w,(global.innerHeight-8)/h);
    if(!hand.reader){
      hand.reader=document.createElement("div");
      hand.reader.className="fan-reader";
      hand.reader.setAttribute("aria-hidden","true");
      hand.reader.append(slot.querySelector(".fan-face").cloneNode(true));
      parent.append(hand.reader);
    }
    const x=clamp(b.x+b.width/2,box.left+w*zoom/2+2,box.right-w*zoom/2-2);
    const half=h*zoom/2+4;
    const y=clamp(box.top+h*(phone?.13:.415),half,global.innerHeight-half);
    hand.reader.style.cssText=`left:${px(x-p.left-w/2)};top:${px(y-p.top-h/2)};width:${w}px;height:${h}px;--zoom:${zoom};--in-x:${px(b.x+b.width/2-x)};--in-y:${px(b.y+b.height/2-y)}`;
  }
  function stop(){
    if(!hand && !anims.size)return;
    clearTimeout(hand?.cue);
    for(const done of Array.from(arrivals.values()))done();
    for(const anim of Array.from(anims))anim.cancel();
    anims.clear();
    document.querySelectorAll(".fan-flight,.fan-arc,.fan-spark").forEach(el=>el.remove());
  }
  function clear(){
    stop();
    hand?.reader?.remove();
    hand=null;
  }

  // Rectangles and UIDs are captured before the game replaces the hand. The
  // scene uses disposable copies, never the buttons that accept the next play.
  function sample(slot){
    const leaf=hand?.reader && slot.classList.contains("raised") ? hand.reader : slot.querySelector(".fan-leaf");
    const face=leaf.querySelector(".fan-face");
    const rect=leaf.getBoundingClientRect();
    const mat=new DOMMatrixReadOnly(getComputedStyle(leaf).transform);
    return {rect,x:rect.x+rect.width/2,y:rect.y+rect.height/2,
      w:leaf.offsetWidth,h:leaf.offsetHeight,angle:Math.atan2(mat.b,mat.a)*180/Math.PI,
      scale:Math.hypot(mat.a,mat.b),face,slot};
  }
  function release(slot,token){
    if(!hand || !token)return;
    const rect=token.getBoundingClientRect();
    const mat=new DOMMatrixReadOnly(getComputedStyle(token).transform);
    hand.released={slot,rect,angle:Math.atan2(mat.b,mat.a)*180/Math.PI,width:token.offsetWidth};
  }
  function capture(){
    const previous=new Map(hand?.slots.map(el=>[el.dataset.cardUid,sample(el)]));
    if(hand?.released){
      const {slot,rect,angle,width}=hand.released;
      const origin=previous.get(slot.dataset.cardUid);
      if(origin)Object.assign(origin,{rect,angle,x:rect.x+rect.width/2,y:rect.y+rect.height/2,scale:width/origin.w});
      hand.released=null;
    }
    return previous;
  }
  function animate(el,frames,duration,delay=0,complete){
    const track=el.animate(frames,{duration,delay,easing:"linear",fill:"both"});
    anims.add(track);
    track.oncancel=track.onfinish=()=>{
      if(!anims.delete(track))return;
      track.cancel();
      complete?.();
    };
    return track;
  }
  function piece(type){
    const el=document.createElement("div");
    el.className=type;
    el.setAttribute("aria-hidden","true");
    document.body.append(el);
    return el;
  }
  function ghost(leaf,kind){
    const el=piece(`fan-flight ${kind}`);
    el.style.cssText=`width:${leaf.w}px;height:${leaf.h}px;left:${-leaf.w/2}px;top:${-leaf.h/2}px`;
    const face=leaf.face.cloneNode(true),flip=document.createElement("div");
    flip.className="fan-flip";
    flip.append(face);
    if(kind!=="cast"){
      const back=document.createElement("div");
      back.className="fan-back";
      flip.append(back);
    }
    el.append(flip);
    return {el,face,flip};
  }
  function pose({x,y,angle=0,scale=1}){
    return `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${scale})`;
  }
  function endpoint(which){
    const stack=hand.rail.parentElement.querySelector(`[data-pile="${which}"] .stack`);
    const b=stack.getBoundingClientRect();
    const deck=which==="drawPile";
    if(b.width)return {x:b.x+b.width*.5,y:b.y+b.height*.5,scale:b.width/hand.w,angle:deck?-8:8,stack};
    // On phones the piles live in the top bar. Bring the cards in from
    // the edges of the hand so that the action never crosses the HUD.
    const r=hand.rail.getBoundingClientRect();
    return {x:deck?r.left-10:r.right+10,y:r.top+r.height*.72,scale:.22,angle:deck?-24:24};
  }
  function pulse(pile,delay){
    if(!pile.stack)return;
    animate(pile.stack,[
      {transform:"scale(1)"},{transform:"scale(.9) translateY(3px)",offset:.26},
      {transform:"scale(1.1)",filter:"brightness(1.8) drop-shadow(0 0 7px #ffd987)",offset:.54},
      {transform:"scale(1)"}
    ],300,delay);
  }
  function sparks(point,ink,n,reach,delay=0){
    const burst=piece("fan-spark");
    burst.style.cssText=`left:${point.x}px;top:${point.y}px;--spark:${ink}`;
    for(let i=0;i<n;i++){
      const s=document.createElement("i");
      s.style.cssText=`--dir:${i*137.5+17}deg;--fly:${px((.45+i%5*.121)*reach)};animation-delay:${delay+i%4*15}ms`;
      burst.append(s);
    }
    animate(burst,[{opacity:0},{opacity:1,offset:.04},{opacity:1,offset:.55},{opacity:0}],420,delay,()=>burst.remove());
  }
  function ribbon(a,b,ink,duration){
    const arc=piece("fan-arc");
    const mx=a.x+(b.x-a.x)*.45,my=min(a.y,b.y)-min(130,abs(a.y-b.y)*.22+45);
    const path=`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
    arc.style.setProperty("--trail",ink);
    arc.innerHTML=`<svg width="100%" height="100%">${[0,1,2].map(i=>`<path d="${path}" pathLength="1" transform="translate(${i*2} ${i*-3})"/>`).join("")}</svg>`;
    const lines=arc.querySelectorAll("path");
    lines.forEach((line,i)=>animate(line,[{strokeDashoffset:"1"},{strokeDashoffset:"0",offset:.76},
      {strokeDashoffset:"-1"}],duration+84,i*16));
    animate(arc,[{opacity:0},{opacity:1,offset:.34},{opacity:0}],duration+150,0,()=>arc.remove());
    return {x:(a.x+2*mx+b.x)*.25,y:(a.y+2*my+b.y)*.25};
  }
  function draw(start,leaf,delay,preview){
    const {el,flip}=ghost(leaf,"draw");
    const {slot,h}=leaf;
    const {x,y}=preview || leaf;
    const midway={x:start.x+(x-start.x)*.47,y:y-h*.36,angle:-13,scale:.86};
    const duration=preview?920:500;
    slot.classList.add("waiting");
    const turn=animate(flip,[{transform:"rotateY(180deg)"},{transform:"rotateY(166deg)",offset:.30},
      {transform:"rotateY(78deg)",offset:.49},
      {transform:"rotateY(-9deg)",offset:.8},{transform:"rotateY(0deg)"}],500,delay);
    // On a narrow hand, show new draws together before they fly to the
    // right. Never scroll the card the player was reading out of view.
    const settle=preview ? [
      {transform:pose(preview),offset:.47},
      {transform:pose({...preview,y:y-6}),offset:.78,opacity:1,easing:"ease-in"},
      {transform:pose(preview.edge),opacity:0}
    ] : [
      {transform:pose({...leaf,angle:leaf.angle*.91,y:y+4,scale:1.015}),offset:.84,easing:"ease-out"},
      {transform:pose(leaf)}
    ];
    const travel=animate(el,[
      {transform:pose(start),opacity:0},{transform:pose(start),opacity:1,offset:.065,easing:"ease-out"},
      {transform:pose(midway),offset:preview?.25:.46,easing:"cubic-bezier(.28,.04,.15,1)"},
      ...settle
    ],duration,delay,land);
    function land(){
      if(!arrivals.delete(slot))return;
      travel.cancel();
      turn.cancel();
      el.remove();
      slot.classList.remove("waiting");
      slot.classList.add("landed");
    }
    arrivals.set(slot,land);
  }
  function discard(leaf,dest,delay){
    const {el,flip}=ghost(leaf,"discard");
    animate(flip,[{transform:"rotateY(0)"},{transform:"rotateY(-182deg)"}],290,delay);
    animate(el,[{transform:pose(leaf),opacity:1},
      {transform:pose({...leaf,x:leaf.x+leaf.w*.2,y:leaf.y-leaf.h*.24,angle:leaf.angle+22,scale:.83}),offset:.34,easing:"ease-in"},
      {transform:pose(dest),opacity:1,offset:.93},{transform:pose(dest),opacity:0}
    ],395,delay,()=>el.remove());
  }
  function move(meta,deal){
    if(!hand || reduced())return;
    // The game may have restored the previous horizontal scroll after bind.
    if(hand.rail.scrollLeft)hand.layout();
    const {slots,rail}=hand,old=meta.fanHand;
    const box=rail.getBoundingClientRect();
    const endTurn=meta.action==="end-turn";
    const visible=({x,w})=>x+w*.32>box.left && x-w*.32<box.right;
    if(endTurn && old?.size){
      const dest=endpoint("discardPile");
      const used=[...old.values()].filter(visible).reverse();
      used.forEach((leaf,i)=>discard(leaf,dest,i*37));
      pulse(dest,310+used.length*20);
      document.querySelector(".fan-table .round")?.classList.add("new-turn");
    }
    const start=endpoint("drawPile");
    const delay=endTurn && old?.size?312:deal?46:140;
    const list=slots.map(sample);
    const overflow=[];
    let dealt=0;
    for(const leaf of list){
      const prev=!deal && old?.get(leaf.slot.dataset.cardUid);
      if(!prev){
        if(visible(leaf))draw(start,leaf,delay+dealt++*83);
        else if(!deal)overflow.push(leaf);
        continue;
      }
      const dx=prev.x-leaf.x,dy=prev.y-leaf.y;
      if(abs(dx)+abs(dy)<1 || !visible(leaf))continue;
      animate(leaf.slot.querySelector(".fan-leaf"),[
        {transform:`translate(${dx}px,${dy}px) rotate(${prev.angle}deg) scale(${prev.scale})`,easing:"cubic-bezier(.18,.75,.27,1.08)"},
        {offset:1}
      ],289);
    }
    if(overflow.length){
      const step=min(hand.w*.88,box.width/(overflow.length+.3));
      const edge={x:box.right+8,y:box.top+hand.h*.56,scale:.18,angle:22};
      overflow.forEach((leaf,i)=>{
        const x=box.right-hand.w*.54-step*(overflow.length-1-i);
        const y=box.top+hand.h*.33;
        draw(start,leaf,delay+dealt++*83,{x,y,scale:.89,angle:(i-(overflow.length-1)/2)*8,edge});
      });
    }
    if(dealt){
      pulse(start,delay);
      sparks(start,"#acdfff",8,hand.w*.46,delay+50);
    }
  }
  function play(leaf,target,ms){
    if(reduced())return;
    leaf.sent=true;
    if(leaf.slot.isConnected)leaf.slot.classList.add("spent");
    const rect=target.getBoundingClientRect();
    let end={x:rect.x+rect.width*.5,y:rect.y+rect.height*.48};
    if(target.classList.contains("combat-character")){
      const spot=global.BattleCast?.readout(target.dataset.unit);
      const field=document.querySelector(".squad-stage")?.getBoundingClientRect();
      if(spot && field)end={x:field.left+spot[0]*field.width,y:field.top+(spot[1]+spot[2]*.44)*field.height};
    }
    const time=clamp(ms||255,214,355);
    const {el,face}=ghost(leaf,"cast");
    const ink=getComputedStyle(face).getPropertyValue("--tint");
    const mid=ribbon(leaf,end,ink,time);
    const dir=end.x>=leaf.x?1:-1;
    sparks({x:leaf.x,y:leaf.y-leaf.h*.23},ink,10,leaf.h*.48);
    sparks(mid,ink,10,leaf.h*.41,time*.49);
    animate(el,[
      {transform:pose(leaf),opacity:1},
      {transform:pose({...leaf,y:leaf.y-leaf.h*.20,angle:dir*5,scale:leaf.scale*1.04}),offset:.27,filter:`brightness(1.48) drop-shadow(0 0 9px ${ink})`},
      {transform:pose({...mid,angle:dir*21,scale:.48}),offset:.69,opacity:.85,filter:`brightness(2.7) drop-shadow(0 0 14px ${ink})`},
      {transform:pose({...end,angle:dir*35,scale:.035}),opacity:0}
    ],time,0,()=>el.remove());
  }
  global.FanHand={card,piles,switcher,bind,focus,clear,stop,capture,move,play,release};
})(globalThis);
