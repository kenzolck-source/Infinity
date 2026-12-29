(function (global) {
  "use strict";

  const audio = global.MainGodAudio;
  // One pair of controls, seven eras. Keep focus, pointer capture and click
  // targets intact during the handoff. A refusal never writes to the save.
  const eras = [
    ["classic", "來自未知主機的訊息"],
    ["sky", "收到一封邀請"],
    ["flat", "新的系統通知"],
    ["glass", "主神空間"],
    ["shell", "guest@infinity: ~"],
    ["hazard", "LINK REQUEST"],
    ["print", "命運的選擇"]
  ];
  let dispose;
  let updateMotion;
  let blackout;

  function prompt() {
    return `<section class="era-window" data-era="classic" aria-label="主神的邀請">
      <div class="era-head" aria-hidden="true"><i></i><strong>來自未知主機的訊息</strong><span></span></div>
      <div class="era-question"><b aria-hidden="true">?</b><div>想知道生存的意義嗎？<br>想要真正地活著嗎？</div></div>
      <div class="cover-actions era-keys">
        <button type="button" data-action="main-god-invite" data-answer="yes" aria-label="是，接受邀請" aria-keyshortcuts="Y">
          <b>是</b><span>YES</span>
        </button>
        <button type="button" data-action="main-god-invite" data-answer="no" aria-label="否，拒絕邀請" aria-keyshortcuts="N">
          <b>否</b><span>NO</span>
        </button>
      </div>
    </section>`;
  }

  function stage() {
    return `<div class="era-stage" aria-hidden="true">
      <div class="era-show"><video muted playsinline loop preload="none" disablepictureinpicture></video></div>
      <div class="era-grain"></div><i class="era-rip"></i>
      <div class="era-traces">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%100}%;--t:${(i*31)%61*-0.12}s;--s:${(i%6)*.42+3.7}s"></i>`).join("")}</div>
    </div>`;
  }

  function mount(root) {
    const title = root.querySelector(".threshold");
    if (!title) return;
    const windowEl = title.querySelector(".era-window");
    const video = title.querySelector(".era-show video");
    const events = new AbortController();
    const { signal } = events;
    const on = (el, type, f, extra={}) => el?.addEventListener(type, f, {signal,...extra});
    const full = () => document.documentElement.dataset.motion !== "reduced";
    const reel = title.querySelector("[data-watch-op]");
    const stop = title.querySelector("[data-exit-op]");
    const panels = [...title.querySelectorAll(".cover-top,.cover-copy,.cover-foot")];
    const saveData = () => global.navigator?.connection?.saveData;
    let cinema = false;
    const active = () => !signal.aborted && title.isConnected;
    const paused = () => document.hidden || Boolean(document.querySelector("dialog[open]"));
    let timer, glitch, intro, denied, busy = false, holdUntil = 0, started = 0;
    let lost, stopTV, pointer = false;
    let index = 0;
    const announce = windowEl?.querySelector(".era-head strong");
    const current = () => eras[index][0];

    function advance(next, snap = false) {
      if (!windowEl) return;
      index = (next + eras.length) % eras.length;
      windowEl.dataset.era = current();
      announce.textContent = eras[index][1];
      if (full() && !snap) {
        windowEl.classList.add("is-switching");
        clearTimeout(glitch);
        glitch = setTimeout(() => windowEl.classList.remove("is-switching"),310);
      }
      schedule();
    }
    function schedule(delay = 3430) {
      clearTimeout(timer);
      if (!windowEl || busy || !full() || document.hidden) return;
      timer = setTimeout(() => {
        if (!active()) return;
        if (paused() || pointer || performance.now() < holdUntil || windowEl.querySelector(":focus-visible")) return schedule(340);
        advance(index+1);
      },delay);
    }

    function screenReel(enable) {
      if (cinema === enable || busy || !active()) return;
      cinema = enable;
      title.classList.toggle("screen-reel",enable);
      for (const panel of panels) panel.inert = enable;
      stop.hidden = !enable;
      clearTimeout(timer);
      video.loop = !enable;
      if (enable) {
        video.currentTime = 0;
        stop.focus({preventScroll:true});
      } else {
        schedule();
        reel?.focus({preventScroll:true});
        if (!full() || saveData()) {
          title.classList.remove("roll-camera");
          audio?.syncMusic("onboarding");
        }
      }
      playback();
    }

    function playback() {
      if (!video || !active()) return;
      if (busy || paused() || (!cinema && (!full() || saveData()))) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) {
        video.muted = true;
        video.src = "./src/assets/lobby/opening.mp4";
      }
      video.play().catch(() => {
        if (!signal.aborted && video.paused) {
          if (cinema) screenReel(false);
          title.classList.remove("roll-camera");
        }
      });
    }
    on(reel,"click",()=>screenReel(true));
    on(stop,"click",()=>screenReel(false));
    on(video,"ended",()=>{if (cinema) screenReel(false)});
    on(video,"playing",()=>{
      if (!active() || video.paused) return;
      title.classList.add("roll-camera");
      audio?.syncMusic("title",{clock:video});
    });
    on(video,"timeupdate",()=>{ if (!busy && !paused()) audio?.followOpening?.() });
    on(video,"error",()=>{
      if (!active()) return;
      screenReel(false);
      title.classList.remove("roll-camera");
      audio?.syncMusic("onboarding");
    });

    function powerOn() {
      if (!busy) return;
      clearTimeout(intro);
      clearTimeout(denied);
      busy = false;
      stopTV?.();
      stopTV = null;
      lost?.remove();
      lost = null;
      title.inert = false;
      title.classList.remove("off-air");
      audio?.setFilmActive(false);
      pointer = false;
      advance(0,true);
      if (video?.readyState) video.currentTime = 0;
      playback();
      if (full()) {
        title.classList.add("power-on");
        intro = setTimeout(()=>title.classList.remove("power-on"),460);
      }
      title.tabIndex = -1;
      title.focus({preventScroll:true});
    }

    blackout = () => {
      if (!windowEl || busy || !active()) return;
      busy = true;
      started = performance.now();
      clearTimeout(timer);
      clearTimeout(intro);
      audio?.setFilmActive(true);
      stopTV = audio?.play("page.television",{cancellable:true});
      video?.pause();
      title.classList.add("off-air");
      title.inert = true;
      lost = document.createElement("section");
      lost.className = "era-black";
      lost.tabIndex = -1;
      lost.setAttribute("aria-label","訊號中斷");
      lost.innerHTML = '<i></i><strong role="status"></strong>';
      root.append(lost);
      lost.focus({preventScroll:true});
      lost.addEventListener("keydown",event=>{
        event.stopPropagation();
        if (event.key==="Escape" || (lost.classList.contains("question") && ["Enter"," "].includes(event.key))) powerOn();
      });
      lost.addEventListener("click",()=>{ if(performance.now()-started>4480) powerOn() });
      intro = setTimeout(() => {
        if (!busy || !active()) return;
        lost.querySelector("strong").textContent = "你確定嗎？";
        lost.classList.add("question");
        denied = setTimeout(powerOn,1920);
      },4500);
    };
    on(windowEl?.querySelector(".era-keys"), "pointerenter", event => {pointer=event.pointerType==="mouse"});
    on(windowEl?.querySelector(".era-keys"), "pointerleave", () => {pointer=false;holdUntil=performance.now()+460});
    on(windowEl,"pointerdown",()=>{holdUntil=performance.now()+1700});
    on(windowEl,"pointercancel",()=>{pointer=false});
    on(windowEl,"focusout",()=>{holdUntil=performance.now()+760});
    on(document,"keydown",event=>{
      if (cinema) {
        if (event.key === "Escape") {event.preventDefault(); screenReel(false)}
        return;
      }
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.repeat || event.isComposing ||
        !windowEl || !active() || busy || paused()) return;
      const key=event.key.toLowerCase();
      if (key==="y" || key==="n") {
        event.preventDefault();
        windowEl.querySelector(key==="y" ? "[data-answer=yes]" : "[data-answer=no]").click();
      }
      if (key==="arrowleft" || key==="arrowright") {
        event.preventDefault();
        advance(index + (key==="arrowleft" ? -1 : 1));
      }
    });
    on(document,"visibilitychange",()=>{ playback();schedule() });
    on(global,"pagehide",()=>video?.pause());
    on(global,"pageshow",playback);
    let observer;
    if (typeof MutationObserver === "function") {
      observer = new MutationObserver(() => { if (video && !busy && video.paused !== paused()) playback(); });
      observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
    }
    updateMotion = () => {
      if (!cinema && (!full() || saveData())) {
        if (title.classList.contains("roll-camera")) audio?.syncMusic("onboarding");
        title.classList.remove("roll-camera");
      }
      playback();
      schedule();
    };
    updateMotion();
    dispose = () => {
      events.abort();
      observer?.disconnect();
      [timer,glitch,intro,denied].forEach(clearTimeout);
      stopTV?.();
      if (busy) audio?.setFilmActive(false);
      lost?.remove();
      if (video?.hasAttribute("src")) {
        video.pause(); video.removeAttribute("src"); video.load();
      }
    };
  }

  function release() {
    dispose?.();
    dispose = updateMotion = blackout = null;
  }
  global.MainGodTitle = { stage, prompt, mount, release, sync:()=>updateMotion?.(), decline:()=>blackout?.() };
})(globalThis);
