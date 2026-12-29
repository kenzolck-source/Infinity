(function (global) {
  "use strict";

  const core = global.MainGodCore;
  const audio = global.MainGodAudio;
  const preferenceKey = "main-god-skill-movies";
  const clips = [
    { owner:"zero", card:"sniper-line", file:"Zero-precision-shot.mp4", duration:5.5 },
    { owner:"chu-xuan", card:"strategist-calculation", file:"ChuXuan-dual-guns.mp4", duration:5.75 },
    { owner:"clone-chu-xuan", card:"causality-bullet", file:"DemonChuXuan-bell-charge.mp4", duration:8.5 }
  ];
  let mode = "full";
  let playing = null;
  try {
    if (localStorage.getItem(preferenceKey) === "portrait") mode = "portrait";
  } catch {}

  function setMode(value) {
    mode = value === "portrait" ? value : "full";
    try { localStorage.setItem(preferenceKey, mode); } catch {}
  }

  function match(owner, card) {
    return clips.find(entry => entry.owner === owner && entry.card === card);
  }

  function renderChoice() {
    return `<div class="motion-options" role="radiogroup" aria-label="戰鬥時的專屬技">
      <label><input type="radio" name="cinematic" value="full" ${mode==="full"?"checked":""}> 技能影片</label>
      <label><input type="radio" name="cinematic" value="portrait" ${mode==="portrait"?"checked":""}> 立繪快閃</label>
    </div>`;
  }

  function gallery(canTry) {
    return `<section class="film-library">
      <div class="film-list">${clips.map((clip,i)=>{
        const hero = core.charactersById[clip.owner];
        const card = core.cardsById[clip.card];
        return `<button type="button" data-replay-skill="${clip.card}" class="film-choice" aria-label="重播${hero.name}的${card.name}">
          <span class="film-cover">
            <img src="./src/assets/cinematics/${clip.card}.webp" alt="">
            <span class="film-time">${clip.duration} 秒</span>
            <span class="film-triangle" aria-hidden="true"></span>
          </span>
          <span class="film-copy"><small>0${i+1}　／　${hero.name}</small><strong>${card.name}</strong>
          <span>${card.text}</span></span>
        </button>`;
      }).join("")}</div>
      <footer><div><h3>出牌時播放</h3>${renderChoice()}</div>
      <p>出對應角色的專屬牌就會播放。<br>減少動效時只可手動重播。</p>
      ${canTry ? '<button type="button" class="film-trial" data-try-films>三人實戰<span>起手三張專屬牌　›</span></button>' : ""}</footer>
    </section>`;
  }

  // Start only from a played card or an explicit gallery choice. In particular
  // neither a damage preview nor another character using this art opens a decoder.
  function afterPlay(before, done) {
    if (mode !== "full" || !before?.owner || before.card?.category !== "signature" ||
        document.documentElement.dataset.motion === "reduced") return false;
    const clip = match(before.owner.id, before.card.id);
    if (!clip || before.owner.signatureCardId !== clip.card) return false;
    return open(clip, done, before.card.name);
  }

  function replay(id) {
    const clip = clips.find(item=>item.card === id);
    if (clip) open(clip, null, core.cardsById[id].name);
  }

  function open(clip, done, title) {
    if (playing) return false;
    const ui = document.createElement("dialog");
    if (!ui.showModal) return false;
    ui.className = "skill-film";
    ui.dataset.clip = clip.card;
    ui.setAttribute("aria-labelledby","skill-film-title");
    const name = core.charactersById[clip.owner].name;
    ui.innerHTML = `<div class="film-bay" tabindex="-1" autofocus>
      <div class="film-frame">
        <video playsinline preload="none" disablepictureinpicture poster="./src/assets/cinematics/${clip.card}.webp" aria-label="${name}的${title}"></video>
        <div class="film-caption"><span>${name}</span><strong id="skill-film-title">${title}</strong></div>
        <p class="film-status" role="status" hidden></p>
      </div>
      <progress max="${clip.duration}" value="0" aria-label="影片進度"></progress>
      <div class="film-controls">
        <button type="button" data-film-pause aria-label="暫停" aria-keyshortcuts="Space">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="film-on" d="M6 4h4v16H6zm8 0h4v16h-4z"/><path class="film-off" d="M6 3v18l14-9z"/></svg>
        </button>
        <button type="button" data-film-sound aria-label="靜音">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9h4l6-5v16l-6-5H2z"/><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="film-on" d="M15 8q4 4 0 8m3-11q7 7 0 14"/><path class="film-off" d="M16 9l6 6m0-6-6 6"/></g></svg>
        </button>
        <button type="button" data-film-skip aria-label="${done ? "跳過" : "關閉"}" aria-keyshortcuts="Escape">
          <svg viewBox="0 0 24 24" aria-hidden="true">${done ? '<path d="M2 5v14l8-6v6l9-7-9-7v6zM20 5h2v14h-2z"/>' : '<path stroke="currentColor" stroke-width="2.5" d="M5 5l14 14M19 5L5 19"/>'}</svg>
        </button>
      </div>
    </div>`;
    const video = ui.querySelector("video");
    const pause = ui.querySelector("[data-film-pause]");
    const skip = ui.querySelector("[data-film-skip]");
    const mute = ui.querySelector("[data-film-sound]");
    const status = ui.querySelector(".film-status");
    const progress = ui.querySelector("progress");
    const settings = audio?.getState() || { volume:.7, muted:false };
    let silent = settings.muted;
    let ended = false, paused = false, started = false, focusing = false;
    let timeout = 0, controlsTimer = 0;
    function showControls() {
      clearTimeout(controlsTimer);
      ui.classList.add("film-interact");
      controlsTimer = setTimeout(() => ui.classList.remove("film-interact"), 1150);
    }
    const alignVolume = () => {
      video.muted = silent || focusing || paused;
      video.volume = settings.volume;
      mute.setAttribute("aria-label",silent ? "開啟聲音" : "靜音");
      mute.setAttribute("aria-pressed",String(silent));
    };
    const clear = () => {
      clearTimeout(controlsTimer);
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", visibility);
      global.removeEventListener("blur", suspend);
      global.removeEventListener("focus", restore);
      global.removeEventListener("pagehide", suspend);
      global.removeEventListener("pageshow", restore);
      video.pause();
      video.removeAttribute("src");
      video.load();
      audio?.setFilmActive?.(false);
      global.MainGodActors?.suspend(false);
      if (ui.open) ui.close();
      ui.remove();
      playing = null;
    };

    // All paths out converge here. The game has already saved the result and
    // the callback only presents it. It never invokes the card resolver again.
    function finish(failed=false) {
      if (ended) return;
      ended = true;
      clear();
      done?.(!failed && started);
    }
    function unavailable() {
      if (ended || ui.dataset.failed) return;
      if (done) return finish(true);
      clearTimeout(timeout);
      ui.dataset.failed = "true";
      status.hidden = false;
      status.textContent = "影片無法播放。請檢查遊戲的影音檔案或瀏覽器支援。";
      pause.disabled = mute.disabled = true;
      video.pause();
      skip.focus();
    }
    // Fail open on a missing file or a decoder which never advances.
    function arm() {
      clearTimeout(timeout);
      if (!ended && !paused && !focusing && !ui.dataset.failed) timeout = setTimeout(unavailable,6000);
    }
    function resume() {
      if (ended || paused || focusing || ui.dataset.failed) return;
      alignVolume();
      arm();
      video.play().catch(error=>{
        if (ended || paused || focusing || error.name === "AbortError") return;
        if (error.name === "NotAllowedError" && !silent) {
          silent = true;
          resume();
        } else unavailable();
      });
    }
    function suspend() {
      if (ended || focusing) return;
      focusing = true;
      clearTimeout(timeout);
      video.muted = true;
      video.pause();
    }
    function restore() {
      if (!focusing || document.hidden) return;
      focusing = false;
      if (!paused) resume();
    }
    function visibility() {
      if (document.hidden) suspend();
      else restore();
    }
    function toggle() {
      if (ended || ui.dataset.failed) return;
      paused = !paused;
      ui.classList.toggle("on-hold",paused);
      pause.setAttribute("aria-label", paused ? "繼續" : "暫停");
      if (paused) {
        clearTimeout(timeout);
        video.pause();
      } else resume();
    }
    document.body.append(ui);
    try { ui.showModal(); }
    catch { ui.remove(); return false; }
    playing = ui;
    audio?.setFilmActive?.(true);
    global.MainGodActors?.suspend(true);
    ui.addEventListener("cancel", event=>{ event.preventDefault(); finish(); });
    ui.addEventListener("close",()=>finish(),{once:true});
    ui.addEventListener("pointermove", showControls);
    ui.addEventListener("pointerdown", showControls);
    ui.addEventListener("keydown",event=>{
      showControls();
      if (event.key === " " && !event.repeat) {
        event.preventDefault();
        toggle();
      }
    });
    pause.onclick = toggle;
    mute.onclick = () => { silent = !silent; alignVolume(); };
    skip.onclick = () => finish();
    video.onclick = toggle;
    video.onended = () => finish();
    video.onerror = unavailable;
    video.onplaying = () => {
      if (ended || paused || focusing) return;
      started = true;
      ui.dataset.playing = "true";
      arm();
    };
    video.ontimeupdate = () => {
      if (ended || ui.dataset.failed) return;
      if (video.currentTime > progress.value) arm();
      progress.value = video.currentTime;
    };
    document.addEventListener("visibilitychange",visibility);
    global.addEventListener("blur",suspend);
    global.addEventListener("focus",restore);
    global.addEventListener("pagehide",suspend);
    global.addEventListener("pageshow",restore);
    alignVolume();
    video.src = "./src/assets/cinematics/" + clip.file;
    if (document.hidden) suspend();
    else resume();
    return true;
  }

  global.MainGodMovies = { clips, match, afterPlay, replay, gallery, setMode, renderChoice };
})(globalThis);
