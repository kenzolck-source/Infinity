(function(global){
  "use strict";
  const sound = global.MainGodAudio;
  const full = () => document.documentElement?.dataset.motion === "full";
  let overlay, expiry;
  function clear(){
    global.clearTimeout(expiry);
    overlay?.remove();
    overlay = null;
  }

  // Paint over the new screen. Gameplay and saving never wait for a CSS event.
  function show(kind, artwork, label, subline, time=580){
    if (!full()) return;
    clear();
    const layer = document.createElement("div");
    layer.className = "ink-crossing " + kind;
    layer.style.setProperty("--life",time+"ms");
    layer.setAttribute("aria-hidden","true");
    layer.innerHTML = `<div class="cross-night"></div>
      <div class="cross-impact"></div>
      <div class="cross-emulsion">${artwork}</div>
      <div class="cross-type"><b></b><small></small></div>
      <div class="cross-edge"></div>`;
    layer.querySelector("b").textContent = label;
    layer.querySelector("small").textContent = subline;
    overlay = layer;
    document.body.append(layer);
    expiry = global.setTimeout(clear,time+200);
    layer.addEventListener("animationend",event=>{
      if (layer === overlay && event.target === layer) clear();
    });
  }
  function departure(scenario) {
    const transfer = global.MainGodSetting?.transfer;
    if (!transfer || !scenario) return;
    const { columns, seconds } = transfer;
    const beams = Array.from({length:columns},(_,i)=>{
      const t = i / columns * Math.PI * 2;
      const depth = (Math.sin(t)+1)*.5;
      return `<i style="--x:${50+Math.cos(t)*45}%;--y:${25-depth*24}%;--z:${.25+depth*.8};--delay:${i*16}ms"></i>`;
    }).join("");
    const destination = scenario.id === "alien" ? "異形一" : scenario.name;
    sound?.play("story.bulkhead",{gain:.78});
    show("cross-beams",`<div class="beam-stage">${beams}</div>`,destination,`進入光柱　／　${seconds} 秒`,1190);
  }
  const captions = {
    deployment:["劇本遠征","EXPEDITION"],roster:["角色編隊","SQUAD"],
    gear:["裝備調配","EQUIPMENT"],shop:["主神兌換","EXCHANGE"],
    growth:["自創強化","AWAKEN"],summon:["輪迴招募","RECRUIT"],
    profile:["角色檔案","PROFILE"],home:["主神空間","SANCTUARY"],members:["隊員強化","ROSTER"],bonds:["上陣羈絆","BONDS"],
    draw:["候選集結","RECRUIT"],choice:["主神的邀請","AWAKEN"],onboard:["列車甦醒","PROLOGUE"]
  };
  function cut(key, lead, narrow = false){
    if (!full() || !lead || !captions[key]) return;
    const [label,sub] = captions[key];
    const face = document.createElement("img");
    face.src = lead;
    face.alt = "";
    sound?.play(narrow ? "card.turn" : "card.sweep",{gain:narrow ? .55 : .81});
    show(key==="home" ? "cross-home" : narrow ? "cross-short" : "cross-main",face.outerHTML,label,sub,narrow?320:610);
  }

  // The cursor, pen and keyboard share the same selection cues. Mouse travel
  // shifts the different planes by a few pixels without redrawing the hero.
  function bind(app,lobby) {
    if (!lobby || !app.addEventListener) return;
    const hero = () => lobby.face(lobby.selected());
    const screen = () => app.querySelector(".screen-hub,.screen-onboarding");
    let lastButton;
    app.addEventListener("pointermove",event=>{
      if (!full() || event.pointerType==="touch") return;
      const button=event.target.closest(".rift-menu button,.member-reel button,.file-ability,.rift-inspect,.hub-tab,.cover-actions button");
      if (button && lastButton!==button) sound?.play("card.pick",{gain:.44});
      lastButton=button;
      if(!event.target.closest(".rift-home")) return;
      const home=app.querySelector(".rift-home");
      home.style.setProperty("--aim-x",(event.clientX / global.innerWidth - .5).toFixed(3));
      home.style.setProperty("--aim-y",(event.clientY / global.innerHeight - .5).toFixed(3));
    },{passive:true});
    app.addEventListener("pointerdown",event=>{
      if (!full() || event.button!==0 || !event.isPrimary || !screen()) return;
      const hit = event.target.closest("button:enabled");
      if (!hit) return;
      const slash = document.createElement("i");
      slash.className = "ink-click";
      slash.setAttribute("aria-hidden","true");
      slash.style.left = event.clientX+"px";
      slash.style.top = event.clientY+"px";
      document.body.append(slash);
      global.setTimeout(()=>slash.remove(),430);
    },{passive:true});
    app.addEventListener("click",event=>{
      if (!full() || !screen() || event.defaultPrevented) return;
      const button=event.target.closest("button:enabled");
      if (!button) return;
      const d=button.dataset;
      if (d.action==="lobby-panel") return cut(d.destination,hero());
      if (d.action==="practice") return cut("home",lobby.background());
      if (d.action==="main-god-invite" && d.answer==="yes") return cut("choice",app.querySelector(".cover-star img")?.src || hero());
      if (d.action==="confirm-player") return cut("onboard","./src/assets/lobby/carriage.webp");
      if (d.action==="practice-draw") return cut("draw",lobby.face("zheng-zha"),true);
      if (d.action==="hub-tab" && button.getAttribute("aria-selected")!=="true") return cut(d.tabId,hero(),true);
      if (d.rosterPage && button.getAttribute("aria-pressed")!=="true") return cut(d.rosterPage,app.querySelector(".dossier-star img")?.src || hero(),true);
      if (d.focusId || d.step) sound?.play("ui.menu",{gain:.41});
    },true);
  }
  global.MainGodCrossing = { bind, cut, clear, departure };
})(globalThis);
