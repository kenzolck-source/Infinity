(function (global) {
  const core = global.MainGodCore;
  const hud = global.CombatHud;
  const fan = global.FanHand;
  const feedback = document.querySelector("#feedback");
  const active = new Map();
  const pool = [];
  const maxSurfaces = 9;
  let reduced = false;
  let drag = null;
  let messageTimer = 0;

  function clear() {
    cancelDrag();
    fan?.stop();
    hud.clear();
    for (const release of Array.from(active.values())) release();
    clearTimeout(messageTimer);
    feedback.replaceChildren();
    document.querySelectorAll(".cast-trail, .flight, .cut-in, .showpiece, .stat-float, .discard-trail, .tap-rune, .deck-farewell").forEach(el=>el.remove());
  }

  // Persist one set of motes across hand redraws. Animation stays on compositor transforms.
  function scene() {
    const board = document.querySelector(".screen-combat");
    const current = document.querySelector(".field-dust");
    if (reduced || !board) {
      current?.remove();
      return;
    }
    const seal = board.querySelector(".boss-seal");
    if (seal) seal.style.setProperty("--boss-time",-(performance.now()%9600)+"ms");
    const layer = current || document.createElement("div");
    layer.className = `field-dust ${board.querySelector(".charged")?"bright":board.querySelector(".boss-fight")?"scarlet":""}`;
    if (current) return;
    layer.setAttribute("aria-hidden","true");
    const count = global.innerWidth<=700 ? 14 : 34;
    for (let i=0;i<count;i++) {
      const particle = document.createElement("i");
      Object.assign(particle.style,{
        left:((73*i+9)%100)+"%", bottom:(12+i*47%45)+"%",
        animationDuration:(4.5+i%7)+"s", animationDelay:(-i*2.48)+"s"
      });
      layer.append(particle);
    }
    document.body.prepend(layer);
  }

  document.addEventListener("pointerdown", event=>{
    const action = event.target.closest?.("button:enabled,summary");
    if (!event.isPrimary || event.button!==0 || reduced || !action || action.closest("dialog,.hand-zone,.support-pick-list")) return;
    const ring = document.createElement("i");
    ring.className = "tap-rune";
    ring.setAttribute("aria-hidden","true");
    ring.style.left=event.clientX+"px";
    ring.style.top=event.clientY+"px";
    document.body.append(ring);
    removeOnEnd(ring,700);
  },{passive:true});

  function setReduced(value) {
    if (value !== reduced) clear();
    reduced = value;
    scene();
  }

  function cancelDrag() {
    if (!drag) return false;
    const current = drag;
    drag = null;
    clearTimeout(current.hold);
    current.abort.abort();
    current.card.classList.remove("drag-source");
    current.token?.remove();
    current.line?.remove();
    if (current.token || current.peeking) current.clearPreview();
    current.dock?.remove();
    current.armory?.classList.remove("moving-gear");
    current.target?.classList.remove("drag-over");
    if (current.card.hasPointerCapture(current.id)) current.card.releasePointerCapture(current.id);
    return true;
  }

  // On a phone the armory and party can be several screens apart. Bring the active slots to the finger.
  function gearDock(armory, y) {
    const slots = [...armory.querySelectorAll(".active-member[data-holder],.support-socket")];
    if (!slots.length || (global.innerWidth > 1000 && slots.every(slot=>{
      const r = slot.getBoundingClientRect();
      return r.top > -20 && r.bottom < global.innerHeight+20;
    }))) return;
    const dock = document.createElement("div");
    dock.className = "gear-dock" + (y < global.innerHeight*.5 ? " bottom" : "");
    dock.style.setProperty("--receivers",slots.length <= 5 ? slots.length : Math.ceil(slots.length/2));
    dock.setAttribute("aria-hidden","true");
    for (const slot of slots) {
      const chip = document.createElement("div");
      chip.className = "gear-recipient";
      chip.dataset.holder = slot.dataset.holder;
      chip.dataset.current = slot.dataset.current;
      const art = slot.querySelector("img").cloneNode();
      art.loading = "eager";
      const name = document.createElement("b");
      name.textContent = slot.dataset.label;
      chip.append(art,name);
      dock.append(chip);
    }
    document.body.append(dock);
    return dock;
  }

  // Keep native tap and keyboard activation. Only battle cards reserve sideways gestures for scrolling.
  function bindDrag(card, cast, preview, clearPreview, gearName = "") {
    const leaf = card.querySelector(".fan-face");
    let dragged = false;
    card.addEventListener("click",event=>{
      if (dragged && event.detail) {
        event.stopImmediatePropagation();
        event.preventDefault();
        dragged = false;
        if (leaf) { card.blur(); clearPreview(); }
      }
    },true);
    card.addEventListener("pointerdown",event=>{
      if (event.button !== 0 || !event.isPrimary) return;
      // The scrollable armory shelf uses tap to preview and confirm on touch.
      if (event.pointerType === "touch" && card.hasAttribute("data-tap-gear")) return;
      cancelDrag();
      dragged = false;
      const x = event.clientX, y = event.clientY;
      const abort = new AbortController();
      const options = { signal:abort.signal };
      const d = drag = {card,abort,id:event.pointerId,clearPreview};
      if (leaf && event.pointerType === "touch") {
        d.hold = global.setTimeout(()=>{
          if (drag !== d || !card.isConnected || d.token) return;
          d.peeking = true;
          preview();
        },300);
      }
      const findUnit = e => {
        const under = document.elementFromPoint(e.clientX,e.clientY);
        if (!gearName) return under?.closest(".enemy-unit:enabled");
        const receiver = under?.closest("[data-holder]");
        return receiver?.dataset.current !== card.dataset.gear ? receiver : null;
      };
      global.addEventListener("pointermove",e=>{
        if (e.pointerId !== d.id) return;
        if (!dragged) {
          if (d.hold && Math.hypot(e.clientX-x,e.clientY-y)>=8) clearTimeout(d.hold);
          if (gearName ? Math.hypot(e.clientX-x,e.clientY-y)<9 :
              e.clientY > y - 9 || (e.pointerType === "touch" && Math.abs(e.clientX-x) > y-e.clientY)) return;
          card.setPointerCapture(d.id);
          dragged = true;
          clearPreview();
          card.classList.add("drag-source");
          d.token = document.createElement("div");
          d.token.className = "cast-trail";
          if (leaf) {
            d.token.classList.add("fan-token");
            d.token.append(leaf.cloneNode(true));
          } else {
            const name = document.createElement("strong");
            name.textContent = gearName || card.querySelector("strong").textContent;
            d.token.append(card.querySelector("[data-drag-art],img").cloneNode(),name);
          }
          d.token.setAttribute("aria-hidden","true");
          if (gearName) {
            d.token.classList.add("gear-trail");
            d.armory = card.closest(".equipment-console");
            d.armory.classList.add("moving-gear");
            d.dock = gearDock(d.armory,y);
          }
          document.body.append(d.token);
          if (!reduced) {
            d.line = document.createElementNS("http://www.w3.org/2000/svg","svg");
            d.line.classList.add("aim-line");
            if (gearName) d.line.classList.add("fit-line");
            d.line.setAttribute("aria-hidden","true");
            d.line.innerHTML = '<path class="aim-edge"/><path class="aim-thread"/><path class="aim-runner"/><g><circle r="23"/><circle r="15"/><path d="M0 -32v16M0 32v-16M-32 0h16M32 0h-16"/></g>';
            document.body.append(d.line);
          }
        }
        const dx = e.clientX-x, dy = e.clientY-y;
        const bow = Math.max(-94,Math.min(94, -dx*.22 + (dx < 0 ? 35 : -35)));
        if (d.line) {
          const curve = `M${x} ${y} Q${x+dx*.5+bow} ${y+dy*.68} ${e.clientX} ${e.clientY}`;
          for (const path of d.line.querySelectorAll(":scope > path")) path.setAttribute("d",curve);
          d.line.querySelector("g").setAttribute("transform",`translate(${e.clientX} ${e.clientY})`);
        }
        d.token.style.transform = gearName ?
          `translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,${e.clientY<140?"25%":"-126%"}) rotate(-5deg)` :
          `translate3d(${x+dx*.24+bow*.39}px,${y+dy*.24}px,0) translate(-50%,-50%) rotate(${dx*.016}deg)`;
        const unit = findUnit(e);
        if (unit !== d.target) {
          d.target?.classList.remove("drag-over");
          d.target = unit;
          unit?.classList.add("drag-over");
          d.line?.classList.toggle("locked", Boolean(unit));
          if (unit) preview(gearName ? unit.dataset.holder : unit.dataset.enemyId);
          else clearPreview();
        }
      },options);
      global.addEventListener("pointerup",e=>{
        if (e.pointerId !== d.id) return;
        if (d.peeking && !dragged) {
          dragged = true;
          cancelDrag();
          return;
        }
        const target = dragged && findUnit(e);
        const inArena = dragged && document.elementFromPoint(e.clientX,e.clientY)?.closest(".combat-stage");
        const canPlay = target || (inArena && !card.classList.contains("attack"));
        if (leaf && canPlay) fan.release(card,d.token);
        cancelDrag();
        if (gearName) {
          if (target) cast(target.dataset.holder);
        } else if (canPlay) cast(target?.dataset.enemyId);
      },options);
      global.addEventListener("pointercancel",cancelDrag,options);
      global.addEventListener("blur",cancelDrag,options);
    });
  }

  function capture(app,state,meta) {
    cancelDrag();
    for (const [canvas,release] of active) if (!canvas.isConnected) release();
    if (!reduced && ["remove-curse","remove-deck-card"].includes(meta.action)) {
      const card = app.querySelector(".deck-row.extracting");
      if (card) meta.removal = {rect:card.getBoundingClientRect(),art:card.querySelector("img")};
    }
    if (state.screen !== "combat" || reduced || !["play-card","end-turn","resonate"].includes(meta.action)) return null;
    const cards = Array.from(app.querySelectorAll(".hand-zone .skill-card"));
    if (fan && app.querySelector(".fan-rail")) meta.fanHand = fan.capture();
    else meta.oldHand = new Map(cards.map(el=>[el.dataset.cardUid,{
      rect:el.getBoundingClientRect(), img:meta.action==="end-turn" ? el.querySelector("img").cloneNode() : null
    }]));
    if (meta.action !== "play-card") return null;
    const source = cards.find(el=>el.dataset.cardUid === meta.cardUid);
    if (!source) return null;
    const img = source.querySelector("img");
    const instance = state.hand.find(c=>c.uid===meta.cardUid);
    const owner = state.party.find(m=>m.id===instance?.ownerId);
    const portrait = owner && Array.from(app.querySelectorAll(".combat-character"))
      .find(el=>el.dataset.unit===owner.id)?.querySelector("img")?.cloneNode();
    const leaf=meta.fanHand?.get(meta.cardUid);
    return { image:img.cloneNode(), rect:leaf?.rect || img.getBoundingClientRect(), leaf, owner, portrait, card:core.effectiveCard(instance) };
  }

  function finish(app, before, prev, next, delay=0, animated=false) {
    if (reduced || prev.screen !== "combat" || next.screen === "combat") return false;
    if (prev.practice && next.screen === "hub") return false;
    const hits = core.getActionEvents(next);
    const lost = next.screen === "defeat";
    const units = app.querySelectorAll(lost ? ".combat-character:not(.down)" : ".enemy-unit:not(.down)");
    if (!units.length) return false;
    if (delay) {
      if(before?.leaf)castCard(before,units[0],delay);
      global.setTimeout(()=>finish(app,before,prev,next,0,animated),delay);
      return true;
    }
    app.querySelectorAll(".forecast-badge").forEach(badge=>badge.remove());
    // This beat deliberately keeps the old board on screen. Update the visible and accessible
    // values now, even though the committed next state may already have discarded its enemies.
    const byUid = new Map(Array.from(app.querySelectorAll("[data-unit]"), el=>[el.dataset.unit,el]));
    for (const hit of hits) {
      if (!animated && hit.attackerUid) flight(byUid.get(hit.attackerUid),byUid.get(hit.characterId),"counter");
    }
    for (const unit of units) {
      const received = hits.filter(hit => (hit.enemyUid || hit.characterId) === unit.dataset.unit);
      const damage = received.reduce((sum,hit) => sum+hit.loss,0);
      const pierce = received.some(hit=>hit.pierce);
      const source = received.filter(hit=>hit.loss).at(-1)?.source;
      const finisher = { "燃燒":"fire","中毒":"venom","反擊":"breach","裂空":"breach" }[source];
      unit.classList.remove("lethal");
      unit.classList.add("heavy-hit", "finishing");
      const health = unit.querySelector(".hp");
      if (health) {
        const maxHp=Number(health.getAttribute("aria-valuemax"));
        const hp=Number(health.getAttribute("aria-valuenow"));
        health.setAttribute("aria-valuenow","0");
        health.querySelector(".meter-label strong").textContent = "0/"+health.getAttribute("aria-valuemax");
        health.querySelector(".meter-track").style.removeProperty("--preview");
        health.querySelector(".meter-track span").style.width = "0%";
        hud.health(unit,{hp,maxHp},{hp:0,maxHp});
      }
      const result = lost ? "倒下" : finisher ? source+"擊破" : "擊破";
      hud.impact(unit, damage ? `−${damage}` : result, "loss", damage ? result : "",true);
      emit(unit,lost ? "hurt" : finisher || strikeStyle(before?.card,pierce),true,true);
      if (source === "裂空") flight(app.querySelector('[data-action="resonate"][data-id="pierce"]'),unit,"pierce");
      if (source === "反擊") flight(app.querySelector(".party-combat"),unit,"aegis");
    }
    castCard(before, units[0]);
    cutIn(before,next);
    app.querySelector(".combat-layout")?.classList.add("final-blow");
    return true;
  }

  function announce(title, subtitle = "") {
    clearTimeout(messageTimer);
    const note = document.createElement("div");
    note.className = "battle-notice";
    const heading = document.createElement("strong");
    heading.textContent = title;
    note.append(heading);
    if (subtitle) {
      const p = document.createElement("span");
      p.textContent = subtitle;
      note.append(p);
    }
    feedback.replaceChildren(note);
    messageTimer = setTimeout(()=>note.remove(),subtitle ? 2450 : 1450);
  }

  function castCard(before, target, delay) {
    if (!before || !target || reduced) return;
    if (before.leaf) {
      if (!before.leaf.sent) fan.play(before.leaf,target,delay);
      return;
    }
    const {rect} = before;
    const image = before.image.cloneNode();
    const end = target.getBoundingClientRect();
    const dx = end.x+end.width/2-rect.x-rect.width/2;
    const dy = end.y+end.height/2-rect.y-rect.height/2;
    image.className = "cast-trail flying";
    Object.assign(image.style, {left:`${rect.x}px`, top:`${rect.y}px`, width:`${rect.width}px`, height:`${rect.height}px`});
    document.body.append(image);
    const animation = image.animate([
      { transform:"scale(1)",opacity:.82 },
      { transform:`translate(${dx*.24}px,${dy*.55}px) rotate(-8deg) scale(1.08)`,opacity:.75,offset:.48 },
      { transform:`translate(${dx}px,${dy}px) rotate(12deg) scale(.14)`,opacity:0 }
    ],{duration:240,easing:"cubic-bezier(.2,.55,.55,1)",fill:"forwards"});
    animation.onfinish = animation.oncancel = () => image.remove();
  }

  function removeOnEnd(element, delay) {
    const timeout = setTimeout(()=>element.remove(),delay);
    element.addEventListener("animationend", event=>{
      if (event.target !== element) return;
      clearTimeout(timeout);
      element.remove();
    });
  }

  function cutIn(before, next) {
    if (reduced || !before?.owner || !before.card) return false;
    document.querySelector(".cut-in")?.remove();
    if (before.moviePlayed) return true;
    const strip = document.createElement("div");
    strip.className = `cut-in ${before.card.type}`;
    strip.setAttribute("aria-hidden","true");
    const image = before.portrait || before.image.cloneNode();
    image.className = "skill-rush";
    const name = document.createElement("strong");
    name.textContent = before.card.name;
    const line = document.createElement("small");
    line.textContent = `${before.owner.name}　／　專屬技${next.combatFlags.resonance >= 3 ? "　·　共鳴已滿" : ""}`;
    strip.append(image,line,name);
    document.body.append(strip);
    removeOnEnd(strip,1300);
    return true;
  }

  // Endpoints follow the layout, including the vertical stack on a phone.
  function flight(from, to, kind, delay=0) {
    if (delay>0) {
      setTimeout(()=>{ if (from?.isConnected && to?.isConnected) flight(from,to,kind); },delay);
      return;
    }
    if (!from || !to || reduced || document.querySelectorAll(".flight").length >= 9) return;
    const start = from.getBoundingClientRect(), end = to.getBoundingClientRect();
    const x = start.x+start.width*.5, y = start.y+start.height*.48;
    const dx = end.x+end.width*.5-x, dy = end.y+end.height*.45-y;
    const el = document.createElement("div");
    el.className = `flight ${kind}`;
    Object.assign(el.style, {left:`${x}px`,top:`${y}px`,width:`${Math.hypot(dx,dy)}px`,rotate:`${Math.atan2(dy,dx)}rad`});
    document.body.append(el);
    removeOnEnd(el,600);
  }

  function strikeStyle(card, pierce) {
    if (card?.burnAll || card?.burnTarget) return "fire";
    if (card?.poisonAll || card?.poisonTarget) return "venom";
    if (card && /snip|rifle|bullet|shot|gun|suppressive-fire|focus-fire|hawkeye/.test(card.id)) return "scope";
    return pierce ? "breach" : "slash";
  }

  // A lethal impact scatters small fragments sampled directly from this enemy's art.
  function fracture(art, width, height) {
    if (!art?.naturalWidth) return null;
    const size = Math.min(width,height);
    const ratio = Math.min(art.naturalWidth/width,art.naturalHeight/height);
    const pieces = Array.from({length:global.innerWidth<720?10:18},(_,index)=>{
      const angle = index*2.39996;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const radius = size*(.05+Math.random()*.26);
      const length = size*(.034+Math.random()*.08);
      const speed = size*(.18+Math.random()*.38);
      return {x:dx*radius,y:dy*radius,dx:dx*speed,dy:dy*speed-size*.35,spin:(Math.random()-.5)*15,length,angle};
    });
    return (ctx,t) => {
      const u = Math.min(1,Math.max(0,(t-.12)/.8));
      if (u===0 || u===1) return;
      ctx.save();
      ctx.globalCompositeOperation="source-over";
      ctx.globalAlpha=Math.min(1,7*u)*(1-u*u);
      ctx.lineWidth=1;
      ctx.strokeStyle="#ffe6adcb";
      for (const p of pieces) {
        const l = p.length;
        ctx.save();
        ctx.translate(p.x+p.dx*u,p.y+p.dy*u+height*.52*u*u);
        ctx.rotate(p.angle+p.spin*u);
        ctx.scale(.5+.5*Math.abs(Math.cos(p.spin*u)),1);
        ctx.beginPath();
        ctx.moveTo(-l,-.7*l);
        ctx.lineTo(.22*l,.8*l);
        ctx.lineTo(.85*l,-.36*l);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(art,art.naturalWidth/2+(p.x-l)*ratio,art.naturalHeight*.45+(p.y-l)*ratio,2*l*ratio,2*l*ratio,-l,-l,2*l,2*l);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // Animate the old hand independently of the new, already playable one.
  function moveHand(app, meta) {
    if (!meta.oldHand || reduced) return;
    if (meta.action==="end-turn") {
      const pile = app.querySelector('[data-page="discardPile"]').getBoundingClientRect();
      const rail = app.querySelector(".hand-card-grid").getBoundingClientRect();
      let index = 0;
      for (const {rect,img} of meta.oldHand.values()) {
        if (rect.right<=rail.left || rect.left>=rail.right || index>=8) continue;
        const dx=pile.x+pile.width*.5-rect.x-rect.width*.5;
        const dy=pile.y+pile.height*.5-rect.y-rect.height*.5;
        img.className="discard-trail";
        img.alt="";
        Object.assign(img.style,{left:rect.x+"px",top:rect.y+"px",width:rect.width+"px",height:rect.height+"px"});
        document.body.append(img);
        const flight = img.animate([
          {transform:"translate(0,0) rotateY(0) scale(1)",opacity:.6},
          {transform:`translate(${dx*.42}px,${dy*.28}px) rotateY(106deg) rotate(12deg) scale(.53)`,opacity:.38,offset:.43},
          {transform:`translate(${dx}px,${dy}px) rotateY(175deg) rotate(-19deg) scale(.07)`,opacity:0}
        ],{duration:336,delay:22*index++,easing:"ease-in",fill:"both"});
        flight.onfinish = flight.oncancel = ()=>img.remove();
      }
      app.querySelector(".round")?.classList.add("new-turn");
      return;
    }
    for (const el of app.querySelectorAll(".hand-zone .skill-card")) {
      const old = meta.oldHand.get(el.dataset.cardUid)?.rect;
      if (!old) continue;
      const rect = el.getBoundingClientRect();
      const dx = old.x+old.width/2-rect.x-rect.width/2;
      if (Math.abs(dx)<1 || Math.abs(dx)>global.innerWidth*.62) continue;
      el.animate([{translate:`${dx}px 0`},{translate:"0 0"}],{duration:230,easing:"cubic-bezier(.16,.77,.27,1)"});
    }
  }

  // Local surfaces bound overdraw, including a full party struck by a group attack.
  const colors = { slash:"#ffb060", scope:"#ffd497", breach:"#ffe39a", hurt:"#ff6545", guard:"#6cdcff", heal:"#62ffc0", hex:"#c497ff", venom:"#a2ff6a", fire:"#ff692d" };

  function emit(unit, style, strong = false, lethal = false) {
    if (reduced || !unit || active.size >= maxSurfaces) return;
    const canvas = pool.pop() || document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    unit=hud.surface(unit);
    canvas.className = "impact-fx";
    canvas.setAttribute("aria-hidden","true");
    const width = Math.max(1,unit.clientWidth), height = Math.max(1,unit.clientHeight);
    const ratio = Math.min(global.devicePixelRatio || 1,1.5,480/Math.max(width,height));
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,width*ratio*.5,height*ratio*.46);
    const color = colors[style];
    const radius = Math.min(width,height)*.5;
    const scatter = lethal && !unit.querySelector(".creature-stage[data-active]") && fracture(unit.querySelector(".enemy-art,.discarded-art"),width,height);
    const cut = ["slash","breach","hurt"].includes(style);
    const count = global.innerWidth < 720 ? 10 : strong ? 26 : 16;
    const sparks = Array.from({length:count},(_,i)=>({
      angle:i*2.39996 + Math.random()*.5, speed:.42+Math.random()*.9,
      size:1+Math.random()*2.3, gravity:style === "heal" || style === "fire" ? -1 : 1
    }));
    unit.append(canvas);
    let frameId;
    function release() {
      if (!active.delete(canvas)) return;
      cancelAnimationFrame(frameId);
      canvas.remove();
      if(unit.classList.contains("hud-contact"))unit.remove();
      pool.push(canvas);
    }
    active.set(canvas, release);
    const start = performance.now();
    const duration = strong ? 780 : 620;
    function frame(now) {
      const t = Math.max(0,(now-start)/duration);
      if (!canvas.isConnected || t >= 1) return release();
      ctx.clearRect(-width/2,-height/2,width,height*1.1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const impulse = Math.min(1,t*8);
      const decay = 1-Math.max(0,t-.14)/.86;
      const r = radius*(.14+.72*(1-(1-t)**4));
      const glow = ctx.createRadialGradient(0,0,0,0,0,r*1.6);
      glow.addColorStop(0,`${color}ef`);
      glow.addColorStop(.28,`${color}70`);
      glow.addColorStop(1,`${color}00`);
      ctx.globalAlpha = impulse*decay**3;
      ctx.fillStyle = glow;
      ctx.fillRect(-width/2,-height/2,width,height);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = Math.max(1,radius*.04*decay);
      ctx.globalAlpha = decay**2;
      ctx.beginPath();
      if (style === "scope") {
        ctx.save();
        ctx.rotate(-.42*(1-t)**5);
        const focus = radius*(.18+.72*(1-t)**10);
        ctx.lineWidth = Math.max(1,radius*.017);
        ctx.globalAlpha = Math.min(1,t*10)*decay;
        for (let i=0;i<4;i++) {
          ctx.moveTo(focus*.32,0);
          ctx.lineTo(radius*1.5,0);
          ctx.moveTo(focus*.75,-3);
          ctx.lineTo(focus*.75,3);
          ctx.rotate(Math.PI/2);
        }
        ctx.moveTo(focus,0);
        ctx.arc(0,0,focus,0,2*Math.PI);
        ctx.moveTo(focus*.8,0);
        ctx.arc(0,0,focus*.8,0,2*Math.PI);
        ctx.stroke();
        ctx.restore();
        ctx.beginPath();
        ctx.rotate(-.12);
        ctx.moveTo(-width,-.4*radius);
        ctx.lineTo(0,0);
        ctx.lineTo(width,.4*radius);
      } else if (style === "guard") {
        for(let i=0;i<6;i++) ctx.lineTo(Math.sin(i*Math.PI/3)*r,Math.cos(i*Math.PI/3)*r);
        ctx.closePath();
      } else if (style === "heal") {
        for (let i=0;i<4;i++) {
          ctx.lineTo(-.22*r,-.22*r);
          ctx.lineTo(-.22*r,-r);
          ctx.lineTo(.22*r,-r);
          ctx.rotate(Math.PI/2);
        }
        ctx.closePath();
      } else ctx.arc(0,0,r,0,2*Math.PI);
      ctx.stroke();
      if (cut) {
        ctx.save();
        ctx.rotate(style === "breach" ? -1.45 : style === "hurt" ? .51 : -.66);
        for(let i=0;i<(strong?2:1);i++) {
          const span = Math.hypot(width,height)*.58;
          const x = span*(2*impulse-1);
          const thick = radius*(.025+impulse*.04)*decay**5;
          ctx.beginPath();
          ctx.moveTo(-span,0);
          ctx.quadraticCurveTo(0,-thick*3,x,0);
          ctx.quadraticCurveTo(0,thick,-span,0);
          ctx.fillStyle = "#fffaeb";
          ctx.shadowColor = color;
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.rotate(1.32);
        }
        ctx.restore();
      }
      const progress = Math.max(0,(t-.1)/.9);
      ctx.globalAlpha = Math.min(1,progress*10)*decay;
      for(const s of sparks) {
        const d = (1-(1-progress)**3)*s.speed*radius;
        const x = Math.cos(s.angle)*d;
        const y = Math.sin(s.angle)*d+s.gravity*progress**2*radius*.68;
        const length = radius*decay*.18;
        if (style==="fire" || style==="venom") {
          ctx.beginPath();
          ctx.ellipse(x,y,s.size*decay*2,s.size*decay*(style==="fire"?6:2),s.angle*.07,0,Math.PI*2);
          if (style==="fire") ctx.fill();
          else {ctx.lineWidth=1.6;ctx.stroke();}
          continue;
        }
        ctx.lineWidth = s.size*decay;
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(x-Math.cos(s.angle)*length,y-Math.sin(s.angle)*length);
        ctx.stroke();
      }
      if (scatter) scatter(ctx,t);
      ctx.restore();
      frameId = requestAnimationFrame(frame);
    }
    frameId = requestAnimationFrame(frame);
  }

  function play(app, before, prev, next, meta) {
    if (prev.screen !== next.screen) {
      clearTimeout(messageTimer);
      feedback.replaceChildren();
      document.querySelector(".cut-in")?.remove();
    }
    document.querySelector(".showpiece")?.remove();
    for (const el of app.querySelectorAll("[data-count]")) {
      const key = el.dataset.count;
      countUp(el,prev[key],next[key]);
    }
    if (meta.gift) reveal(meta.gift,prev,next);
    if (["remove-curse","remove-deck-card"].includes(meta.action) && next.deck.length < prev.deck.length) {
      const removed = prev.deck.find(e=>e.instanceId===meta.deckId);
      const curse = meta.action==="remove-curse";
      announce(`${curse?"已淨化":"已移除"} · ${core.effectiveCard(removed).name}`,`−${prev.rewardPoints-next.rewardPoints} 點　·　剩餘 ${next.deck.length} 張`);
      if (meta.removal) {
        const {rect,art} = meta.removal;
        const tile = document.createElement("div");
        tile.className = "deck-farewell";
        tile.setAttribute("aria-hidden","true");
        Object.assign(tile.style,{left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px"});
        art.className = "discarded-art";
        tile.append(art);
        document.body.append(tile);
        emit(tile,curse?"hex":"breach",true,true);
        removeOnEnd(tile,1100);
      }
    }
    if (meta.action==="assign-equipment") {
      const from = Array.from(app.querySelectorAll("[data-gear]")).find(el=>el.dataset.gear===meta.instanceId);
      const recipient = Array.from(app.querySelectorAll("[data-holder]")).find(el=>el.dataset.holder===meta.destination);
      if (recipient) {
        const bounds = recipient.getBoundingClientRect();
        const visible = bounds.bottom>0 && bounds.top < global.innerHeight;
        if (visible && !reduced) {
          flight(from,recipient,"aegis");
          recipient.classList.add("infusing");
          emit(recipient,"guard");
        } else if (!meta.gift) announce(recipient.dataset.label + " · 已裝備",from?.dataset.name);
      }
    }
    if (["buy-custom-stat","set-custom-mutation","set-custom-tag-slot","set-custom-support-equipment"].includes(meta.action)) {
      strengthen(app,prev,next,meta);
    }
    if (["hub-tab","practice","practice-hub","reroll-custom-tags"].includes(meta.action) || prev.screen !== next.screen && ["recruit","map","camp","treasure"].includes(next.screen)) {
      deal(app);
    }
    if (prev.screen === "combat" && !prev.practice && !["combat","reward","boss-reward"].includes(next.screen)) {
      const victory = next.screen !== "defeat";
      const earned = next.rewardPoints-prev.rewardPoints;
      announce(victory ? "戰鬥勝利" : "戰線崩潰",`第 ${prev.turn} 回合${earned>0 ? ` · 獎勵點 +${earned}` : ""}`);
    }
    if (next.screen === "hub" && ["boss-reward","combat"].includes(prev.screen)) {
      const last = next.campaign.history[0];
      const reward = core.contracts.find(c=>c.id===last?.contractId)?.prize;
      if (last) {
        const prize = reduced && meta.gift ? ` · ${meta.gift.title}` : "";
        announce(`${core.scenariosById[last.scenarioId].name} · 通關${prize}`,`${last.turns} 回合 · ${last.damage} 傷害${reward ? ` · 契約加賞 ${reward}` : ""}`);
      }
    }
    if (next.screen !== "combat") return;
    hud.energy(app,before,prev,next,meta);
    moveHand(app,meta);
    const find = uid => Array.from(app.querySelectorAll("[data-unit]")).find(el=>el.dataset.unit === uid);
    const newBattle = prev.screen !== "combat" || meta.action === "formation-trial";
    const isDeal = newBattle || prev.turn !== next.turn;
    if (!reduced && app.querySelector(".fan-rail")) {
      if (isDeal || meta.fanHand) fan.move(meta,isDeal);
    } else if (!reduced) {
      app.querySelectorAll(".hand-zone .skill-card").forEach((card,i)=>{
        if (!isDeal && prev.hand.some(item=>item.uid===card.dataset.cardUid)) return;
        card.style.setProperty("--deal-delay",`${(meta.action==="end-turn"?140:0)+Math.min(i,7)*42}ms`);
        card.classList.add("dealt");
        card.onanimationend = e => { if (e.target === card) card.classList.remove("dealt"); };
      });
    }
    if (newBattle) {
      const node = next.run?.map?.layers[next.run.currentLayer]?.find(n=>n.id===next.run.currentNodeId);
      const approach = core.routeApproach(next.run,node);
      if (app.querySelector(".boss-fight")) announce("強敵來襲", core.encountersById[next.activeEncounterId].name);
      else if (approach && approach.id !== "normal") announce(approach.name, approach.text);
      app.querySelector(".boss-seal")?.classList.add("unsealing");
      if (!reduced) app.querySelectorAll(".enemy-unit").forEach((unit,i)=>{
        unit.style.setProperty("--arrival-delay", `${i*70}ms`);
        unit.classList.add("revealed");
      });
      return;
    }
    const hits = core.getActionEvents(next);
    const target = hits.find(hit=>hit.enemyUid)?.enemyUid;
    castCard(before,find(target || before?.owner?.id || next.party.find(m=>m.active && m.hp>0)?.id),meta.strike || meta.contact);
    const special = cutIn(before,next);
    if (!reduced) {
      if (meta.action==="select-target" && next.selectedTargetId!==prev.selectedTargetId) find(next.selectedTargetId)?.classList.add("acquired");
      if (before?.owner) find(before.owner.id)?.classList.add("casting");
      if (!meta.liveParty) for (const hit of hits) if (hit.attackerUid) flight(find(hit.attackerUid),find(hit.characterId),"counter",(meta.contact || 0)-165);
      if (next.combatFlags.resonance > prev.combatFlags.resonance) {
        app.querySelector(".resonance-title .lit:last-of-type, .resonance-title .lit:not(:has(+ .lit))")?.classList.add("ignited");
      }
    }
    if (meta.action === "resonate") {
      document.querySelector(".cut-in")?.remove();
      const from = app.querySelector(`[data-action=resonate][data-id="${meta.id}"]`);
      if (meta.id === "pierce") flight(from, find(target),"pierce");
      if (meta.id === "aegis") core.getAliveActiveParty(next).forEach(m=>flight(from,find(m.id),"aegis"));
      announce(`共鳴 · ${core.resonanceActions.find(c=>c.id===meta.id).name}`);
    }
    else if (!special && next.combatFlags.resonance === core.resonanceLimit && prev.combatFlags.resonance !== core.resonanceLimit) {
      announce("共鳴已滿","可發動裂空、結界或超頻");
    }
    for (const entity of [...next.activeEnemies,...core.getActiveParty(next)]) {
      const foe = Boolean(entity.enemyId);
      const uid = foe ? entity.uid : entity.id;
      const unit = find(uid);
      const old = foe ? prev.activeEnemies.find(e=>e.uid===uid) : prev.party.find(e=>e.id===uid);
      if (!unit || !old) continue;
      const received = hits.filter(h=>(h.enemyUid || h.characterId) === uid);
      const contactTime=foe ? meta.contacts?.get(uid) :
        Math.max(0,...received.map(hit=>meta.contacts?.get(hit.attackerUid)||0));
      const delay=meta.contact && (!foe || received.some(h=>h.source==="反擊") || entity.block>old.block) ?
        contactTime||meta.contact : (meta.strike || 0);
      const loss = received.reduce((sum,h)=>sum+h.loss,0);
      // Enemies lunge at staggered times. Hits sharing the same contact stay
      // together, but a second attacker gets its own number and HP notch.
      const contacts = new Map();
      for (const hit of received) {
        const at = !reduced && !foe ? meta.contacts?.get(hit.attackerUid) ?? delay : delay;
        if(!contacts.has(at))contacts.set(at,{delay:at,hits:[],loss:0,absorbed:0});
        const group=contacts.get(at);
        group.hits.push(hit);
        group.loss+=hit.loss||0;
        group.absorbed+=hit.absorbed||0;
      }
      const beats=Array.from(contacts.values()).sort((a,b)=>a.delay-b.delay);
      if(!beats.length){
        // Let a lunging swordsman return to the team before granting armour.
        const home=meta.strike && before?.owner?.id===uid && !foe && entity.block>old.block;
        beats.push({delay:home?delay+420:delay,hits:[],loss:0,absorbed:0});
      }
      const wounds=beats.filter(beat=>beat.loss>0);
      hud.health(unit,old,entity,delay,old.hp-entity.hp===loss?wounds:[]);
      const phase = !old.phaseTwoTriggered && entity.phaseTwoTriggered;
      if (!reduced && foe && (loss || phase)) {
        const seal = app.querySelector(".boss-seal");
        if (seal && phase) seal.classList.add("unsealing");
        else if (seal) {
          for (const arc of seal.querySelectorAll(".seal-life")) {
            arc.animate([{strokeDasharray:`${old.hp/old.maxHp*100} 100`},
              {strokeDasharray:arc.getAttribute("stroke-dasharray")}],{duration:460,easing:"ease-out"});
          }
          seal.animate([{scale:1.045,color:"#fff3bb"},{scale:1}],{duration:400,easing:"ease-out"});
        }
      }
      const guard = entity.block-old.block;
      const heal = entity.hp-old.hp+loss;
      const statuses = [["burn","燃燒","fire"],["poison","中毒","venom"],["weak","虛弱","hex"],["stun","封鎖","hex"]];
      const gained = statuses.find(([k])=>entity[k]>old[k]);
      const dot = received.find(h=>["燃燒","中毒","崩潰","反擊"].includes(h.source))?.source;
      function contact({hits,loss,absorbed},last) {
        if (!unit.isConnected) return;
        if (dot === "反擊") flight(app.querySelector(".party-combat"),unit,"aegis");
        const lethal=last && entity.hp===0;
        const critical = loss >= 20 || phase || lethal || meta.action === "resonate";
        if (phase) announce("第二階段",entity.name);
        if (loss > 0) {
          const pierce = hits.some(h=>h.pierce);
          const word = phase ? "變身" : absorbed && !entity.block ? "破甲" : dot || (pierce ? "穿甲" : gained?.[1]) || "";
          hud.impact(unit,`−${loss}`,"loss",word,critical);
          emit(unit, dot === "燃燒" ? "fire" : dot === "中毒" ? "venom" : !foe ? "hurt" : strikeStyle(before?.card,pierce),critical,lethal);
          if(!reduced) unit.classList.add(critical ? "heavy-hit" : "hit");
        } else if (absorbed || hits.some(h=>h.evade)) {
          emit(unit,"guard");
          hud.impact(unit,absorbed ? `格擋 ${absorbed}` : "閃避","shield");
        } else if (gained) {
          emit(unit,gained[2]);
          hud.impact(unit,gained[1],"status");
        } else if (heal > 0 || guard > 0) {
          const hp = heal > 0;
          hud.impact(unit,`+${hp?heal:guard}`,hp ? "healing" : "shield",hp && guard>0 ? `護甲 +${guard}` : "");
          emit(unit,hp ? "heal" : "guard");
        } else if (entity.stress !== old.stress && !foe) {
          const diff = entity.stress-old.stress;
          hud.impact(unit,`壓力 ${diff>0 ? "+" : ""}${diff}`,diff>0 ? "status" : "healing");
        }
      }
      beats.forEach((beat,i)=>{
        const last=i===beats.length-1;
        if(beat.delay)setTimeout(()=>contact(beat,last),beat.delay);
        else contact(beat,last);
      });
    }
  }

  function countUp(el, from, to) {
    if (!el || reduced || !Number.isFinite(from) || !Number.isFinite(to) || from === to) return;
    const start = performance.now();
    const token=el.closest(".prize");
    const format=n=>token?n.toLocaleString("en-US"):String(n);
    el.textContent = format(from);
    el.classList.add("counting");
    if (token) {
      token.classList.add(to>from?"prize-gain":"prize-spend");
      const delta=document.createElement("i");
      delta.className="prize-delta";
      delta.setAttribute("aria-hidden","true");
      delta.textContent=(to>from?"+":"−")+format(Math.abs(to-from));
      token.append(delta);
      setTimeout(()=>{
        token.classList.remove("prize-gain","prize-spend");
        delta.remove();
      },1200);
    }
    const tick = now => {
      if (!el.isConnected) return;
      const t = reduced ? 1 : Math.min(1,Math.max(0,now-start)/560);
      el.textContent = format(Math.round(from + (to-from)*(1-(1-t)**3)));
      if (t < 1) requestAnimationFrame(tick);
      else el.classList.remove("counting");
    };
    requestAnimationFrame(tick);
  }

  function reveal(gift, prev, next) {
    const cost = prev.rewardPoints - next.rewardPoints;
    const side = prev.sideStories - next.sideStories;
    const token = prev.upgradeTokens - next.upgradeTokens;
    // Automatic repairs at the end of a run are not the price of a prize.
    const expense = prev.screen === "boss-reward" ? "" : [cost > 0 && `−${cost} 點`,side > 0 && `−${side} 支線`,token>0 && `−${token} 強化券`].filter(Boolean).join("　");
    if (reduced && !gift.frame) return announce(`${gift.caption} · ${gift.title}`, [gift.detail,expense].filter(Boolean).join("　"));
    const center = document.createElement("aside");
    center.setAttribute("role","status");
    center.className = `showpiece${gift.upgrade ? " gold" : ""}${gift.frame ? " signature-reveal" : ""}`;
    const r = gift.rect;
    if (r && r.width && r.height) {
      center.style.setProperty("--start-x",`${r.left+(r.width-global.innerWidth)/2}px`);
      center.style.setProperty("--start-y",`${r.top+(r.height-global.innerHeight)/2}px`);
    }
    const art = global.MainGodArt?.resolve(gift.art) || gift.art;
    center.innerHTML = `<div class="forge-halo" aria-hidden="true"><div></div></div>
      <figure>${gift.frame || `<div class="forge-art"><img alt=""${global.MainGodArt?.framing(art) || ""}></div>`}
      <figcaption><small></small><strong></strong><p></p><em></em></figcaption></figure>`;
    if (!gift.frame) center.querySelector("img").src = art;
    center.querySelector("small").textContent = gift.caption;
    center.querySelector("strong").textContent = gift.title;
    center.querySelector("p").textContent = gift.detail;
    center.querySelector("em").textContent = expense;
    center.querySelector("figure").addEventListener("click",()=>center.remove());
    const circle = center.querySelector(".forge-halo");
    for (let i=0;i<20;i++) {
      const spark = document.createElement("i");
      spark.style.setProperty("--angle",`${i*18}deg`);
      spark.style.setProperty("--distance",`${27+(i*13)%21}%`);
      spark.style.setProperty("--delay",`${(i*43)%280}ms`);
      circle.append(spark);
    }
    document.body.append(center);
    removeOnEnd(center,2400);
  }

  // Reflect the change in the saved build even when upgrades are chained rapidly.
  function strengthen(app, prev, next, meta) {
    const portrait = app.querySelector(".growth-identity-panel");
    if (!portrait) return;
    const old = prev.playerGrowth, live = next.playerGrowth;
    let anchor;
    if (meta.action === "buy-custom-stat") {
      const id = meta.statId;
      const a = old.stats[id], b = live.stats[id];
      if (a === b) return;
      const chart = app.querySelector(".stat-radar");
      anchor = chart.querySelector(`[data-attribute="${id}"]`);
      countUp(anchor?.querySelector("b"),a,b);
      countUp(app.querySelector(".attuned .stat-value"),a,b);
      if (reduced) {
        if (!meta.gift) announce(`${anchor.querySelector("span").textContent} +${b-a}`,`${a} → ${b}　·　餘下 ${next.rewardPoints} 點`);
        return;
      }
      const point = chart.querySelector(".radar-fill");
      const start = point?.dataset.before;
      if (start) {
        const tween = document.createElementNS("http://www.w3.org/2000/svg","animate");
        for (const [key,value] of Object.entries({attributeName:"points",from:start,to:point.getAttribute("points"),dur:"0.5s",calcMode:"spline",keySplines:".18 .7 .25 1"})) tween.setAttribute(key,value);
        point.append(tween);
        tween.beginElement();
      }
      const float = document.createElement("span");
      float.className = "stat-float";
      float.textContent = `+${b-a}`;
      anchor.append(float);
      removeOnEnd(float,1320);
      chart.classList.add("enhancing");
      app.querySelector(".attuned")?.classList.add("infusing");
      emit(chart,"guard",true);
    } else {
      const ids = {"set-custom-mutation":0,"set-custom-tag-slot":1+Number(meta.slotIndex),"set-custom-support-equipment":3+Number(meta.slotIndex)};
      const build = growth => [growth.activeMutationId,growth.activeTagIds[0],growth.activeTagIds[1],growth.supportEquipmentIds[0],growth.supportEquipmentIds[1]];
      const index = ids[meta.action];
      if (build(old)[index] === build(live)[index]) return;
      anchor = app.querySelectorAll(".support-slot-card")[index];
      if (!anchor) return;
      const trigger = app.querySelectorAll(".support-picker-panel")[index]?.querySelector(".selected");
      flight(trigger,anchor,"aegis");
      anchor.classList.add("infusing");
      emit(anchor,"hex");
      if (reduced || anchor.getBoundingClientRect().top < 0) announce(anchor.querySelector("span").textContent,anchor.querySelector("strong").textContent);
    }
    if (reduced) return;
    portrait.classList.add("infusing");
    if (portrait.getBoundingClientRect().bottom > 0) {
      flight(anchor,portrait,"pierce");
      emit(portrait,"heal",true);
    }
  }

  // Keep the highlight on the art. Buttons do not move under the cursor.
  document.addEventListener("pointermove", event => {
    if (reduced || drag || event.pointerType === "touch") return;
    const item = event.target.closest?.(".hand-zone .skill-card:enabled,.shop-flip,.growth-tag-card,.stat-altar,.support-pick-card,.victory .reward-card,.victory .loot-card,.camp-choice,.mini-character-card,.recruit-card");
    if (!item) return;
    const r = (item.querySelector(".fan-leaf") || item).getBoundingClientRect();
    const x = (event.clientX-r.left)/r.width, y = (event.clientY-r.top)/r.height;
    item.style.setProperty("--shine-x",`${Math.round(x*100)}%`);
    item.style.setProperty("--shine-y",`${Math.round(y*100)}%`);
    item.style.setProperty("--tilt-x",`${(0.5-y)*8}deg`);
    item.style.setProperty("--tilt-y",`${(x-0.5)*10}deg`);
  },{passive:true});

  function deal(zone) {
    if (!zone || reduced) return;
    const items = zone.querySelectorAll(".shop-item,.upgrade-item,.shop-cover-section,.shop-source-section,.growth-tag-card,.mini-character-card,.support-pick-card,.deck-row,.recruit-card,.route-choice,.camp-choice,.stat-altar,.armory-item,.loadout-card,.bond-card,.roster-source-section:not([open]),.trial-card");
    Array.from(items).filter(item=>item.offsetWidth && item.getBoundingClientRect().top < global.innerHeight+80).slice(0,16).forEach((el,i)=>{
      if (el.classList.contains("recruit-card")) {
        el.animate([
          {opacity:0,transform:"perspective(1000px) rotateY(87deg) translate3d(-90px,62px,-180px)"},
          {opacity:1,transform:"perspective(1000px) rotateY(-7deg) translateY(-10px)",offset:.7},
          {opacity:1,transform:"perspective(1000px) rotateY(0deg) translateY(0)"}
        ],{duration:515,delay:i*125,easing:"cubic-bezier(.16,.64,.24,1)",fill:"backwards"});
        return;
      }
      el.animate([{opacity:.06,transform:"perspective(870px) rotateY(-23deg) translateY(21px)"},{opacity:1,transform:"perspective(870px) rotateY(0) translateY(0)"}],{duration:360,delay:i*38,easing:"cubic-bezier(.15,.8,.27,1)",fill:"backwards"});
    });
  }

  global.MainGodEffects = { play, capture, finish, bindDrag, scene, deal, clear, cancelDrag, setReduced, dragging:()=>Boolean(drag?.token) };
})(globalThis);
