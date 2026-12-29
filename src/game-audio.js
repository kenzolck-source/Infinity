(function (global) {
  const manifest = global.MainGodAudioManifest;
  const settingsKey = "main-god-audio-settings";
  const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));
  const settings = { muted:false, volume:.72, music:.75, effects:.9, voice:1 };
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey));
    for (const key of Object.keys(settings)) {
      if (typeof saved?.[key] === typeof settings[key]) settings[key] = key === "muted" ? saved[key] : clamp(saved[key]);
    }
  } catch { /* Preferences can be unavailable on file://. */ }

  // Native media elements keep the game playable directly from disk. Creating
  // Web Audio sources for local files can silence them in Chromium.
  const samples = new Map();
  const voices = new Map();
  const lastCue = new Map();
  const decks = new Map();
  let unlocked = false, filmActive = false, track = null, dialogue = null;
  let frame = 0, previousTime = 0, impact = 0, filmGain = 1;
  const silent = () => settings.muted || !settings.volume || document.hidden;

  function save() {
    try { localStorage.setItem(settingsKey, JSON.stringify(settings)); } catch { /* Session only. */ }
  }

  function unlock() {
    unlocked = true;
    startMusic();
  }

  function release(sound) {
    voices.delete(sound);
    if (dialogue === sound) {
      dialogue = null;
      animateMix();
    }
  }

  function play(name, payload = {}) {
    const entry = manifest.events[name];
    if (!entry || silent()) return;
    const bus = entry.speech ? "voice" : "effects";
    if (!settings[bus]) return;
    if (!unlocked) unlock();
    const now = performance.now();
    if (now - lastCue.get(name) < entry.cooldown) return;
    lastCue.set(name, now);
    const gain = entry.volume * Math.max(0, Number(payload.gain ?? 1));
    if (!gain) return;
    if (!samples.has(name)) samples.set(name, new Audio(entry.src));
    const base = samples.get(name);
    const sound = voices.has(base) ? base.cloneNode(true) : base;
    if (voices.size >= 12) {
      const oldest = voices.keys().next().value;
      oldest.pause();
      release(oldest);
    }
    voices.set(sound, { gain, bus });
    sound.onended = sound.onerror = () => release(sound);
    if (entry.speech) {
      dialogue = sound;
      animateMix();
    }
    sound.volume = clamp(settings.volume * settings[bus] * gain);
    sound.preservesPitch = false;
    sound.playbackRate = 1 + (Math.random() * 2 - 1) * entry.rateJitter;
    sound.loop = Boolean(payload.loop);
    sound.currentTime = payload.offset || 0;
    sound.play().catch(() => { if (sound.paused) release(sound); });
    if (entry.duck) {
      impact = Math.max(impact, entry.duck);
      animateMix();
    }
    if (entry.speech || payload.loop || payload.cancellable) return () => {
      sound.pause();
      release(sound);
    };
  }

  // The cover starts muted by the browser. On a real gesture, pick up the
  // downbeat at the same frame as the film instead of starting a second loop.
  let openingClock = null;
  function followOpening() {
    const song = decks.get("music.opening")?.player;
    if (!song || track !== "music.opening" || !openingClock || openingClock.paused || !song.readyState) return;
    if (Math.abs(song.currentTime - openingClock.currentTime) > .22) song.currentTime = openingClock.currentTime;
  }
  function syncMusic(screen, options = {}) {
    openingClock = options.clock || null;
    const next = openingClock ? "music.opening"
      : screen === "comic" ? "music.comic"
      : screen === "combat" ? (options.boss ? "music.boss" : "music.combat")
      : ["story","map","scenario-intro","camp","event","event-result","reward","treasure","boss-reward","defeat"].includes(screen)
        ? "music.map" : "music.hub";
    track = next;
    startMusic();
  }

  function startMusic() {
    if (!track || !unlocked || silent() || !settings.music) return;
    if (!decks.has(track)) {
      const player = new Audio(manifest.music[track].src);
      if (track === "music.opening") player.addEventListener("playing", followOpening);
      player.loop = true;
      player.volume = 0;
      decks.set(track, { player, fade:0 });
    }
    const deck = decks.get(track);
    followOpening();
    if (deck.player.paused) {
      deck.player.play().catch(error => {
        // A deep link may have opened before the first trusted gesture.
        if (error.name === "NotAllowedError" && track && deck === decks.get(track)) unlocked = false;
      });
    }
    if (deck.fade < 1) animateMix();
  }

  // Use a single ramp for crossfades, cinematic ducking and impact release.
  // A rapid screen change can reverse a fade without restarting either loop.
  function animateMix() {
    if (frame || silent()) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(mix);
  }

  function mix(now) {
    frame = 0;
    if (silent()) return;
    const dt = Math.max(1, Math.min(now - previousTime, 90));
    previousTime = now;
    const filmTarget = filmActive ? .1 : dialogue ? .38 : 1;
    filmGain = filmGain > filmTarget ? Math.max(filmTarget, filmGain - dt / 115) : Math.min(filmTarget, filmGain + dt / 375);
    impact = Math.max(0, impact - dt / 840);
    let busy = filmGain !== filmTarget || impact > 0;
    for (const [key, deck] of decks) {
      const active = track === key && settings.music > 0;
      if (!active && deck.fade === 0 && deck.player.paused) continue;
      deck.fade = clamp(deck.fade + (active ? dt / 610 : -dt / 565));
      deck.player.volume = clamp(settings.volume * settings.music * manifest.music[key].volume *
        Math.sin(deck.fade * Math.PI / 2) * filmGain * (1 - impact));
      if (!active && deck.fade === 0) deck.player.pause();
      else if (deck.fade !== 1 || !active) busy = true;
    }
    if (busy) frame = requestAnimationFrame(mix);
  }

  function refresh() {
    for (const [sound, { gain, bus }] of voices) {
      sound.volume = silent() ? 0 : clamp(gain * settings.volume * settings[bus]);
      if (!sound.volume) {
        sound.pause();
        release(sound);
      }
    }
    if (silent() || !settings.music) {
      cancelAnimationFrame(frame);
      frame = impact = 0;
      for (const deck of decks.values()) {
        deck.fade = deck.player.volume = 0;
        deck.player.pause();
      }
    } else {
      startMusic();
      animateMix();
    }
  }

  function setVolume(value, bus = "volume") {
    if (!["volume","music","effects","voice"].includes(bus)) return;
    settings[bus] = clamp(value);
    save();
    refresh();
  }

  function setMuted(value) {
    settings.muted = Boolean(value);
    save();
    if (!settings.muted) unlocked = true;
    refresh();
  }

  function setFilmActive(value) {
    filmActive = Boolean(value);
    animateMix();
  }

  function getState() {
    return { ...settings, unlocked, track, title:manifest.music[track]?.title };
  }

  document.addEventListener("visibilitychange", refresh);
  for (const type of ["pointerdown","pointerup","keydown"]) {
    document.addEventListener(type, event => {
      if (event.isTrusted && (!unlocked || decks.get(track)?.player.paused)) unlock();
    }, { capture:true, passive:true });
  }
  global.MainGodAudio = { manifest, getState, play, syncMusic, followOpening, setFilmActive, setMuted, setVolume, unlock };
})(globalThis);
