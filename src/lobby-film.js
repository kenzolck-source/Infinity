(function (global) {
  "use strict";

  const source = "./src/assets/lobby/";
  const audio = global.MainGodAudio;
  // Times are seconds on the original shot. Only Chu's voice was trimmed.
  const takes = {
    "chu-xuan": [
      { name:"chu", duration:4, soundAt:.70, lines:[[1.11, 3.39, "凡人的智慧啊……"]] }
    ],
    "zheng-zha": [
      { name:"zheng", duration:4, lines:[[.43, 3.66, "無論如何，我們也一定要活下去！"]] },
      { name:"burst", duration:4, lines:[[.5, 3.46, "爆炸！"]] }
    ],
    "zhan-lan": [
      { name:"zhan", duration:4, lines:[[.81, 3.22, "求你陪我一起活下去吧……"]] }
    ],
    "zero": [
      { name:"zero", duration:4, lines:[[.2, 3.37, "我沒名字，你們還是叫我零點吧。"]] }
    ],
    "zhang-heng": [
      { name:"heng", duration:5, lines:[[.31, 3.76, "二矢……爆裂箭！"]] }
    ],
    "zhao-yingkong": [
      { name:"ying", duration:6, lines:[
        [.4, 2.85, "這段記憶……是你偽造的吧？"],
        [3.2, 5.55, "嗯，是我偽造的。"]
      ] }
    ]
  };
  const has = id => Object.hasOwn(takes, id);

  function attach(home) {
    const button = home.querySelector("[data-voice]");
    if (!button || !has(button.dataset.voice)) return;
    const choices = takes[button.dataset.voice];
    const actor = choices[0].name;
    const hero = home.querySelector(".rift-inspect");
    const words = home.querySelector("[data-line] span");
    const subtitle = document.createElement("span");
    subtitle.className = "rift-subtitle";
    subtitle.setAttribute("aria-live","polite");
    subtitle.textContent = choices[0].lines[0][2];
    words.after(subtitle);
    const events = new AbortController();
    const { signal } = events;
    const on = (node, name, callback, capture = false) => node.addEventListener(name, callback, { signal, capture });
    const full = document.documentElement.dataset.motion === "full";
    let stage, idle, reply, intent, timeout, frame, active;
    let inside = false, nextHover = 0, nextTake = 0;

    function film(name, loop) {
      const el = document.createElement("video");
      el.className = "lobby-" + name;
      el.muted = el.defaultMuted = el.playsInline = el.disablePictureInPicture = true;
      el.loop = loop;
      el.preload = "auto";
      el.src = source + actor + "-" + name + ".mp4";
      stage.append(el);
      return el;
    }

    function finish() {
      clearTimeout(intent);
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      if (!active) return;
      reply?.pause();
      if (idle?.paused && !idle.error) resume();
      active.stop?.();
      active = null;
      nextHover = performance.now() + (choices.length > 1 ? 0 : 1400);
      home.classList.remove("is-replying","has-line","line-pause");
      button.removeAttribute("aria-busy");
    }

    // Continue on the same clock if decoding fails mid-line. With reduced
    // motion there is no video and the waveform alone starts the dialogue.
    function voiceOnly() {
      if (!active || active.voiceOnly) return;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      active.voiceOnly = true;
      reply?.pause();
      home.classList.remove("is-replying");
      if (idle?.paused && !idle.error) resume();
      active.epoch ??= performance.now() - active.soundAt * 1000;
      sync();
    }

    function sync() {
      if (!active) return;
      const { duration, soundAt, lines, name } = active;
      const t = active.voiceOnly ? (performance.now() - active.epoch) / 1000 : reply.currentTime;
      if (t >= duration || (!active.voiceOnly && reply.ended)) return finish();
      if (!active.voiceOnly) {
        // Rewind the covered plate so only one decoder runs during the line.
        if (t > .18 && t < duration - .3 && !idle.paused) {
          idle.pause();
          idle.currentTime = 0;
        }
        if (t >= duration - .3 && idle.paused) resume();
      }
      if (!active.spoken && t >= soundAt) {
        active.spoken = true;
        active.epoch = performance.now() - t * 1000;
        active.stop = audio?.play("lobby." + name, { offset:t - soundAt });
      }
      const line = lines.find(([start,end]) => t >= start && t < end);
      if (line && subtitle.textContent !== line[2]) subtitle.textContent = line[2];
      // Never flash the idle quote in the brief pause between two speakers.
      home.classList.toggle("line-pause", !line && t >= lines[0][0] && t < lines.at(-1)[1]);
      home.classList.toggle("has-line", Boolean(line));
      frame = requestAnimationFrame(sync);
    }

    function respond(direct) {
      clearTimeout(intent);
      if (document.hidden || !home.isConnected || document.querySelector("dialog[open]")) return;
      if (active || (!direct && performance.now() < nextHover)) return;
      const turn = active = { soundAt:0, ...choices[nextTake] };
      nextTake = (nextTake + 1) % choices.length;
      button.setAttribute("aria-busy","true");
      if (!reply || !home.classList.contains("film-ready")) return voiceOnly();
      // Reuse the reply element. Zheng's second clip only loads on demand.
      stage.dataset.take = turn.name;
      const src = source + actor + (turn.name === actor ? "-reply.mp4" : "-burst.mp4");
      if (reply.getAttribute("src") !== src) reply.src = src;
      if (reply.error) return voiceOnly();
      reply.currentTime = 0;
      timeout = setTimeout(voiceOnly, 1350);
      reply.play().then(() => {
        if (active !== turn || turn.voiceOnly || signal.aborted) return;
        clearTimeout(timeout);
        timeout = setTimeout(voiceOnly, turn.duration * 1000 + 1600);
        home.classList.add("is-replying");
        sync();
      }).catch(() => { if (active === turn && !signal.aborted) voiceOnly(); });
    }

    function cue() {
      if (inside) return;
      inside = true;
      if (active) return;
      intent = setTimeout(() => respond(false), 360);
    }
    function cancelIntent() {
      inside = false;
      clearTimeout(intent);
    }

    function resume() {
      if (!idle || document.hidden || signal.aborted) return;
      idle.play().then(() => {
        if (!signal.aborted && !idle.paused) home.classList.add("film-ready");
      }).catch(() => { if (!signal.aborted) home.classList.remove("film-ready"); });
    }

    if (full && home.dataset.scene === "platform") {
      stage = document.createElement("div");
      stage.className = "lobby-film";
      stage.dataset.actor = actor;
      stage.setAttribute("aria-hidden","true");
      home.querySelector(".rift-world").append(stage);
      idle = film("idle", true);
      reply = film("reply", false);
      // The exposed left rim of the sphere stays clear of the silhouette in
      // both shots. Light currents follow its arc in footage coordinates.
      if (actor === "chu") stage.insertAdjacentHTML("beforeend", `<svg class="orb-rim" viewBox="0 0 1920 1080" fill="none">
        <path pathLength="100" d="M357 503C225 273 432 23 650 31"/>
        <path pathLength="100" d="M555 37C331 89 271 356 370 520"/>
        <path pathLength="100" d="M342 430C272 148 518 22 691 44"/>
      </svg>`);
      on(idle, "error", () => home.classList.remove("film-ready"));
      on(reply, "ended", () => { if (reply.ended && !active?.voiceOnly) finish(); });
      on(reply, "error", voiceOnly);
      resume();
    }
    if (full) {
      // Deliberate movement only. Returning from the dossier under a stationary
      // pointer must not immediately repeat the last line.
      on(hero, "pointermove", e => {
        if (!e.buttons && e.pointerType !== "touch") cue();
      });
      on(hero, "pointerleave", cancelIntent);
      on(hero, "pointercancel", cancelIntent);
      on(hero, "focus", () => { if (hero.matches(":focus-visible")) cue(); });
      on(hero, "blur", cancelIntent);
    }
    // A browser can swallow the synthesized click just after a swipe while
    // still delivering a complete tap on the new lead. The active take guards
    // against a second response when the compatibility click does arrive.
    let tap = null;
    on(button,"pointerdown",e=>{
      if (e.isPrimary && e.pointerType==="touch") tap={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    on(button,"pointercancel",()=>{tap=null});
    on(button,"pointerup",e=>{
      if (e.pointerId!==tap?.id) return;
      const still=Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<10;
      tap=null;
      if (still) respond(true);
    });
    on(button, "click", () => respond(true));
    on(home, "click", e => {
      if (!e.target.closest("[data-voice],[data-action=toggle-audio]")) finish();
    }, true);
    on(home, "keydown", e => { if (e.key === "Escape") finish(); });
    on(document, "visibilitychange", () => {
      if (!document.hidden) return resume();
      cancelIntent();
      finish();
      idle?.pause();
    });
    on(global, "pagehide", () => { finish(); idle?.pause(); });
    on(global, "pageshow", resume);
    return () => {
      events.abort();
      finish();
      for (const video of [idle,reply]) {
        if (!video) continue;
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      stage?.remove();
      subtitle.remove();
      home.classList.remove("film-ready");
    };
  }

  global.MainGodLobbyFilm = { has, attach };
})(globalThis);
