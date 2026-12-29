(function (global) {
  "use strict";

  // Only this pair of shots shares a camera and the same first and last frame.
  // The underlying illustration remains available on a decode or autoplay failure.
  const source = "./src/assets/lobby/chu-";
  const line = "凡人的智慧啊……";
  const soundAt = .7;
  const audio = global.MainGodAudio;

  function attach(home) {
    const button = home.querySelector("[data-voice]");
    if (!button) return;
    const hero = home.querySelector(".rift-inspect");
    const words = home.querySelector("[data-line] span");
    const subtitle = document.createElement("span");
    subtitle.className = "rift-subtitle";
    subtitle.textContent = line;
    words.after(subtitle);
    const events = new AbortController();
    const { signal } = events;
    const on = (node, name, callback, capture = false) => node.addEventListener(name, callback, { signal, capture });
    const full = document.documentElement.dataset.motion === "full";
    let stage, idle, reply, intent, timeout, frame, stopSound;
    let responding = false, inside = false, spoken = false, usingFilm = false;
    let nextHover = 0;

    function film(name, loop) {
      const el = document.createElement("video");
      el.className = "lobby-" + name;
      el.muted = el.defaultMuted = el.playsInline = el.disablePictureInPicture = true;
      el.loop = loop;
      el.preload = "auto";
      el.src = source + name + ".mp4";
      stage.append(el);
      return el;
    }

    function caption(show) {
      home.classList.toggle("has-line", show);
    }

    function finish() {
      clearTimeout(intent);
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      if (!responding) return;
      reply?.pause();
      if (idle?.paused && !idle.error) resume();
      stopSound?.();
      stopSound = null;
      caption(false);
      responding = spoken = usingFilm = false;
      nextHover = performance.now() + 1400;
      home.classList.remove("is-replying");
      button.removeAttribute("aria-busy");
    }

    function say(offset = 0) {
      spoken = true;
      stopSound = audio?.play("lobby.chu", { offset });
    }

    function voiceOnly() {
      if (!responding) return;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      usingFilm = false;
      reply?.pause();
      home.classList.remove("is-replying");
      if (idle?.paused && !idle.error) resume();
      caption(true);
      if (!spoken) say();
      timeout = setTimeout(finish, 2660);
    }

    // Drive the line from the decoded video clock, never from the time of a
    // hover. On slow disks the touch of the frame still matches the click.
    function sync() {
      if (!usingFilm) return;
      const t = reply.currentTime;
      // Rewind the hidden plate once the transition has covered it. This
      // keeps just one decoder running and returns to the matching pose.
      if (t > .18 && t < 3.7 && !idle.paused) {
        idle.pause();
        idle.currentTime = 0;
      }
      if (t >= 3.7 && idle.paused) resume();
      if (!spoken && t >= soundAt && t < 2.89) say(t - soundAt);
      caption(t >= 1.11 && t < 3.39);
      if (t >= 3.92 || reply.ended) return finish();
      frame = requestAnimationFrame(sync);
    }

    function respond(direct) {
      clearTimeout(intent);
      if (document.hidden || !home.isConnected || document.querySelector("dialog[open]")) return;
      if (responding || (!direct && performance.now() < nextHover)) return;
      responding = true;
      button.setAttribute("aria-busy","true");
      if (!reply || reply.error || !home.classList.contains("film-ready")) return voiceOnly();
      usingFilm = true;
      reply.currentTime = 0;
      // Some mobile browsers defer preloading. Keep the line playable when
      // loading stalls, even if the player later reports a second error.
      timeout = setTimeout(voiceOnly, 1350);
      reply.play().then(() => {
        if (!usingFilm || signal.aborted) return;
        clearTimeout(timeout);
        timeout = setTimeout(() => spoken ? finish() : voiceOnly(), 5800);
        home.classList.add("is-replying");
        sync();
      }).catch(() => { if (usingFilm && !signal.aborted) voiceOnly(); });
    }

    function cue() {
      if (inside || responding) return;
      inside = true;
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
      home.querySelector(".rift-world").append(stage);
      idle = film("idle", true);
      reply = film("reply", false);
      // The exposed left rim of the sphere stays clear of the silhouette in
      // both shots. Light currents follow its arc in footage coordinates.
      stage.insertAdjacentHTML("beforeend", `<svg class="orb-rim" viewBox="0 0 1920 1080" fill="none">
        <path pathLength="100" d="M357 503C225 273 432 23 650 31"/>
        <path pathLength="100" d="M555 37C331 89 271 356 370 520"/>
        <path pathLength="100" d="M342 430C272 148 518 22 691 44"/>
      </svg>`);
      on(idle, "error", () => home.classList.remove("film-ready"));
      on(reply, "ended", finish);
      on(reply, "error", () => { if (usingFilm) voiceOnly(); });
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

  global.MainGodLobbyFilm = { attach };
})(globalThis);
