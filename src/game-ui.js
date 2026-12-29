(function (global) {
  const data = global.MainGodData;
  const core = global.MainGodCore;
  const audio = global.MainGodAudio;
  const app = document.querySelector("#app");
  const fx = global.MainGodEffects;
  const hud = global.CombatHud;
  const fan = global.FanHand;
  const journal = global.MainGodJournal;
  const saves = global.MainGodSave;
  const cloud = global.MainGodCloud;
  const prizes = global.MainGodRewards;
  const actors = global.MainGodActors;
  const cast = global.BattleCast;
  const movies = global.MainGodMovies;
  const scenes = global.MainGodScenes;
  const stories = global.MainGodStories;
  const prelude = global.MainGodPrelude;
  const introTitle = global.MainGodTitle;
  const art = {characterArt,professionArt,skillArt,scenarioArt,enemyArt,image,crest,icon};
  const slotKey = "main-god-active-slot";
  let slot = Number(readSetting(slotKey));
  if (![1, 2, 3].includes(slot)) slot = 1;
  let saveWarning = "";
  let savedRaw = null;
  let readFailed = false;
  let unsaved = false;
  let state = loadState();
  let lastRenderedScreen = null;
  let atTitle = false;
  let practiceOrigin = null;
  let storyTrial = null;
  let signatureLobby = null;
  const lobby = global.MainGodLobby?.create({
    art, escapeHtml, readSetting, getSlot:()=>slot, getState:()=>state, refresh:render, soundButton, toolButton
  });
  let hubView = lobby ? "home" : "panel";
  let routeOrigin = null;
  let rosterFocus = "";
  let previewUid = "";
  let handObserver;
  // A layout comparison in four-person practice. Never write it into the run.
  let spreadHand = true;
  const storeView = { page:"team", search:"", affordable:false, index:0, deckType:"all" };
  let rosterView = "members";
  const growthView = { page:"stats", stat:"" };
  let userMotion = readSetting("main-god-motion");
  if (!["full","reduced"].includes(userMotion)) userMotion = "system";
  const motionQuery = global.matchMedia?.("(prefers-reduced-motion: reduce)");
  motionQuery?.addEventListener?.("change", setMotion);
  setMotion();
  global.MainGodCrossing?.bind(app,lobby);
  render();
  const hallPreview = {"#chu":"chu-xuan","#zheng":"zheng-zha","#lan":"zhan-lan","#zero":"zero","#heng":"zhang-heng","#ying":"zhao-yingkong"};
  if (lobby && (hallPreview[global.location?.hash] || ["#lobby","#routes","#arrival","#bonds","#captain","#legend"].includes(global.location?.hash))) {
    enterPractice(true,hallPreview[global.location.hash] || false);
    const preview=global.location.hash;
    if (preview==="#captain" || preview==="#legend") {
      growthView.page="captain";
      openPanel("growth");
      if (preview==="#legend") {
        app.querySelector('[data-cap-example="0"]')?.click();
        app.querySelector('.cap-face[data-cap-open="origin"]')?.click();
      }
    }
    if (preview==="#bonds") openPanel("bonds");
    if (preview==="#routes" || preview==="#arrival") launchRouteTrial(true,preview==="#arrival");
    try { global.history.replaceState(null,"",global.location.href.split("#")[0]); } catch {}
  }
  if (actors && global.location?.hash === "#queen") actors.open();
  if (global.location?.hash === "#cast") global.CastGallery?.open(art);
  if (["#formation","#brood","#guard"].includes(global.location?.hash)) {
    enterPractice(true);
    launchFormation(({"#brood":"alien-eggs","#guard":"alien-praetorian"})[global.location.hash]);
    try { global.history.replaceState(null,"",global.location.href.split("#")[0]); } catch {}
  }
  if (movies && ["#films","#skills"].includes(global.location?.hash)) {
    if (global.location.hash === "#skills") launchSignatureTrial();
    else openJournal("films");
    try { global.history.replaceState(null,"",global.location.href.split("#")[0]); } catch {}
  }
  if (global.location?.hash === "#story") {
    enterPractice(true);
    launchStoryTrial();
    try { global.history.replaceState(null,"",global.location.href.split("#")[0]); } catch {}
  }
  document.addEventListener?.("keydown", handleShortcut);
  cloud?.bind({
    practice:()=>Boolean(practiceOrigin || state.practice || routeOrigin),
    warning:()=>Boolean(readFailed || unsaved || saveWarning),
    safe:()=>!app.inert && !fx?.dragging() && !saveWarning && savedRaw===readSetting(saveKey(slot))
      && !app.querySelector?.("input:focus,textarea:focus") && !document.querySelector?.("dialog[open]:not(.cloud-panel):not(#journal)"),
    validate:validateSave,
    apply(index) {
      const journalDialog=document.querySelector("#journal");
      if (journalDialog?.open) journalDialog.close();
      if (index!==slot || readSetting(saveKey(slot))!==savedRaw) switchSave(index,null,true);
    },
    refresh() {
      if (practiceOrigin || routeOrigin || state.practice || app.inert || saveWarning || document.querySelector?.("dialog[open]")) return;
      const active=Number(readSetting(slotKey))||1;
      if ([1,2,3].includes(active) && (slot!==active || readSetting(saveKey(slot))!==savedRaw)) switchSave(active,null,true);
    }
  });

  function setMotion() {
    const reduced = userMotion === "reduced" || (userMotion === "system" && Boolean(motionQuery?.matches));
    if (document.documentElement) document.documentElement.dataset.motion = reduced ? "reduced" : "full";
    if (reduced) global.MainGodCrossing?.clear();
    fx?.setReduced(reduced);
    actors?.setReduced(reduced);
    cast?.setReduced(reduced);
    lobby?.syncFilm(app);
    introTitle?.sync();
  }

  function readSetting(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function saveKey(index) {
    if (saves) return saves.key(index);
    return `main-god-card-mvp${index === 1 ? "" : `-${index}`}`;
  }

  function loadState() {
    saveWarning = "";
    readFailed = unsaved = false;
    savedRaw = null;
    try {
      savedRaw = localStorage.getItem(saveKey(slot));
      return saves ? saves.read(savedRaw) : core.normalizeState(savedRaw ? JSON.parse(savedRaw) : null);
    } catch {
      readFailed = true;
      saveWarning = "無法讀取存檔，已停止寫入。可切換欄位或在設定中匯入備份。";
      return core.createInitialState();
    }
  }

  function dispatch(nextState, meta = {}) {
    if (app.inert) return;
    const previous = state;
    const before = fx?.capture(app, previous, meta);
    state = nextState;
    if (routeOrigin && state.screen === "hub") {
      state = routeOrigin;
      routeOrigin = null;
      hubView = "panel";
    } else if (lobby && state.screen === "hub" && previous.screen !== "hub") {
      hubView = state.practice && ["story-lobby","practice-hub","practice-accept"].includes(meta.action) ? "panel" : "home";
    }
    if (storyTrial && meta.action === "continue-scenario-intro" && state.screen === "event") storyTrial.checkpoint = state;
    previewUid = "";
    if (!practiceOrigin && !state.practice) {
      if (!saveWarning) {
        try {
          const key = saveKey(slot);
          if (localStorage.getItem(key) !== savedRaw) {
            saveWarning = "其他分頁已變更存檔。已停止寫入，請先在設定下載本頁進度。";
          } else {
            const nextRaw = JSON.stringify(state);
            localStorage.setItem(key, nextRaw);
            savedRaw = nextRaw;
            cloud?.changed();
          }
        } catch {
          saveWarning = "瀏覽器未能儲存進度。請勿關閉本頁，先在設定下載備份。";
        }
      }
      unsaved = Boolean(saveWarning);
    }
    // Commit the move synchronously. The callback only presents this same
    // result, even on skip, decoder failure or a lethal shot.
    if (meta.action === "play-card" && before?.owner && !state.hand.some(c=>c.uid===meta.cardUid)) {
      const opened = movies?.afterPlay(before, played => {
        app.inert = false;
        before.moviePlayed = played;
        presentAction(previous, before, meta);
      });
      if (opened) { app.inert = true; return; }
    }
    presentAction(previous, before, meta);
  }

  function presentAction(previous, before, meta) {
    if (meta.action === "comic" || prelude?.current(state)?.page === "train") {
      render();
      return;
    }
    if (meta.action === "practice") {
      render();
      fx?.deal(app);
      return;
    }
    // The attacking side sets the contact times for the defenders.
    if (meta.action==="end-turn") actors?.react(previous,state,meta);
    cast?.react(previous,state,meta);
    if (meta.action!=="end-turn") actors?.react(previous,state,meta);
    const hitDelay = meta.strike || meta.contact || 0;
    if (fx?.finish(app, before, previous, state, hitDelay, meta.liveParty)) {
      hud.energy(app,before,previous,state,meta);
      app.inert = true;
      actionSound(previous, state, meta);
      global.setTimeout(() => {
        app.inert = false;
        render();
        handleAudioTransition(previous, state, meta, true);
        fx.play(app, null, previous, state, meta);
      }, 740 + hitDelay);
      return;
    }
    const sameScreen = previous.screen === state.screen;
    if (fx) {
      meta.gift = rewardPresentation(previous,state,meta);
      if (meta.gift) {
        const item = document.activeElement?.closest(".shop-item,.upgrade-item,.growth-tag-card,.mini-character-card,.camp-choice,.heal-choice,.skill-card,.loot-card,.reward-card,.armory-item,.stat-altar,.breach-crate button");
        meta.gift.rect = (item?.querySelector("img") || item)?.getBoundingClientRect();
      }
    }
    if (meta.action === "buy-custom-stat") meta.oldShape = app.querySelector?.(".radar-fill")?.getAttribute("points");
    const rail = app.querySelector?.(".hand-card-grid");
    const railOffset = rail?.scrollLeft || 0;
    const openDetails = sameScreen && (state.screen === "camp" || state.screen === "hub" && previous.hubTab === state.hubTab)
      ? Array.from(app.querySelectorAll("details")).map((elem) => elem.open && !elem.dataset.autoOpen) : null;
    render();
    if (meta.gift) cast?.celebrate();
    if (lobby && state.screen==="hub" && hubView==="home" && !prelude?.current(state) && previous.screen!=="hub" && meta.action!=="practice") {
      global.MainGodCrossing?.cut("home",lobby.background());
    }
    if (!meta.direct && ["begin-scenario","route-trial"].includes(meta.action) && state.screen!=="hub") {
      global.MainGodCrossing?.departure(core.scenariosById[state.pending?.scenarioId || state.run?.scenarioId]);
    }
    if (meta.oldShape) app.querySelector(".radar-fill")?.setAttribute("data-before",meta.oldShape);
    if (openDetails) app.querySelectorAll("details").forEach((elem, index) => {
      if (!elem.dataset.autoOpen) elem.open = openDetails[index] ?? elem.open;
    });
    const newRail = app.querySelector?.(".hand-card-grid");
    if (newRail && sameScreen && previous.turn === state.turn && meta.action !== "formation-trial") newRail.scrollLeft = railOffset;
    if (meta.action === "play-card" && state.screen === "combat") {
      global.MainGodCaptain?.showCombatChanges(app,newRail,previous,state);
    }
    handleAudioTransition(previous, state, meta);
    fx?.play(app, before, previous, state, meta);
    if (meta.action==="recruit" && state.screen==="scenario-intro" || meta.action==="event" && state.screen==="event-result") {
      showArrivals();
    }
    if (meta.action === "practice-accept") showArrivals(meta.characterId);
  }

  function showArrivals(characterId,manual=false) {
    const ids=characterId ? [characterId] : state.screen==="event-result" ? state.pending.result.arrivals : state.run?.arrivals;
    if (!Array.isArray(ids)) return;
    const members=ids.map(id=>state.party.find(m=>m.id===id)).filter(m=>m && core.cardsById[m.signatureCardId]);
    scenes?.entrance(members,art,manual);
  }

  function replayButton(ids) {
    return ids?.length ? `<button class="replay-entrance" data-action="arrival">${icon("records")} 重播登場</button>` : "";
  }

  function currentMapNode(runState) {
    return runState.run?.map?.layers?.flat().find(n => n.id === runState.run.currentNodeId);
  }

  function isBossEncounter(runState, node = currentMapNode(runState)) {
    const tier = node?.type || core.encountersById[runState.activeEncounterId]?.tier;
    return ["boss", "miniboss"].includes(tier) || runState.activeEncounterId === "alien-queen";
  }

  function turnComic(next, action) {
    dispatch({...state, prelude:next},{action:"comic"});
    if (action === "captain") {
      growthView.page = "captain";
      openPanel("growth");
    }
    if (action === "home") global.MainGodCrossing?.cut("home",lobby.background());
  }

  function render() {
    introTitle?.release();
    lobby?.release();
    fan?.clear();
    const chapter = !atTitle && prelude?.current(state);
    if (chapter) {
      lastRenderedScreen = "comic-" + chapter.page;
      prelude.mount(app, state, turnComic);
      return;
    }
    prelude?.release();
    const screen = atTitle ? "onboarding" : state.screen;
    const screenKey = atTitle ? "title" : screen === "onboarding" ? state.onboarding?.stage :
      screen === "event" ? "event-" + state.pending?.stage :
      screen === "hub" ? "hub-" + (hubView === "panel" ? state.hubTab : hubView) : screen;
    const screenChanged = lastRenderedScreen !== screenKey;
    const shouldMoveScreenFocus = screenChanged && lastRenderedScreen !== null;
    const header = screen === "onboarding" || screen === "hub" && hubView === "home" ? "" : renderHeader();
    app.innerHTML = `<a class="skip-link" href="#game-main">跳至主要內容</a><main id="game-main" class="shell screen-${screen}" tabindex="-1"${screenChanged ? " data-arrival" : ""}>${header}${saveWarning ? `<p class="save-warning" role="alert">${saveWarning}</p>` : ""}${atTitle ? renderMainGodInvite() : renderScreen()}</main><div id="game-tooltip" class="game-tooltip" role="tooltip" hidden></div>`;
    bindActions();
    if (screen === "onboarding") introTitle?.mount(app);
    bindTooltips();
    fx?.scene();
    actors?.scene(app);
    cast?.scene(app,state);
    scenes?.bindDialogue(app);
    audio?.syncMusic(screen, { boss:screen === "combat" && isBossEncounter(state) });
    if (screenChanged) {
      const defer = global.requestAnimationFrame || ((callback) => setTimeout(callback, 0));
      defer(() => {
        if (lastRenderedScreen !== screenKey) return;
        global.scrollTo?.({ top: 0, behavior: "instant" });
        if (!shouldMoveScreenFocus) return;
        const input = app.querySelector?.("#player-name-input");
        const heading = app.querySelector?.("#game-main h2");
        if (!input && heading) heading.setAttribute("tabindex", "-1");
        (input || heading)?.focus({ preventScroll: true });
      });
    }
    lastRenderedScreen = screenKey;
  }

  function icon(name) {
    const paths = {
      landscape: "M2 4h20v16H2zM3 17l5-6 4 4 3-3 6 6M15 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0",
      volume: "M11 4 5 9H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
      mute: "M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6",
      guide: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
      records: "M4 6v5H0m4-1a9 9 0 1 1 1 7m8-10v6l4 2",
      atlas: "m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16",
      saves: "M4 3h13l4 4v14H3V3Zm3 0v7h9V3M7 21v-7h10v7",
      films: "M3 4h18v16H3zM10 9l5 3-5 3ZM3 8h3M3 12h3M3 16h3M18 8h3M18 12h3M18 16h3",
      settings: "M2 6h5m4 0h11M2 12h12m4 0h4M2 18h5m4 0h11M7 4h4v4H7zM14 10h4v4h-4zM7 16h4v4H7z",
      next: "M2 12h19m-7-7 7 7-7 7",
      close: "M5 5l14 14M5 19 19 5",
      deck: "M7 5h13v16H7ZM4 17H2V1h13v1M14 9l3 4-3 4-3-4z",
      pierce: "m4 20 5-5m-3-4 7 7m-5-5L18 3l3-1-1 5-9 9M3 18l3 3",
      aegis: "m12 2 9 4v5q0 7-9 11-9-4-9-11V6ZM12 7v9m-4-5h8",
      surge: "m14 2-10 12h7l-1 8 10-12h-7z",
      battle: "m3 3 5 2 13 15m-6 0 6-6M21 3l-5 2-4 5m-3 4-6 6m0-6 6 6",
      elite: "M12 2 3 9l4 11h10l4-11ZM12 7l4 5-4 5-4-5z",
      boss: "M3 5l5 6 4-8 4 8 5-6-2 12H5ZM6 21h12",
      event: "M7 8a5 5 0 1 1 7 5q-2 1-2 4m0 3v1",
      treasure: "M2 11h20v10H2ZM2 11V8q0-4 4-4h12q4 0 4 4v3M10 11v4h4v-4",
      camp: "M11 3q0 6-4 8l-1-3q-7 12 6 14Q26 19 17 7v5z",
      check: "m4 12 5 5L20 6"
    };
    return `<svg class="sigil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.boss}"/></svg>`;
  }

  function crest() {
    return `<svg class="crest" viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="20" stroke-dasharray="1 3"/>
      <path d="m32 2 14 30-14 30-14-30zM2 32h60M32 10v44m-13-35 26 26M19 45l26-26"/>
      <path d="M32 15q-1 16-12 17 11 1 12 17 1-16 12-17-11-1-12-17" fill="currentColor"/></svg>`;
  }

  function toolButton(id, label, symbol = id, compact = false) {
    return `<button type="button" class="nav-tool ${compact ? "icon-only" : ""}" data-action="journal" data-page="${id}" title="${label}" aria-label="${label}">${icon(symbol)}<span>${label}</span></button>`;
  }

  function soundButton() {
    const muted = Boolean(audio?.getState?.().muted);
    const label = muted ? "開啟聲音" : "靜音";
    return `<button class="nav-tool icon-only" data-action="toggle-audio" aria-label="${label}" title="${label}" aria-pressed="${muted}">${icon(muted ? "mute" : "volume")}</button>`;
  }

  function renderHeader() {
    const active = core.getActiveParty(state);
    const scenario = state.run ? core.scenariosById[state.run.scenarioId] : null;
    const duel = state.practice && core.practiceBattles.find(d=>d.id===state.activeEncounterId);
    const back = lobby && state.screen === "hub";
    const trial = routeOrigin ? "投放預演" : state.practice?.formation ? "四人實戰"
      : state.practice?.signatures ? "三人實戰" : state.practice?.story ? "七號隔離艙"
      : state.practice && !duel?.goal ? "模擬投放" : "";
    const subtitle = trial ? `<span class="trial-name">${trial} · </span>不存檔` : duel?.goal
      || (scenario ? scenario.name : state.campaign.tutorialComplete ? `${escapeHtml(state.teamName)}整備區` : "生化危機 · 序章");
    const leave = back ? "返回大廳" : routeOrigin ? "返回演練" : state.practice ? "離開演練" : "返回標題";
    return `<header class="topbar ${state.practice?"training":""}">
      <div class="brand"><button class="brand-home" data-action="${back?"lobby-home":routeOrigin?"route-exit":"title"}" aria-label="${leave}" title="${leave}">${back ? icon("next")+"<span>大廳</span>" : crest()}</button>
        <div><h1>主神空間</h1><p>${subtitle}</p></div>
      </div>
      ${state.screen==="combat" && state.practice?.formation ? formationSwitcher() : ""}
      <div class="resource-strip prize-strip" aria-label="隊伍資源">
        ${prizes.balance("rewardPoints",state.rewardPoints)}
        ${prizes.balance("sideStories",state.sideStories)}
        ${state.upgradeTokens ? prizes.balance("upgradeTokens",state.upgradeTokens) : ""}
        ${state.screen !== "combat" ? prizes.balance("active",active.length+"/6")+prizes.balance("energy",core.calculateEnergy(state)) : ""}
        ${state.campaign.infiniteUnlocked ? prizes.balance("tier",Number(state.campaign.infiniteTier)) : ""}
      </div>
      <nav class="top-tools" aria-label="遊戲選單">
        ${toolButton("deck", "牌組")}${routeOrigin ? `<button class="nav-tool trial-exit" data-action="route-exit">退出探索</button>` : state.practice?.signatures || state.practice?.formation ? `<button class="nav-tool trial-exit" data-action="practice-hub">返回演練</button>` : state.practice?.story ? `<button class="nav-tool trial-exit" data-action="story-lobby">退出短篇</button>` : state.practice?`<button class="nav-tool trial-exit" data-action="practice-exit">離開演練</button>`:toolButton("records", "戰紀")}${!state.practice && !routeOrigin && cloud ? global.MainGodCloudView.button(true) : ""}${soundButton()}${toolButton("settings", "選單", "settings", true)}
      </nav>
    </header>`;
  }

  function renderScreen() {
    if (state.practice?.last && ["reward","defeat"].includes(state.screen)) return state.practice.story ? renderStoryTrialEnding() : renderPracticeResult();
    if (state.screen === "onboarding") return renderOnboarding();
    if (state.screen === "story") return renderStory();
    if (state.screen === "recruit") return renderRecruit();
    if (state.screen === "scenario-intro") return renderScenarioIntro();
    if (state.screen === "map") return renderMap();
    if (state.screen === "combat") return renderCombat();
    if (state.screen === "reward") return renderCardReward();
    if (state.screen === "boss-reward") return renderBossReward();
    if (state.screen === "treasure") return renderTreasure();
    if (state.screen === "event") return renderEvent();
    if (state.screen === "event-result") return renderEventResult();
    if (state.screen === "camp") return renderCamp();
    if (state.screen === "defeat") return renderDefeat();
    return renderHub();
  }

  function renderOnboarding() {
    const stage = state.onboarding?.stage || "invite";
    if (stage === "ordinary-ending") return renderOrdinaryEnding();
    if (stage === "name") return renderOnboardingName();
    if (stage === "gender") return renderOnboardingGender();
    if (stage === "profession") return renderOnboardingProfession();
    if (stage === "personality") return renderOnboardingPersonality();
    if (stage === "confirm") return renderOnboardingConfirm();
    return renderMainGodInvite();
  }

  function renderMainGodInvite() {
    const hero = lobby?.pinned();
    const poster = hero && core.charactersById[hero] ? hero : "zheng-zha";
    return `<section class="title-scene threshold" aria-label="主神的邀請">
      <div class="rift-world" aria-hidden="true"></div>
      ${introTitle?.stage() || ""}
      ${lobby?.portrait(poster,"cover-star") || ""}
      <header class="cover-top">
        <div>${lobby?.mark() || crest()}主神空間</div>
        <nav class="top-tools" aria-label="標題選單">
          ${global.MainGodCloudView?.button() || ""}
          ${global.MainGodInstall?.button() || ""}
          <button type="button" class="nav-tool reel-open" data-watch-op aria-label="播放片頭" title="播放片頭"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M2 7V3h5m10 0h5v4M2 17v4h5m10 0h5v-4" stroke="currentColor" stroke-width="2"/><path d="M9 6.5v11l9-5.5z" fill="currentColor"/></svg></button>
          ${soundButton()}${toolButton("settings","遊戲設定","settings",true)}
        </nav>
      </header>
      <button class="reel-close" data-exit-op aria-label="返回標題" hidden>×</button>
      <section class="cover-copy">
        <div class="cover-label">劇本遠征　／　卡牌生存</div>
        <h1 aria-label="無限恐怖"><span>無限</span><span>恐怖</span></h1>
        <strong class="cover-imprint">INFINITE HORROR</strong>
        ${atTitle ? `<p>${escapeHtml(state.playerProfile?.name || state.onboarding?.draft?.name || "輪迴者")}，你的故事還未結束。</p>
          <div class="cover-actions"><button class="ink-cta" data-action="resume">繼續遊戲 ${icon("next")}</button></div>`
          : introTitle.prompt()}
        <button class="cover-lobby" data-action="practice">${icon("elite")} 進入角色大廳 <small>試玩 · 不存檔</small>${icon("next")}</button>
      </section>
      <footer class="cover-foot">
        <button class="nav-tool" data-action="show-cast">${icon("records")}角色動作</button>
        ${toolButton("films","技能影片")}${toolButton("guide","遊戲指南")}${toolButton("atlas","劇本圖鑑")}${toolButton("saves","切換存檔")}
        <span>存檔 0${slot}</span>
      </footer>
    </section>`;
  }

  function creatorStep(index, label) {
    return `<div class="creator-step"><div class="creation-path" aria-label="第 ${index} 步，共 5 步">${["姓名","性別","職業","性格","確認"].map((step,i) =>
      `<span class="${i + 1 === index ? "now" : i + 1 < index ? "past" : ""}"${i + 1 === index ? ' aria-current="step"' : ''}><b>0${i + 1}</b>${step}</span>`).join("")}</div><strong>${label}</strong></div>`;
  }

  function renderOrdinaryEnding() {
    return `
      <section class="onboarding-screen ordinary-ending-screen">
        <div class="ordinary-ending-copy">
          <span class="eyebrow">普通人結局</span>
          <h2>視窗關閉了。</h2>
          <p>螢幕恢復原本的亮度，房間安靜得像什麼都沒發生。第二天照常到來，新聞照常播放，疲憊照常留在身上。你偶爾會想起那兩句話，但世界沒有回答。</p>
          <button class="primary-action" data-action="restart-onboarding">重新看向螢幕</button>
        </div>
      </section>
    `;
  }

  function renderOnboardingName() {
    const draftName = escapeHtml(state.onboarding?.draft?.name || "");
    return `
      <section class="onboarding-screen creator-screen boarding-creator boarding-name">
        <div class="creator-window compact">
          ${creatorStep(1, "輸入名字")}
          <h2>「我叫詹嵐。」<br><em>「你呢？」</em></h2>
          <label class="creator-field">
            <span>姓名 <small>最多 12 字</small></span>
            <input id="player-name-input" type="text" maxlength="12" value="${draftName}" placeholder="無名者" autocomplete="off" />
          </label>
          <div class="creator-actions">
            <button class="secondary-action" data-action="restart-onboarding">返回標題</button>
            <button class="primary-action" data-action="player-name">下一步 ${icon("next")}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderOnboardingGender() {
    const profession = state.onboarding?.draft?.professionId || data.playerProfessions[0].id;
    return `
      <section class="onboarding-screen creator-screen boarding-creator boarding-gender">
        <div class="creator-window compact">
          ${creatorStep(2, "選擇性別")}
          <h2>${escapeHtml(playerDraftName())}</h2>
          <div class="gender-choice-grid">
            ${["male", "female"].map(gender => `<button class="choice-card" data-action="player-gender" data-gender="${gender}">
              ${image(professionArt(profession, gender), "", "gender-portrait")}
              <strong>${gender === "male" ? "男" : "女"} ${icon("next")}</strong>
            </button>`).join("")}
          </div>
          <div class="creator-actions"><button class="secondary-action" data-action="onboarding-back" data-stage="name">返回</button><small>肖像會隨職業改變</small></div>
        </div>
      </section>
    `;
  }

  function renderOnboardingProfession() {
    const gender = state.onboarding?.draft?.gender || "male";
    return `
      <section class="onboarding-screen creator-screen boarding-creator boarding-select">
        <div class="creator-window wide">
          ${creatorStep(3, "選擇起始牌組")}
          <div class="screen-title"><h2>你曾靠什麼維生？</h2><p>選一份職業，帶上三張起始牌。</p></div>
          <div class="profession-grid">
            ${data.playerProfessions.map((profession) => renderProfessionChoice(profession, gender)).join("")}
          </div>
          <div class="creator-actions"><button class="secondary-action" data-action="onboarding-back" data-stage="gender">返回</button></div>
        </div>
      </section>
    `;
  }

  function renderProfessionChoice(profession, gender) {
    const cards = profession.cardIds.map((cardId) => core.cardsById[cardId]).filter(Boolean);
    return `
      <button class="profession-card archetype-${profession.archetype}" data-action="player-profession" data-profession-id="${profession.id}">
        ${image(professionArt(profession.id, gender), `${profession.name}插畫`, "profession-art")}
        <span class="eyebrow">${profession.archetype}型</span>
        <strong>${escapeHtml(profession.name)}</strong>
        <p>${escapeHtml(profession.passiveText)}</p>
        <small>${cards.map((card) => escapeHtml(card.name)).join(" · ")}</small>
      </button>
    `;
  }

  function renderOnboardingPersonality() {
    return `
      <section class="onboarding-screen creator-screen boarding-creator boarding-select">
        <div class="creator-window wide">
          ${creatorStep(4, "選擇性格")}
          <div class="screen-title"><h2>恐懼逼近時，你會怎樣做？</h2><p>選一種性格，加入一張專屬技能牌。</p></div>
          <div class="personality-grid">
            ${data.playerPersonalities.map((personality) => {
              const card = core.cardsById[personality.cardId];
              return `<button class="personality-card" data-action="player-personality" data-personality-id="${personality.id}">
                ${image(skillArt(card.id), "", "personality-art")}
                <strong>${escapeHtml(personality.name)}</strong>
                <p>${escapeHtml(personality.text)}</p>
                <small class="sealed-skill-name">${escapeHtml(card.name)}</small>
                <p>${escapeHtml(card.text)}</p>
              </button>`;
            }).join("")}
          </div>
          <div class="creator-actions"><button class="secondary-action" data-action="onboarding-back" data-stage="profession">返回</button></div>
        </div>
      </section>
    `;
  }

  function renderOnboardingConfirm() {
    const draft = state.onboarding?.draft || {};
    const profession = data.playerProfessions.find((item) => item.id === draft.professionId) || data.playerProfessions[0];
    const personality = data.playerPersonalities.find((item) => item.id === draft.personalityId) || data.playerPersonalities[0];
    const gender = draft.gender || "male";
    const cardIds = [...profession.cardIds, personality.cardId];
    return `
      <section class="onboarding-screen creator-screen boarding-creator boarding-confirm">
        <div class="creator-window wide confirm-window">
          ${creatorStep(5, "確認投放資料")}
          <div class="confirm-layout">
            <article class="confirm-hero">
              ${image(professionArt(profession.id, gender), `${profession.name}插畫`, "confirm-portrait")}
              <div>
                <span class="eyebrow">${profession.archetype}型 · ${gender === "female" ? "女" : "男"}</span>
                <h2>${escapeHtml(playerDraftName())}</h2>
                <p>${escapeHtml(profession.name)} · ${escapeHtml(personality.name)}</p>
              </div>
            </article>
            <section class="confirm-cards">
              ${cardIds.map((cardId) => renderOnboardingCardPreview(cardId)).join("")}
            </section>
          </div>
          <div class="creator-actions">
            <button class="secondary-action" data-action="onboarding-back" data-stage="personality">返回</button>
            <button class="primary-action" data-action="confirm-player">確認，進入生化危機 ${icon("next")}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderOnboardingCardPreview(cardId) {
    const card = core.cardsById[cardId];
    return `<article class="onboarding-skill-card ${card.type}">${renderCardArtFrame(card)}<div><strong>${escapeHtml(card.name)}</strong><span>${card.cost} 能量</span></div><p>${escapeHtml(card.text)}</p></article>`;
  }

  function playerDraftName() {
    return state.onboarding?.draft?.name || state.playerProfile?.name || "無名者";
  }

  function renderStory() {
    const kind = state.pending?.kind;
    const playerName = escapeHtml(state.playerProfile?.name || state.party.find((member) => member.id === "player-avatar")?.name || "你");
    if (kind === "tutorial-choice-1") {
      return renderChoiceScreen("蜂巢岔路", `警報聲越來越近。張杰停下腳步，讓${playerName}決定下一步。`, [
        { id: "search", title: "搜索醫療站", art: skillArt("field-medicine"), text: "取得「戰地醫療」，為接下來的戰鬥補充治療手段。" },
        { id: "rush", title: "直衝封鎖門", art: "./src/assets/generated/reward-salvage-cache.webp", text: `立刻獲得 ${data.economy.tutorialRushReward} 獎勵點，繼續前進。` }
      ]);
    }
    if (kind === "tutorial-choice-2") {
      return renderChoiceScreen("月台前的整備", "爬行者正在接近。張杰只問了一句：要武器，還是要喘息？", [
        { id: "armory", title: "打開武器櫃", art: equipmentArt("infinite-desert-eagle"), text: "提前取得並裝備「無限子彈沙漠之鷹」。" },
        { id: "rest", title: "短暫休息", art: "./src/assets/generated/system-rest-generic-starship.webp", text: "出戰角色恢復 25% 生命並降低 12 壓力。" }
      ]);
    }
    const { watch, intro } = core.scenariosById.tutorial;
    return `
      <section class="story-screen tutorial-hero boarding-train">
        <div class="story-backdrop" aria-hidden="true"></div>
        <div class="story-copy">
          <span class="eyebrow">序章　／　生化危機</span>
          <h2><em>活下去，</em><br>然後再問問題。</h2>
          <p>${state.prelude?.choice === "help" ? "你拉起詹嵐，和她一頭衝進樓梯間。她忽然拽住你的手，示意你看向轉角。首戰全員格擋 ＋12。" : state.prelude?.choice === "run" ? "你追上馬修，搶在隊伍前面衝進樓梯間。首戰第一回合能量 ＋1。" : escapeHtml(intro)}</p>
          <p>樓上傳來兩聲悶響。你回頭數了數。上車時七個人，如今只剩五個。張杰把你推進門裡。</p>
        </div>
        <aside class="first-watch" aria-label="左腕的黑色金屬錶">
          <div class="watch-glass">
            <span>${escapeHtml(watch.target)} <small>任務倒數</small></span>
            <b>${escapeHtml(watch.countdown)}</b>
            <div>保持距離 <strong>100 米以內</strong></div>
          </div>
        </aside>
        <div class="tutorial-duo">${state.party.map(member => `<article>
          ${image(characterArt(member.id), "", "train-portrait")}
          <div><small>${member.id === "player-avatar" ? "新人" : "資深者"}</small>
          <strong>${escapeHtml(member.name)}</strong></div>
        </article>`).join("")}</div>
        <button class="primary-action" data-action="story-option" data-option-id="start">跟緊張杰，進入蜂巢 ${icon("next")}</button>
      </section>
    `;
  }

  function renderChoiceScreen(title, text, choices) {
    const last = state.pending?.kind==="tutorial-choice-2";
    const search = state.run?.tutorialChoice==="search";
    const dialogue = last ? [
      {speaker:"張杰", line:"聽到嗎？頭頂那隻東西，從剛才開始就沒踩過地。"},
      {speaker:"張杰", line:"槍在左手邊。想先喘口氣的話，我還能守一會。"}
    ] : [
      {speaker:"張杰", line:`${state.playerProfile?.name || "新人"}，你來選。我數到三就放手。`},
      {speaker:"張杰", line:"拿藥，得多繞半圈。現在衝過去，主神會算你搶先到達。"}
    ];
    const lead = last ? search ? "醫療箱撞著你的膝蓋。剛包好傷口，天花板上就落下來一滴熱涎。" :
      "你衝上了月台。身後的撞門聲停了，頭頂卻多了一陣緊跟著你的刮擦聲。" :
      "張杰用肩膀抵住一扇快要變形的門。左邊是亮著綠燈的醫療站，右邊的閘口正在落下。";
    const cues = last ? ["扳機還是熱的。你把槍口移向天花板。","你背貼水泥柱，等心跳慢下來。"] :
      ["你把門卡楔進門縫，側身鑽向綠燈。","你抓住張杰的衣領，一起滑過閘底。"];
    return `<section class="chapter rehearsal">
      <div class="chapter-stage">
        ${image(enemyArt(last?"crawler":"mutant-dog"),"","chapter-art",false)}
        <div class="act-bar"><span>生化危機　·　蜂巢</span><span>${last?"月台":"逃生梯"}</span></div>
        <div class="chapter-text"><div class="eyebrow">${last?"列車即將出發":"封鎖警報"}</div>
          <h2>${title}</h2><p>${lead}</p></div>
        ${scenes.dialogue(dialogue,state.party,art)}
      </div>
      <div class="decisions">
        <div class="act-heading"><span>${last?"02":"01"} <i>/ 02</i></span><h3>${last?"你還能撐多久？":"閘門落下之前"}</h3></div>
        <div class="decision-rail">
          ${choices.map((choice,i) => `<button class="decision" style="--order:${i}" data-action="story-option" data-option-id="${choice.id}">
            <span class="decision-figure">${image(choice.art,"","choice-art")}<i>0${i+1}</i></span>
            <span class="decision-copy"><span class="decision-title"><strong>${choice.title}</strong></span>
              <span class="decision-beat">${cues[i]}</span><span class="decision-terms">${choice.text}</span></span>${icon("next")}
          </button>`).join("")}
        </div>
        <div class="decision-note">選擇後立即進入${last?"最後一場":"下一場"}戰鬥。</div>
      </div>
    </section>
    <details class="briefing field-notes"><summary>蜂巢行動日誌</summary><p>${text}</p>${renderLog()}</details>`;
  }

  function renderRecruit() {
    const draw = state.pending.kind === "practice-recruit";
    const scenario = core.scenariosById[state.pending.scenarioId];
    return `
      <section class="choice-screen recruit-deck">
        <div class="screen-title"><span class="eyebrow">${draw ? "獨立演練 · 限本次使用" : scenario.name + " · " + (state.pending.emergency ? "緊急集結" : "投放前集結")}</span>${draw ? "<h2>選一名隊員加入演練</h2><p>離開演練後，名單會重置。</p>" : state.practice?.story ? `<h2>誰先接聽求救訊號？</h2><p>你選的人會走在最前。其餘兩人跟上，一起進入七號隔離艙。短篇採用獨立小隊，不影響正式進度。</p>` : `<h2>邀請一名隊員</h2><p>${routeOrigin ? "被選中的角色會加入本次探索小隊。" : "被選中的角色會永久加入"+escapeHtml(state.teamName || "中洲隊")+"。"}${state.pending.emergency ? "主神會從候選人中補足三人，原有救援任務繼續保留。" : scenario.id === "alien" && state.campaign.firstAlienRecruitBonus ? "首次投放時，其餘候選人會隨隊補足三名出戰者。" : ""}</p>`}</div>
        ${draw ? `<button class="abandon-pick" data-action="practice-cancel">${icon("close")} 放棄這次抽選</button>` : ""}
        <div class="recruit-grid">
          ${state.pending.candidates.map((id,index) => {
            const member = core.charactersById[id];
            return `<button class="recruit-card faction-${member.factionId || "main"}" style="--draw-index:${index}" data-action="${draw?"practice-accept":"recruit"}" data-character-id="${id}">
              ${image(lobby?.face(id) || characterArt(id), `${escapeHtml(member.name)}插畫`, "recruit-art")}
              <span class="banner-number" aria-hidden="true">0${index+1}</span>
              <span class="faction-badge">${escapeHtml(memberFactionName(member))}</span>
              <span class="energy-badge">${formatEnergy(member.energyContribution)} 能量</span>
              <h3 style="--letters:${Math.max(4,member.name.length)}">${escapeHtml(member.name)}</h3><p>${escapeHtml(member.role)}</p>
              <span class="recruit-signature">${icon("pierce")} ${escapeHtml(core.cardsById[member.signatureCardId]?.name)}</span>
              <p class="trait">${escapeHtml(member.passiveText)}</p>
              <strong class="offer-join">${state.practice?.story ? "接聽訊號" : "邀請入隊"} ${icon("next")}</strong>
            </button>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderScenarioIntro() {
    const scenario = core.scenariosById[state.run.scenarioId];
    const short = Boolean(state.practice?.story);
    const lead = short && core.getActiveParty(state)[0];
    const opening = short ? {
      title: "門後的敲擊聲",
      premise: "鄭吒的求救訊號停在七號隔離艙。你敲了三下，門後也傳來三下。片刻後，頭頂的管道又響了三下。",
      dialogue: [
        { speaker: lead?.name || "前哨", id: lead?.id, line: "收到訊號了。鄭吒，聽到就回答。先別開門！" },
        { speaker: "鄭吒", line: "我聽到了……可是剛才敲門的不是我。" }
      ],
      panels: []
    } : scenario.opening || {
      title: scenario.name,
      premise: scenario.intro,
      dialogue: [],
      panels: []
    };
    const firstLayer = state.run.map.layers[0] || [];
    const title = short ? opening.title : scenario.name;
    return `
      <section class="scenario-intro-layout boarding-brief projection${short ? " boarding-short" : ""}">
        <div class="drop-stage">
          ${renderOpeningHeroArt(opening, state.run.scenarioId)}
          <div class="drop-script">
            <span>${icon("atlas")}${short ? "七號隔離艙 · 原創短篇" : state.run.sourceScenarioId === "infinite" ? `無限輪迴 · 階級 ${state.campaign.infiniteTier}` : "主神投放"}</span>
            <h2 class="${title.length > 8 ? "long-title" : title.length > 4 ? "mid-title" : ""}">${escapeHtml(title)}</h2>
            ${short ? "" : `<strong>${escapeHtml(opening.title || scenario.subtitle)}</strong>`}
            <p>${escapeHtml(opening.premise || scenario.intro)}</p>
          </div>
          ${global.MainGodRoute?.dialogue(opening,state.party,art) ?? openingTransmission(opening)}
        </div>
        ${state.practice?.story ? renderBreachParty() : renderContracts()}
        <div class="briefing-actions">${replayButton(state.run.arrivals)}
          <button class="primary-action intro-action" data-action="continue-scenario-intro" aria-label="${short?"接通七號隔離艙":"確認投放，選擇路線"}"><span>${short?"接通七號隔離艙":"確認投放"}</span>${short?"":"<small>選擇路線</small>"} ${icon("next")}</button></div>
        <details class="briefing mission-notes"><summary>${icon("records")}${short ? "求救通訊及任務目標" : "隊內通訊、任務目標與敵情"}</summary>
        <div class="scenario-opening-grid">
          <section class="opening-dialogue">
            <span class="eyebrow">${short ? "隔離艙外" : "白光散去後"}</span>
            <h3>隊內通訊</h3>
            <div class="dialogue-stack">
              ${(opening.dialogue || []).map((line) => `<article><strong>${escapeHtml(line.speaker)}</strong><p>${escapeHtml(line.line)}</p></article>`).join("")}
              ${(short ? [] : state.run.openingDiscussion || []).map((line) => `<article class="generated-discussion"><strong>${escapeHtml(line.speaker)}</strong><p>${escapeHtml(line.line)}</p></article>`).join("")}
            </div>
          </section>
          <section class="opening-brief">
            <span class="eyebrow">主神題要</span>
            <h3>生存目標</h3>
            <p>${short ? "回應求救訊號，決定如何通過隔離艙，再帶隊擊敗異形皇后。演練結束後不會寫入正式進度。" : escapeHtml(scenario.intro)}</p>
            ${short ? "" : renderDynamicDifficultyPanel()}
            <div class="route-preview">
              ${firstLayer.map((node, index) => {
                const encounter = core.encountersById[node.encounterId];
                return `<article><span>${state.practice?.story ? "七號隔離艙" : ["左線", "中線", "右線"][index] || `路線 ${index + 1}`}</span><strong>${encounter?.name || nodeTypeLabel(node.type)}</strong><p>${nodeTypeLabel(node.type)}遭遇</p></article>`;
              }).join("")}
            </div>
          </section>
        </div>
        <div class="opening-panel-grid">
          ${(opening.panels || []).map((panel) => `
            <article class="opening-panel">
              ${image(enemyArt(panel.enemyId), `${panel.title}插畫`, "opening-art")}
              <div><strong>${panel.title}</strong><p>${panel.text}</p></div>
            </article>
          `).join("")}
        </div>
        </details>
      </section>
    `;
  }

  function renderContracts() {
    const selected = state.run.contractId || "";
    const options = [{ id: "", name: "自由遠征", boon: "標準戰鬥規則", risk: "不附加風險", prize: "標準獎勵" }, ...core.contracts];
    return `<section class="contracts pact" aria-label="遠征契約">
      <header><h3>遠征契約</h3><p>四選一，踏入首層後鎖定。<strong>通關可領加賞。</strong></p></header>
      <div class="contract-list">${options.map(c => `<button type="button" data-action="contract" data-id="${c.id}" aria-pressed="${c.id === selected}">
        <span class="pact-banner">${global.MainGodRoute?.mark(c.id) || ""}<strong>${escapeHtml(c.name)}</strong><i aria-hidden="true">${icon("check")}</i></span>
        <span class="pact-boon">${escapeHtml(c.boon)}</span>
        <em>${escapeHtml(c.risk)}</em>
        <small>${c.id ? "<b>加賞</b>" : ""}${prizes.prizeOf(c)}${escapeHtml(c.prize)}</small>
      </button>`).join("")}</div></section>`;
  }

  function renderMap() {
    const run = state.run;
    const scenario = core.scenariosById[run.scenarioId];
    const contract = core.contracts.find(c => c.id === run.contractId);
    const layers = run.map.layers;
    return `<section class="route-board route-print">
      ${global.MainGodRoute?.render(state, {art,escapeHtml,nodeTypeLabel,scenarioRestScene}) || ""}
      ${run.lastStory ? renderStoryEcho(scenario,run.lastStory) : ""}
      ${!run.currentLayer ? `<details class="briefing change-contract">
        <summary>${icon("records")}<b>${contract?.name || "自由遠征"}</b><span>${contract ? contract.boon + " ／ " + contract.risk : "標準戰鬥規則"}</span>調整契約</summary>${renderContracts()}</details>` : ""}
      ${(contract && run.currentLayer) || run.temporaryPowers?.length ? `<div class="run-power-strip">
        ${contract && run.currentLayer ? `<span><b>${contract.name}</b> ${contract.boon} ／ ${contract.risk}</span>` : ""}
        ${(run.temporaryPowers || []).map((power) => `<span>${powerName(power)}</span>`).join("")}
      </div>` : ""}
      ${renderRunParty()}
      <details class="briefing"><summary>${icon("atlas")}路線足跡及未探索區域</summary><div class="fog-map">${layers.map(renderMapLayer).join("")}</div></details>
      <details class="briefing"><summary>${icon("records")}隊內討論與遠征日誌</summary>${renderBanterPanel("map")}${renderLog()}</details>
    </section>`;
  }

  function renderMapLayer(nodes) {
    const layer = nodes[0].layer;
    const visible = layer <= state.run.currentLayer + 1;
    return `<div class="map-layer ${visible ? "visible" : "fogged"} ${layer === state.run.currentLayer + 1 ? "current" : ""}">
      <span class="layer-number">${layer}</span><div class="map-node-row">${nodes.map((node) =>
        `<span class="map-node ${node.completed ? "completed" : ""}">${visible ? icon(node.completed ? "check" : node.type) : ""}${visible ? nodeTypeLabel(node.type) : "未知"}</span>`).join("")}</div></div>`;
  }

  function renderCombat() {
    const trialHand=state.practice?.formation && fan;
    const spread=trialHand && spreadHand;
    const encounter = core.encountersById[state.activeEncounterId];
    const party = core.getActiveParty(state);
    const enemies = state.activeEnemies;
    const node = currentMapNode(state);
    const boss = isBossEncounter(state, node);
    const selected = enemies.find(e => e.uid === state.selectedTargetId);
    const tutorial = state.run?.scenarioId === "tutorial";
    const queen = enemies.length === 1 && enemies[0].enemyId === "alien-queen";
    const backdrop = state.run?.scenarioId && !tutorial ? scenarioArt(state.run.scenarioId) : null;
    return `<section class="combat-layout formation ${boss ? "boss-fight" : ""} ${queen ? "hive-throne" : ""}${spread?" fan-table":""}">
      <div class="combat-status-bar">
        <div class="combat-status-title">
          <span class="eyebrow">${tutorial ? `序章 ${Number(state.run.tutorialStage || 0)+1} / 3` : `${node ? `第 ${node.layer} 層 · ${nodeTypeLabel(node.type)}` : "戰鬥"}`}</span>
          <h2>${escapeHtml(encounter.name)}</h2><span class="round">第 ${state.turn} 回合</span>
        </div>
        ${global.MainGodCaptain?.battleHint(state,escapeHtml) || ""}
        <div class="combat-status-metrics" aria-label="戰鬥資源摘要">
          ${!state.practice?.formation && queen ? '<button data-action="observe-queen">觀察皇后</button>' : ""}
          ${["drawPile","discardPile","exhaustedPile"].map((pile,i)=>`<button data-action="journal" data-page="${pile}">${icon("deck")} ${["抽牌","棄牌","耗盡"][i]} <b>${state[pile].length}</b></button>`).join("")}
        </div>
      </div>
      <div class="combat-stage" aria-label="敵我戰術桌">
        <div class="combat-columns">
          <div class="field-scenery" aria-hidden="true">${backdrop ? image(backdrop,"","field-horizon",false) : ""}<i></i></div>
          <div class="squad-stage" aria-hidden="true"></div>
          <div class="hand-reading" hidden></div>
          <div class="enemy-line combat-intent-strip" aria-label="敵人意圖" style="--enemy-count:${enemies.length}">
            ${boss && enemies.length===1 ? bossSeal(enemies[0]) : ""}${enemies.map(renderEnemy).join("")}
          </div>
          <div class="party-combat ${party.length > 3 ? "large-party" : ""}" style="--members:${party.length}">${party.map(renderCombatCharacter).join("")}</div>
        </div>
      </div>
      <section class="hand-zone">
        <div class="hand-zone-head">
          <div class="energy-glass" data-energy="${state.energy}" data-limit="${state.maxEnergy}" role="img" aria-label="能量 ${state.energy} / ${state.maxEnergy}">
            ${hud.dial(state.energy,state.maxEnergy)}
            <span class="charge-value"><b>${state.energy}</b><span>/ ${state.maxEnergy}</span></span>
            <span class="charge-name">${icon("surge")}能量</span>
          </div>
          <h3>手牌 ${state.hand.length}</h3>
          <div class="tactical-hint" role="status">${handHint(selected)}</div>
          <div class="hand-tools">
            <span class="hand-pages" hidden>
              <button data-slide="-1" aria-label="向左瀏覽手牌">${icon("next")}</button>
              <button data-slide="1" aria-label="向右瀏覽手牌">${icon("next")}</button>
            </span>
            <button class="nav-tool" data-action="journal" data-page="hand">${icon("deck")}手牌 ${state.hand.length}</button>
            ${trialHand?fan.switcher(spread):""}
          </div>
        </div>
        <div class="hand-card-grid${spread?" fan-rail":""}">${state.hand.map((card,index) => renderHandCard(card,index)).join("") || `<p class="empty-hand">手牌已用完，結束回合後重新抽牌。</p>`}</div>
        ${spread?fan.piles(state):""}
      </section>
      ${renderCombatCommandRail(selected)}
      <details class="combat-detail-drawer">
        <summary>完整戰鬥資料</summary>
        ${renderDynamicDifficultyPanel("compact")}${renderBanterPanel("combat")}
        ${renderEffectMatrix("combat")}${renderBondPanel("combat")}${renderLog()}
      </details>
    </section>`;
  }

  function formationSwitcher() {
    return `<div class="cast-switcher" aria-label="四人演練對手">${core.practiceBattles.map((battle,i)=>
      `<button data-action="formation-trial" data-id="${battle.id}" aria-label="重開演練，對戰${core.encountersById[battle.id].name}" aria-pressed="${state.activeEncounterId===battle.id}">${["蟲群","禁衛","皇后"][i]}</button>`
    ).join("")}</div>`;
  }

  // The illuminated section on either side of a solo boss is another view of its current HP.
  function bossSeal(enemy) {
    const hp = Math.max(0, Math.min(100, 100*enemy.hp/enemy.maxHp));
    const wing = `<path opacity=".6" d="M157 18Q4 200 157 382M129 38Q-5 200 129 362M104 54L80 85M104 346L80 315"/>
      <path class="notches" d="M145 26Q-3 200 145 374" pathLength="400" stroke-width="11" stroke-dasharray="1 6 2 6"/>
      <path opacity=".4" d="M163 46Q45 200 163 354" stroke-width="3"/>
      <path class="seal-life" d="M163 354Q45 200 163 46" stroke-dasharray="${hp} 100" pathLength="100" stroke-width="4"/>
      <path d="M6 200H146M72 145L61 175 41 200 61 225 72 255M77 160L93 200 77 240M13 200L22 194 31 200 22 206Z"/>
      <path fill="#130e0d" d="M39 200L67 166 95 200 67 234Z"/>
      <path class="seal-gem" fill="currentColor" d="M67 178L71 195 85 200 71 205 67 222 63 205 49 200 63 195Z"/>`;
    return `<svg aria-hidden="true" class="boss-seal${hp<=30 || enemy.phaseTwoTriggered?" enraged":""}" viewBox="0 0 700 400" preserveAspectRatio="none" stroke="currentColor" fill="none">
      <g>${wing}</g><g transform="translate(700,0) scale(-1,1)">${wing}</g></svg>`;
  }

  function handHint(selected) {
    const counter = state.combatFlags.counter ? `反擊 ${state.combatFlags.counter} 已就緒 · ` : "";
    const hasCard = state.hand.some(instance => !getCardDisabledReason(instance, core.effectiveCard(instance), core.getCardCost(state, instance)));
    if (state.combatFlags.resonance >= core.resonanceLimit) return counter + "共鳴已滿，可發動一次指令，也可留到下回合。";
    if (!hasCard) return counter + "已無可用手牌，請結束回合。";
    if (state.practice?.formation && spreadHand && state.turn===1 && !state.turnStats.cardsPlayed) {
      return global.matchMedia?.("(pointer: coarse)")?.matches ? "長按看牌，左右滑動，向上拖牌瞄準。" : "移到牌上看效果，點牌使用或拖向敵人。";
    }
    if (state.practice && state.turn===1 && !state.turnStats.cardsPlayed) return "向上拖牌瞄準敵人，或先點敵人再點牌。";
    return counter + `鎖定 ${escapeHtml(selected?.name || "敵方")} · 點牌使用，或拖曳到目標`;
  }

  function renderCombatCommandRail(selected) {
    const charge = state.combatFlags.resonance || 0;
    const ready = charge >= core.resonanceLimit && !state.turnStats.burstUsed;
    const last = state.turnStats.lastCardType;
    const contract = core.contracts.find(c=>c.id === state.run?.contractId);
    const help = state.turnStats.burstUsed ? "本回合已發動" : ready ? "選一項發動，或留到下回合" :
      last ? `上張為${cardTypeLabel({type:last})}，換類型可再蓄力` : "首張及換類型出牌各蓄 1 格";
    return `<aside class="command-rail" aria-label="指揮短欄">
        <div class="resonance ${ready ? "charged" : ""}">
          <div class="resonance-title"><h3>戰術共鳴</h3><div aria-label="共鳴 ${charge} / ${core.resonanceLimit}">${Array.from({length:core.resonanceLimit},(_,i)=>`<i class="${i < charge ? "lit" : ""}"></i>`).join("")}</div></div>
          <p>${help}</p>
          <div class="burst-list">${core.resonanceActions.map((a,i)=>`<button data-action="resonate" data-id="${a.id}" ${ready ? "" : "disabled"}>${icon(a.id)}<strong>${a.name}</strong><small>${a.text}</small><kbd>${"QWE"[i]}</kbd></button>`).join("")}</div>
        </div>
        <div class="locked-on"><span>選中敵人</span><strong>${escapeHtml(selected?.name || "無")}</strong></div>
        ${contract ? `<div class="contract-note">${contract.name} · ${contract.risk}</div>` : ""}
        <button class="end-turn" data-action="end-turn">結束回合 <kbd>R</kbd>${icon("next")}</button>
      </aside>`;
  }

  function renderBanterPanel(mode = "map") {
    const lines = (state.run?.banterFeed || state.run?.openingDiscussion || []).slice(mode === "combat" ? -3 : -4);
    if (!lines.length) return "";
    return `
      <section class="panel banter-panel ${mode === "combat" ? "compact" : ""}">
        <div class="section-heading"><div><span class="eyebrow">${mode === "combat" ? "戰場通訊" : "隊內討論"}</span><h2>${mode === "combat" ? "最新反應" : "目前判斷"}</h2></div></div>
        <div class="banter-stack">
          ${lines.map((line) => `<article><strong>${escapeHtml(line.speaker)}</strong><p>${escapeHtml(line.line)}</p></article>`).join("")}
        </div>
      </section>
    `;
  }

  function renderDynamicDifficultyPanel(mode = "full") {
    const value = state.run?.dynamicDifficulty;
    if (!value) return "";
    const label = value.mode === "infinite" ? value.label : value.mode === "super-hard" ? value.label : `動態難度 ${formatMultiplier(value.multiplier)}x`;
    const parts = [];
    if (value.progressPressure) parts.push(`進度 +${formatPercent(value.progressPressure)}`);
    if (value.streakPressure) parts.push(`連勝 +${formatPercent(value.streakPressure)}`);
    if (value.relief) parts.push(`失敗補償 -${formatPercent(value.relief)}`);
    if (!parts.length && value.mode === "normal") parts.push("基準難度");
    if (mode === "compact") return `<div class="difficulty-chip"><strong>${escapeHtml(label)}</strong><span>${parts.join(" · ") || "倍率穩定"}</span></div>`;
    return `<div class="difficulty-panel"><span>難度</span><strong>${escapeHtml(label)}</strong><p>${parts.join(" · ") || "沒有額外修正。"}</p></div>`;
  }

  function renderCombatCharacter(member) {
    const signature = core.cardsById[member.signatureCardId];
    const loadout = getMemberLoadout(member);
    const warning = member.hp <= member.maxHp * 0.25;
    return `<article class="combat-character faction-${member.factionId || "main"} ${core.isAlive(member) ? (warning ? "critical" : "") : "down"}" data-unit="${member.id}">
        ${image(characterArt(member.id), "", "combat-character-art")}
        <div class="combat-character-copy">
          <div class="character-top"><h3 title="${escapeHtml(member.name)}">${escapeHtml(member.name)}</h3>
            ${member.block ? `<span class="guard-value" aria-label="護甲 ${member.block}">${icon("aegis")}${member.block}</span>` : ""}${renderCharacterStatuses(member)}</div>
          ${renderMeter("生命", member.hp, member.maxHp, "hp")}
          ${renderMeter("壓力", member.stress, 100, "stress")}
          <div class="member-origin">${escapeHtml(member.role)} · ${formatEnergy(member.energyContribution)} 能量</div>
        </div>
        <div class="member-detail">${renderModifierChips("character", { member, loadout, signature })}</div>
      </article>`;
  }

  function renderEnemy(enemy,index) {
    const intent = core.getEnemyIntent(enemy);
    const selected = state.selectedTargetId === enemy.uid;
    const amount = ["attack","cleave"].includes(intent.kind) ? Math.max(0,intent.amount-enemy.weak) : intent.amount;
    const effects = enemy.stun ? "本回合已封鎖" : intentText({...intent,amount});
    return `<button class="enemy-unit intent-chip ${selected ? "selected" : ""} ${enemy.hp <= 0 ? "down" : ""}" data-action="select-target" data-enemy-id="${enemy.uid}" data-unit="${enemy.uid}" aria-pressed="${selected}" ${enemy.hp <= 0 ? "disabled" : ""}>
      ${image(enemyArt(enemy.enemyId), "", "enemy-art")}
      ${global.HiveArt?.has(enemy.enemyId) ? `<span class="creature-stage" data-hive="${enemy.enemyId}" data-hp="${enemy.hp/enemy.maxHp}" aria-hidden="true"></span>` : ""}
      <div class="intent ${enemy.stun ? "stun" : intent.kind}">${icon(({attack:"pierce",cleave:"battle",stress:"surge",guard:"aegis",regen:"aegis"})[intent.kind])}<span>${escapeHtml(effects)}</span></div>
      <div class="enemy-copy">
        <div class="enemy-headline"><h3>${escapeHtml(enemy.name)}</h3>${enemy.block ? `<span class="guard-value">${icon("aegis")}${enemy.block}</span>` : ""}</div>
        ${renderMeter("生命",enemy.hp,enemy.maxHp,"hp")}
        <span class="intent-name">${escapeHtml(intent.label)}${intent.targetMode === "random" ? " · 隨機" : ""}${enemy.stressAura ? ` · 壓力 +${enemy.stressAura}` : ""}</span>
        ${renderEnemyStatuses(enemy)}
      </div>
      ${selected && (enemy.phaseTwo || enemy.phaseTwoTriggered || !global.HiveArt?.has(enemy.enemyId)) ? `<span class="target-lock">${enemy.phaseTwoTriggered ? "第二階段" : enemy.phaseTwo ? "第一階段" : "目標鎖定"}</span>` : ""}
      ${enemy.hp <= 0 ? `<span class="foe-fallen">擊破</span>` : ""}
    </button>`;
  }

  // Use the same values as upgraded cards. The long story text remains
  // available in the reading strip, the hand journal and the accessible name.
  function cardSummary(card) {
    const labels=core.cardEffectText(card).replace(/。$/,"").replace("穿甲，","穿甲")
      .replace("最低生命治療","治療最低生命").replace("回復能量","能量 +").replace("穿甲傷害","穿甲")
      .replace("下次受擊反擊","受擊反擊").replace("壓力追加最多","壓力加成 ≤")
      .replace(" 追加穿甲 "," 穿甲 +").split("，");
    function short(line) {
      return escapeHtml(line).replace(/([+−-]?\d+%?)/g,"<b>$1</b>");
    }
    if (card.legend) {
      const main = labels.findIndex(label=>/追擊|受擊反擊/.test(label));
      if (main > 0) labels.unshift(...labels.splice(main,1));
      for (let i=1; i<labels.length; i++) {
        labels[i] = labels[i].replace("治療最低生命","救援").replace("全隊護甲","護甲")
          .replace("全隊減壓","減壓").replace("全隊壓力","壓力").replace("追擊全體","全體")
          .replace("全隊治療","群療").replace("全體燃燒","群燃");
      }
    }
    return `<p class="brief${labels.length>3?" many":""}"><span>${short(labels[0])}</span>${labels.length>1?`<span>${labels.slice(1).map(short).join(" · ")}</span>`:""}</p>`;
  }

  function renderHandCard(instance, index, inspect = false) {
    const card = core.effectiveCard(instance);
    const cost = core.getCardCost(state, instance);
    const disabledReason = getCardDisabledReason(instance, card, cost);
    const owner = instance.ownerId ? core.charactersById[instance.ownerId] : null;
    const bloodline = owner ? core.bloodlinesByCharacterId[owner.id] : null;
    const bloodlineUnlocked = Boolean(bloodline && (bloodline.tutorialOnly || state.permanentUpgrades.bloodlines.includes(owner.id)));
    const charges = !disabledReason && core.resonanceGain(state,card.type);
    const tag = inspect ? "article" : "button";
    const brief = inspect ? "" : cardSummary(card);
    const size = Array.from(card.name).reduce((w,s)=>w+(s.charCodeAt(0)<128?.55:1),0);
    const film = movies?.match(instance.ownerId, card.id);
    const personal = !owner && card.category==="signature" && global.MainGodCaptain?.origin(state)?.cardId===card.id;
    const captainMark = card.captain || personal ? `data-captain-skill="${card.legend?"legend":card.captain?"assist":"origin"}"` : "";
    const action = inspect ? captainMark : `${captainMark} aria-label="${escapeHtml(card.name)}，${cost} 能量。${escapeHtml(card.text)}" data-action="play-card" data-card-uid="${instance.uid}" ${disabledReason ? "disabled" : ""}`;
    const captainArt = card.legend ? signatureArt(core.charactersById[card.mentorId].signatureCardId) : null;
    const rarity = card.legend ? "傳奇" : card.captain ? "隊長技" : personal ? "性格" : cardRarityLabel(card);
    if (!inspect && state.practice?.formation && spreadHand && fan) {
      return fan.card({action,card,owner,cost,brief,size,index,film,charges,disabledReason,
        art:captainArt?{...art,skillArt:()=>captainArt}:art,rarity,type:cardTypeLabel(card),escapeHtml});
    }
    return `<${tag} class="skill-card ${card.type} ${card.rarity} rarity-${cardRarityTier(card)}" ${action}>
        ${captainMark ? `<span class="card-frame rarity-ur">${image(captainArt || skillArt(card.id),card.name+"插畫","skill-art")}<span class="rarity-mark">${rarity}</span></span>` : renderCardArtFrame(card)}${film ? '<span class="card-film" title="有專屬影片" aria-label="有專屬影片"></span>' : ""}<span class="cost">${card.unplayable ? "!" : cost}</span>
        <strong class="${size>10.5?"long-name":size>8?"compact-name":""}"><span>${escapeHtml(card.name).replace(/([·・])/g,"$1<wbr>")}</span></strong>
        ${inspect ? `<p>${escapeHtml(card.text)}</p>` : brief}
        <div class="card-caption"><span class="card-type">${cardTypeLabel(card)}${owner ? ` · ${escapeHtml(owner.name)}` : ""}</span>
        ${charges ? `<span class="gain" title="共鳴 +1" aria-label="共鳴 +1">✧</span>` : ""}${index < 9 ? `<kbd>${index+1}</kbd>` : ""}</div>
        ${disabledReason ? `<span class="disabled-reason">${escapeHtml(disabledReason)}</span>` : ""}
        <div class="extra-mods">${renderModifierChips("card", { instance, card, cost, owner, bloodline, bloodlineUnlocked })}
          ${bloodlineUnlocked ? `<p class="card-bloodline">血統附加：${bloodline.text}</p>` : ""}<span class="tags">${card.tags.join(" / ")}</span>
        </div>
      </${tag}>`;
  }

  function renderVictoryHeading(boss) {
    const battle = state.run?.lastBattle;
    const encounter = core.encountersById[state.activeEncounterId];
    const metrics = battle ? [
      `${battle.turns} 回合`,
      battle.damage != null && `${battle.damage} 傷害`,
      battle.bursts != null && `${battle.bursts} 次共鳴`,
      `<i class="victory-credit">${prizes.emblem("rewardPoints")} +${battle.rewardPoints} 獎勵點</i>`
    ].filter(Boolean) : [];
    return `<header class="victory-heading">
      <div class="laurel">${crest()}</div>
      <span class="eyebrow">${escapeHtml(encounter?.name || "遠征")} · ${boss ? "首領擊破" : "戰鬥勝利"}</span>
      <h2>${boss ? "選取一件稀有戰利品" : state.rewardChoices.length ? "選擇一張戰利品卡牌" : "已收集全部可用卡牌"}</h2>
      ${metrics.length ? `<div class="victory-stats">${metrics.map(metric=>`<span>${metric}</span>`).join("")}</div>` : ""}
    </header>`;
  }

  function renderCardReward() {
    return `<section class="reward-layout victory">
        ${renderVictoryHeading(false)}
        <div class="reward-grid">${state.rewardChoices.map(renderRewardCard).join("")}</div>
        <button class="skip-reward" data-action="combat-reward" data-reward-id="skip"><strong>${state.rewardChoices.length ? "略過卡牌" : "回收殘件"}</strong><span>${prizes.emblem("rewardPoints")}獲得 ${data.economy?.skipCardReward || 150} 獎勵點</span>${icon("next")}</button>
        <details class="briefing"><summary>戰鬥日誌</summary>${renderLog()}</details>
      </section>`;
  }

  function renderRewardCard(card) {
    const ownership = cardOwnershipState(card.id);
    const upgrade = ownership.status === "upgrade" && core.effectiveCard({cardId:card.id,upgraded:true});
    return `
      <button class="skill-card reward-card ${card.type} ${card.rarity} rarity-${cardRarityTier(card)} ownership-${ownership.status}" data-action="combat-reward" data-reward-id="${card.id}">
        ${renderCardArtFrame(card)}<span class="cost">${upgrade ? upgrade.cost : card.cost}</span><strong>${escapeHtml(upgrade ? upgrade.name : card.name)}</strong>
        <span class="card-type">${cardRarityLabel(card)} · ${cardTypeLabel(card)}</span>
        ${upgrade ? `<span class="ownership-chip upgrade-ready">選擇後強化+</span>` : ""}
        <p>${escapeHtml(upgrade ? upgrade.text : card.text)}</p><span class="tags">${card.tags.join(" / ")}</span>
      </button>
    `;
  }

  function renderBossReward() {
    return `<section class="reward-layout victory crown">
        ${renderVictoryHeading(true)}
        <div class="choice-grid">${state.rewardChoices.map(renderBossRewardChoice).join("")}</div>
        <details class="briefing"><summary>戰鬥日誌</summary>${renderLog()}</details>
      </section>`;
  }

  function renderBossRewardChoice(reward) {
    const action = `data-action="boss-reward" data-reward-id="${reward.id}"`;
    if (reward.kind === "card") {
      const card = core.cardsById[reward.itemId];
      const ownership = cardOwnershipState(card.id);
      const plus = ownership.status === "upgrade" && core.effectiveCard({cardId:card.id,upgraded:true});
      return `<button class="loot-card boss-card-reward rarity-${cardRarityTier(card)} ownership-${ownership.status}" ${action}>
        ${renderCardArtFrame(card, "loot-art")}<span class="eyebrow">${rewardKindLabel(reward.kind)} · ${cardRarityLabel(card)}</span>
        <strong>${escapeHtml(plus ? plus.name : reward.name)}</strong>
        ${plus ? `<span class="ownership-chip upgrade-ready">領取後強化+</span>` : ""}
        <p>${escapeHtml(plus ? cardUpgradePreview(card,plus) : card.text)}</p></button>`;
    }
    const item = reward.kind === "equipment" && core.equipmentById[reward.itemId];
    const art = item ? equipmentArt(item.id) : "./src/assets/generated/reward-upgrade-token.webp";
    const duplicate = item && state.equipmentInventory.some(e=>e.equipmentId===item.id);
    const detail = duplicate ? duplicateGearText() : item ? equipmentEffectLabel(item,{}) : reward.text;
    return `<button class="loot-card" ${action}>${image(art, "", "loot-art")}
      <span class="eyebrow">${rewardKindLabel(reward.kind)}</span><strong>${escapeHtml(reward.name)}</strong>
      <p>${escapeHtml(detail)}</p></button>`;
  }

  function duplicateGearText() {
    return `已持有此裝備，回收可獲 ${data.economy?.duplicateEquipmentReward || 600} 獎勵點。`;
  }

  function renderTreasure() {
    const choices = state.pending?.choices || [];
    return `
      <section class="reward-layout victory">
        <div class="victory-heading"><span class="eyebrow">寶箱</span><h2>封存物資</h2><p>選取一項物資。每名隊員可以攜帶一件裝備。</p></div>
        <div class="choice-grid">
          ${choices.map((item) => renderEquipmentChoice(item, "treasure")).join("")}
          ${choices.length === 0 ? `<button class="loot-card" data-action="treasure" data-reward-id="salvage">${image("./src/assets/generated/reward-salvage-cache.webp", "", "loot-art")}<span class="eyebrow">替代獎勵</span><strong>回收裝備殘件</strong><p>所有唯一裝備均已持有，改為獲得 ${data.economy?.treasureSalvageReward || 700} 獎勵點。</p></button>` : ""}
          ${core.getAliveActiveParty(state).some((member) => member.passiveId === "artifact-sense") ? `<button class="loot-card" data-action="treasure" data-reward-id="qi-secret">${image(characterArt("qi-tengyi"), "", "loot-art")}<span class="eyebrow">齊騰一 · 鑑定</span><strong>辨認隱藏夾層</strong><p class="secret-prize">${prizes.emblem("sideStories")} 1 支線劇情　${prizes.emblem("rewardPoints")} ${data.economy?.qiSecretReward || 500} 獎勵點</p></button>` : ""}
        </div>
      </section>
    `;
  }

  function renderEquipmentChoice(item, action) {
    return `<button class="loot-card" data-action="${action}" data-reward-id="${item.id}">${image(equipmentArt(item.id), `${item.name}插畫`, "loot-art")}<span class="eyebrow">${rarityLabel(item.rarity)}裝備</span><strong>${item.name}</strong><p>${escapeHtml(equipmentEffectLabel(item,{}))}</p></button>`;
  }

  function openingTransmission(opening) {
    const lines = opening.dialogue || [];
    const speakers = lines.filter(v => v.speaker !== "主神");
    return scenes.dialogue(speakers.length ? [...speakers, ...lines.filter(v => v.speaker === "主神")] : lines, state.party, art);
  }

  function storyPath(id, steps) {
    if (!steps?.length) return "";
    return `<ol class="story-path" aria-label="已選行動">${steps.map((step,i) =>
      `<li>${step.detour ? `<em>改道</em>` : `<b>0${i+1}</b>`}${escapeHtml(stories.title(id,step))}</li>`).join("")}</ol>`;
  }

  function renderStoryEcho(scenario, lastStory) {
    return `<details class="story-echo"><summary>${icon("records")} <strong>${escapeHtml(lastStory.title)}</strong>
      <span>${escapeHtml(stories.episodes[scenario.id]?.beats[3] || lastStory.worldState)}</span><small>回顧</small></summary>
      ${storyPath(scenario.id,lastStory.steps)}<p>${escapeHtml(lastStory.storyImpact)} ${escapeHtml(lastStory.worldState)}</p></details>`;
  }

  function fieldOrder(step, sceneId, stage) {
    if (sceneId==="alien" && stories.radio[step.id.slice(6)]) {
      const order = stories.title(sceneId,step).replace(/[。！]$/,"");
      return step.detour ? `先放下手上的事。${order}！` : `${order}。`;
    }
    // Keep orders spoken aloud short. The literal option and the committed
    // path are already shown next to the current set of decisions.
    const route = state.pending.routes?.find(r=>r[stage===1?"stage1":"stage2"]?.id===step.id);
    const types = (route?.outcome?.effects || []).map(e=>e.type);
    const type = route?.routeType || "";
    const cue = (first,next)=> (step.detour ? "改道！" : "") + (stage===1 ? first : next);
    if (/rescue|signal/.test(step.id) || /救援|主角/.test(type) || types.includes("recover-character")) {
      return cue("把頻道留給傷員。要是有人回話，我要第一個聽到。","你守住出口，我去接人。先別收繩。");
    }
    if (/risk|curse|blood/.test(step.id) || /高壓|高代價/.test(type) || types.includes("damage-fraction")) {
      return cue("換我打頭陣。誰覺得撐不住，現在就說。","最後一次。看我舉手就撤，誰也別回頭。");
    }
    if (/supply|cache/.test(step.id) || /交易|物資|資源|武器/.test(type)) {
      return cue("留兩個人看著退路，其他人跟我清點能帶走的東西。","只拿用得上的。每個人都要空出一隻手。");
    }
    if (/balance|stable/.test(step.id) || types.includes("heal-party")) {
      return cue("先讓傷員過去。我來盯著後面。","清點人數。兩人一組，互相看看有沒有受傷。");
    }
    return cue("記下剛才的變化。下一次出現的時候叫我。","我盯著最前面。等它再動一下，我們一起上。");
  }

  function radioLines(scenario, steps, result) {
    const lines = [];
    const members = core.getAliveActiveParty(state);
    const player = state.party.find(v => v.id === "player-avatar");
    const stage = result ? 3 : steps.length;
    const id = scenario?.id;
    const actor = members.length ? members[stage % members.length] : player;
    const line = stories.transmissions[id]?.[stage];
    const say = (member, text) => {
      if (text && !lines.some(v=>v.line===text)) lines.push({ id:member?.id, speaker:member?.name || "隊內通訊", line:text });
    };
    if (result) {
      const stance = result.teamStance;
      if (result.dialogue?.length) lines.push(...result.dialogue);
      if (result.arrivals?.length) {
        const member = state.party.find(m => m.id === result.arrivals[0]);
        say(member, id==="alien" && member?.id==="zheng-zha" ? "記住我的敲法。兩短一長。別再讓那東西學會了。" :
          "聽得到嗎？我在你們這邊。下次行動，把我的名字也寫上去。");
      }
      say(actor,line);
      if (stance?.dialogue?.length) {
        for (const part of stance.dialogue) if (part.line && !lines.some(v=>v.line===part.line)) lines.push(part);
      } else if (stance?.reactions?.length) {
        for (const text of stance.reactions) {
          const [speaker, line] = text.split("：");
          if (line) lines.push({speaker, line});
        }
      }
      if (!lines.length) say(actor,result.worldState);
    } else if (stage) {
      const last = steps[stage-1];
      const reply = id==="alien" && stories.radio[last.id.slice(6)];
      say(actor,reply || line);
      say(player,fieldOrder(last,id,stage));
      if (reply && members.length>1) say(members[(stage+1) % members.length],line);
    } else {
      const lead = id==="alien" && ({
        "mou-gang":"我能撬開門。可牠要是衝過來，你們得替我守住背後。",
        "li-xiaoyi":"我試過敲兩下。門外那個……連停頓都學得一模一樣。"
      })[actor?.id];
      say(actor,lead || line || scenario?.eventText);
      const partner = members.find(m=>m.id!==actor?.id) || player;
      const wounded = members.find(m=>m.hp<m.maxHp*.5);
      if (id==="alien") {
        say(partner,"剛才那三下是從門後傳過來的。現在，頭頂的風管也在響。");
      } else if (wounded) {
        say(partner, wounded.id===partner?.id ? "我還能走。要是分頭行動，記得給我留一道記號。" :
          `${wounded.name}的傷口又裂開了。再往前走，我得騰一隻手扶著。`);
      } else {
        const mission = core.rescueMissionsForScenario(state,id)[0];
        if (mission) say(partner,`還有${core.charactersById[mission.characterId]?.name || "隊友"}沒回來。我去守住撤離點。`);
        else say(player,`收到。全隊在${stories.episodes[id]?.place || "現場"}待命，等我的信號。`);
      }
    }
    return scenes.dialogue(lines, state.party, art);
  }

  function choicePromise(choice, info) {
    const types = info.effects;
    const has = type => types.includes(type);
    if (!types.length) return escapeHtml(choice.text);
    const benefits = [
      has("recover-character") && "找回隊友", has("awaken-character") && "覺醒",
      types.some(t => t.startsWith("recruit-")) && "招募",
      has("reward-points") && "獎勵點", has("legendary-equipment") && "裝備", has("rare-card") && "稀有卡",
      has("shop-discount") && "商店折扣", (has("heal") || has("heal-party")) && "治療",
      (has("scenario-power") || has("run-power")) && "遠征增益", has("side-story") && "支線劇情"
    ].filter(Boolean);
    const risks = [has("damage-fraction") && "受傷", has("curse") && "詛咒", has("stress") && "壓力", has("spend-points") && "扣點"].filter(Boolean);
    return `<span>${benefits.slice(0,3).join(" · ") || "改寫局勢"}</span>${risks.length ? `<em>風險　${risks.join("／")}</em>` : ""}`;
  }

  function compactEffect(line) {
    return line.replace(/^(劇本增益|遠征增益).*? · (?:.+ · )?/, "")
      .replace("出戰成員現有生命","現有生命").replace("（至少保留 1）","")
      .replace(/^(隱藏角色|指定角色|劇情人物)加入：(.+)/,"$2 入隊")
      .replace(/（.+已持有或沒有候選人）/,"（補償）")
      .replace("出戰成員","").replace("補給暗格已開放","開放暗格")
      .replace("支線劇情","支線");
  }

  function choiceForecast(preview) {
    const gains = preview.rewards.map(compactEffect);
    const losses = preview.costs.map(compactEffect);
    if (preview.pressure < 0) gains.push("命運壓力 " + preview.pressure);
    if (preview.pressure > 0) losses.push("命運壓力 +" + preview.pressure);
    return `<span>${escapeHtml(gains.join(" · "))}</span>${losses.length ? `<em>${escapeHtml(losses.join(" · "))}</em>` : ""}`;
  }

  function optionPicture(choice, info, event) {
    if (choice.imageFile) return "./src/assets/generated/" + choice.imageFile;
    const key = choice.id;
    const actor = info.route?.outcome?.effects?.find(e=>e.characterId)?.characterId || event.hiddenProtagonistId;
    if (info.route?.rescueMissionId && actor) return characterArt(actor);
    if (/curse-prize|curse-ticket/.test(key)) return skillArt("cursed-cache");
    if (/blood-price|blood-bargain/.test(key)) return skillArt("adrenaline-rush");
    if (/sealed-reward/.test(key)) return "./src/assets/generated/reward-salvage-cache.webp";
    if (/rare-pattern/.test(key)) return "./src/assets/generated/reward-upgrade-token.webp";
    if (event.scenarioId === "alien") {
      if (/fixed-commit/.test(key)) return equipmentArt("tactical-battery");
      if (/support-route/.test(key)) return skillArt("field-medicine");
      if (/save-hidden/.test(key)) return skillArt("player-firefighter-rescue-line");
      if (/split-team/.test(key)) return "./src/assets/generated/story-fate-team-stance.webp";
      if (/force-window/.test(key)) return skillArt("player-firefighter-breaching-axe");
      if (/core-copy/.test(key)) return skillArt("clear-mind");
      if (/core-seal/.test(key)) return equipmentArt("medical-nanites");
      if (/scenario-power/.test(key)) return equipmentArt("anti-materiel-rifle");
      if (/core|sample/.test(key)) return enemyArt("alien-warrior");
      if (/theme/.test(key)) return skillArt("focus-fire");
      if (/signal-save|rescue-lock|fate-rescue/.test(key)) return "./src/assets/generated/story-fate-rescue-mission.webp";
      if (/risk|costly|curse|blood/.test(key)) return enemyArt("alien-queen");
    }
    if (/support-route|stable|balance/.test(key)) return skillArt("field-medicine");
    if (/risk|blood|curse|costly|overdraw|pressure$/.test(key)) return "./src/assets/generated/story-fate-pressure-boss.webp";
    if (/cache|reward|equip|treasure|supply|sealed/.test(key)) return "./src/assets/generated/reward-salvage-cache.webp";
    if (/split|fate-rescue|sacrifice|support|rescue-mission/.test(key)) return "./src/assets/generated/story-fate-rescue-mission.webp";
    if (actor && info.effects.some(e=>e.startsWith("recruit"))) return characterArt(actor);
    if (/core|power|rare|theme/.test(key)) {
      const cardId = core.charactersById[actor]?.signatureCardId;
      if (cardId) return skillArt(cardId);
    }
    return "./src/assets/generated/ui-main-god-nexus.webp";
  }

  function memberForecast(preview) {
    const delta=(key,n,good)=> n ? `<em class="${good?"up":"down"}">${key} ${n>0?"+":""}${n}</em>` : "";
    return `<span class="change-forecast" hidden>${preview.members.map(row=>{
      const m = state.party.find(v=>v.id===row.id);
      return `<span>${escapeHtml(m?.name || "隊員")} ${delta("生命",row.hp,row.hp>0)} ${delta("壓力",row.stress,row.stress<0)}</span>`;
    }).join("") || "原有隊員的生命與壓力維持不變"}</span>`;
  }

  function renderEventChoice({choice,info}, index, event) {
    const title = stories.title(event.scenarioId, choice);
    const type = info.stage === 1 ? choice.routeType || "奇遇" : info.detour ? "改道" : "延續";
    const risk = Boolean(info.preview?.costs.length || info.preview?.pressure > 0);
    return `<button class="decision event-choice${info.detour?" detour":""}${risk?" toll":""}"
      style="--order:${index}" data-action="event" data-option-id="${escapeHtml(choice.id)}">
      <span class="decision-figure">${image(optionPicture(choice,info,event),"","choice-art")}<i>0${index+1}</i></span>
      <span class="decision-copy"><span class="decision-title"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(type)}</small></span>
        <span class="decision-terms">${info.preview ? choiceForecast(info.preview) : choicePromise(choice,info)}</span>
        ${info.preview ? memberForecast(info.preview) : ""}
      </span>${icon("next")}
    </button>`;
  }

  function renderEvent() {
    const event = state.pending || {};
    const scenario = core.scenariosById[event.scenarioId || state.run?.scenarioId];
    const id = scenario?.id;
    const episode = stories.episodes[id];
    const stage = event.stage || 1;
    const steps = core.eventSteps(event);
    const last = steps.at(-1);
    const previous = last && event.routes?.find(r => r[stage===2?"stage1":"stage2"].id === last.id)?.[stage===2?"stage1":"stage2"];
    const choices = (event.choices || []).map(choice => ({ choice, info:core.eventChoiceInfo(state,choice) }));
    choices.sort((a,b)=>Number(a.info.detour)-Number(b.info.detour));
    const rescue = id ? core.rescueMissionsForScenario(state,id) : [];
    const fate = id ? core.scenarioFateStatus(state,id) : null;
    const target = scenario?.opening?.panels?.at(-1)?.enemyId;
    const queen = target === "alien-queen" && stage === 3 && !previous?.imageFile;
    const portrait = event.hiddenProtagonistId;
    const focus = stage === 2 && portrait && /rescue|fixed-signal/.test(last?.id || "");
    const background = previous?.imageFile ? "./src/assets/generated/" + previous.imageFile :
      focus ? characterArt(portrait) :
      stage === 2 && scenario?.opening?.panels?.[1]?.enemyId ? enemyArt(scenario.opening.panels[1].enemyId) :
      stage === 3 && target && !queen ? enemyArt(target) :
      id ? scenarioArt(id) : "./src/assets/generated/ui-main-god-nexus.webp";
    const actionText = stories.response(id,last);
    const beat = episode?.beats[stage-1] || scenario?.eventText;
    const question = ["","先做甚麼？","下一步怎樣走？","最後，如何抉擇？"][stage];
    const help = stage === 3 ? "選定即結算，隊友亦會按立場改變壓力。" : "先選方向，第三幕才結算獎勵與代價。";
    return `<section class="chapter event-act act-${stage}">
      <div class="chapter-stage">
        ${image(background,"","chapter-art",false)}
        ${queen ? `<span class="creature-stage corridor-queen" aria-hidden="true"></span>` : ""}
        <div class="act-bar"><span>${escapeHtml(scenario?.name || "輪迴")}　·　奇遇</span>
        <ol>${["介入","深入","定局"].map((word,i)=>`<li class="${i+1===stage?"current":i<stage?"past":""}">${word}</li>`).join("")}</ol></div>
        <div class="chapter-text">
          <div class="eyebrow">${escapeHtml(scenario?.eventTitle || "失聯的訊號")}</div>
          <h2>${escapeHtml(episode?.place || "黑暗中的回應")}</h2>
          ${actionText?`<p class="chapter-response">${escapeHtml(actionText)}</p>`:""}
          <p>${escapeHtml(beat)}</p>
        </div>
        ${radioLines(scenario,steps)}
      </div>
      <div class="decisions">
        <div class="act-heading"><span>0${stage} <i>/ 03</i></span><h3>${question}</h3>
          ${stage === 3 && choices.some(v => v.info.preview) ? '<button class="forecast-toggle" data-action="inspect-team" aria-expanded="false">隊員試算</button>' : ""}
        </div>
        ${storyPath(id,steps)}
        ${rescue.length?`<p class="rescue-alert">待救援　${rescue.map(m=>escapeHtml(core.charactersById[m.characterId]?.name)).join("、")}</p>`:""}
        <div class="decision-rail">${choices.map((record,i)=>renderEventChoice(record,i,event)).join("")}</div>
        <div class="decision-note"><span>${help}</span><span>命運壓力 ${fate?.fatePressure || 0}/100</span></div>
      </div>
    </section>
    <details class="briefing field-notes"><summary>戰術桌　·　查看路線詳情與劇本線索</summary>
      ${renderScenarioRestScene(scenario,"奇遇前休整")}
      <p>${escapeHtml(scenario?.eventText || "")} ${escapeHtml(fate?.bossPreview?.labels?.join("、") || "")}</p>
      ${choices.map(({choice,info}, i)=>`<p><strong>0${i+1}　${escapeHtml(choice.routeType)}　${escapeHtml(stories.title(id,choice))}</strong>　${escapeHtml(choice.text)}${info.stage<3 && info.endings ? `（${info.endings} 個直通結局）` : ""}</p>`).join("")}
    </details>`;
  }

  function renderScenarioRestScene(scenario, label = "戰術桌") {
    const scene = scenarioRestScene(scenario);
    if (!scene) return "";
    const scenarioName = scenario?.name || "未知副本";
    return `
      <section class="tactical-rest-scene">
        ${image(`./src/assets/generated/${scene.fileName}`, `${scenarioName}休整戰術桌`, "tactical-rest-art")}
        <div class="tactical-rest-copy">
          <span class="eyebrow">${escapeHtml(label)} · ${escapeHtml(scenarioName)}</span>
          <strong>${escapeHtml(scene.title || "隊伍復盤")}</strong>
          <p>${escapeHtml(scene.text || "隊伍把敵人、補給、撤離口與主神提示攤在桌面，重新拆解下一步行動。")}</p>
        </div>
      </section>
    `;
  }

  function scenarioRestScene(scenario) {
    if (!scenario) return null;
    const dedicated = data.systemEncounterRestScenesByScenario?.[scenario.id];
    if (dedicated) return dedicated;
    const fallbackScenes = data.systemEncounterRestFallbackScenes || [];
    if (!fallbackScenes.length) return null;
    const fallback = fallbackScenes[stableIndex(scenario.id, fallbackScenes.length)];
    return {
      ...fallback,
      title: `${scenario.name}臨時戰術桌`,
      text: `${fallback.text} ${scenario.name}的劇情線索被暫時併入這張休整桌，等待下一次更深的改命路線。`
    };
  }

  function stableIndex(value, size) {
    if (!size) return 0;
    return String(value || "").split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % size;
  }

  function partyBalance(rows) {
    if (!rows?.length) return "";
    const change = (name,n,benefit)=>n ? `<span class="${benefit?"up":"down"}">${name} ${n>0?"+":""}${n}</span>` : "";
    return `<ul class="incident-roster">${rows.map(m=>{
      const who = state.party.find(p=>p.id===m.id);
      if (!who) return "";
      return `<li>${image(characterArt(who.id),"","receipt-face")}
        <b>${escapeHtml(who.name)}</b>${change("生命",m.hp,m.hp>0)}${change("壓力",m.stress,m.stress<0)}</li>`;
    }).join("")}</ul>`;
  }

  function supplyArt(item) {
    return item.gear ? equipmentArt(item.gear) : skillArt(item.skill);
  }

  function renderStorySupplies() {
    const offers = core.storySupplyOffers(state);
    const chosen = state.practice.supply;
    const battle = core.continueEventResult(state);
    const crew = core.getAliveActiveParty(battle);
    const block = crew.map(m=>m.block);
    const low = Math.min(...block), high = Math.max(...block);
    const gear = state.equipmentInventory.find(i=>state.run.acquiredEquipmentIds.includes(i.instanceId));
    const owner = gear && crew.find(m=>state.equipped[m.id]===gear.instanceId);
    const item = gear && core.equipmentById[gear.equipmentId];
    return `<section class="breach-supply" aria-label="進入皇后產卵室前的準備">
      ${offers.length ? `<header><h3>戰前補給箱</h3><span>限裝一件，改選退回原價</span></header>
        <div class="breach-crate" role="group" aria-label="選擇或取消本戰補給">
          ${offers.map(v=>{
            const active = chosen?.id===v.id;
            return `<button data-action="story-supply" data-id="${v.id}" aria-pressed="${active}">
              ${image(supplyArt(v),"","supply-art",false)}
              <strong>${v.name}</strong><small>${v.detail}</small>
              <span>${active ? "已裝上 · 卸下" : v.stories ? "1 支線" : v.points+" 點"}</span>
            </button>`;
          }).join("")}
        </div>` : ""}
      ${owner ? `<div class="issued-gear">${image(equipmentArt(item.id),"","supply-art",false)}
        <div><strong>${escapeHtml(owner.name)}已穿戴${escapeHtml(item.name)}</strong>
        <p>${escapeHtml(equipmentEffectLabel(item,gear))}</p></div></div>` : ""}
      <div class="breach-forecast" role="status"><strong>皇后生命 ${battle.activeEnemies[0].hp}</strong>
        <span>我方 ${crew.length} 人</span><span>能量 ${battle.energy}</span><span>護甲 ${low===high ? low : low+"–"+high}</span>
      </div>
    </section>`;
  }

  function renderEventResult() {
    const result = state.pending?.result || {};
    const scenario = core.scenariosById[state.pending?.scenarioId || state.run?.scenarioId];
    const id = scenario?.id;
    const episode = stories.episodes[id];
    const settled = result.settled;
    const rewards = settled?.rewards || result.rewards || [];
    const costs = settled?.costs || result.costs || [];
    const oldSteps = result.steps || [];
    const drama = stories.response(id,oldSteps.at(-1)) || result.text;
    const change = settled?.pressure;
    const meter = result.fatePressure == null ? "" : `<div class="pressure-meter"><span>輪迴壓力</span>
      <progress max="100" value="${Number(result.fatePressure)}" aria-label="命運壓力"></progress>
      <span>${change ? `${result.fatePressure-change} → ` : ""}${result.fatePressure}/100 · ${escapeHtml(result.pressureLevel?.label || "穩定")}</span></div>`;
    const outcomeArt = result.imageFile || !scenario ? eventResultArt(result) :
      result.arrivals?.length ? characterArt(result.arrivals[0]) :
      result.teamStance?.kind==="risk" ? eventResultArt(result) : scenarioArt(id);
    const short = state.practice?.story;
    return `<section class="chapter chapter-ending event-result-screen${short?" breach-result":""}">
      <div class="chapter-stage">
        ${image(outcomeArt,"奇遇結局劇情圖","chapter-art",false)}
        <div class="act-bar"><span>${escapeHtml(scenario?.name || result.scenarioName || "輪迴")}　·　奇遇結局</span>
          <span>${escapeHtml(result.routeType || "")}</span></div>
        <div class="chapter-text"><div class="eyebrow">${escapeHtml(episode?.place || "收束")}</div>
          <h2>${escapeHtml(result.title || "夜盡天明")}</h2>
          <p>${escapeHtml(drama)}</p>
          ${episode?`<p class="echo-line">${escapeHtml(short ? "隔離艙安靜下來。走廊盡頭的大門開始上升，利爪從門底探了進來。" : episode.beats[3])}</p>`:""}
        </div>
        ${radioLines(scenario,oldSteps,result)}
      </div>
      <div class="decisions ending-ledger">
        ${storyPath(id,oldSteps)}
        <section class="settled-list"><h3>${icon("treasure")} 獎勵</h3>${renderResultList(rewards,true)}</section>
        <section class="settled-list price"><h3>${icon("surge")} 代價</h3>${costs.length ? renderResultList(costs) : "<p>沒有額外扣除。</p>"}</section>
        ${partyBalance(settled?.members)}
        ${meter}
        ${short ? renderStorySupplies() : `<section class="ending-impact"><h3>劇情影響</h3><p>${escapeHtml(result.storyImpact || result.worldState || "隊伍記住了這次選擇。")}</p></section>`}
        <div class="ending-actions">${replayButton(result.arrivals)}
          <button class="primary-action" data-action="continue-event-result">${state.practice?.story ? result.arrivals?.length ? "帶上增援，迎戰皇后" : "迎戰皇后" : "確認後果，返回路線圖"} ${icon("next")}</button>
        </div>
      </div>
    </section>
    <details class="briefing field-notes"><summary>世界狀態、隊友立場與對話劇本</summary>
      <p>${escapeHtml(result.text)} ${escapeHtml(result.worldState)}</p>
      ${short ? `<p>${escapeHtml(result.storyImpact)} 本次補給和獲得的獎勵只在短篇中有效。</p>` : ""}
      ${result.dialogue?.length ? renderDialogueLines(result.dialogue) : ""}
      ${result.teamStance ? `<strong>隊友立場</strong><p>${escapeHtml(result.teamStance.summary)}</p>${renderResultList(result.teamStance.reactions || [])}` : ""}
    </details>`;
  }

  function renderResultList(items,paid=false) {
    return items.length ? `<ul>${items.map((item) => `<li>${paid?prizes.result(item):""}${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>無</p>";
  }

  function eventResultArt(result) {
    if (result?.imageFile) return `./src/assets/generated/${result.imageFile}`;
    const joined = [
      result?.title,
      result?.text,
      result?.routeType,
      result?.storyImpact,
      result?.worldState,
      ...(result?.rewards || []),
      ...(result?.costs || [])
    ].filter(Boolean).join(" ");
    if (/黑化|失散|變強歸來|hardened|dark/i.test(joined)) return "./src/assets/generated/story-fate-dark-return.webp";
    if (/救援|救回|復活|重傷|復健|rescue|revival/i.test(joined)) return "./src/assets/generated/story-fate-rescue-mission.webp";
    if (/高代價|詛咒|半血|命運壓力|Boss|高壓|risk|curse|blood/i.test(joined)) return "./src/assets/generated/story-fate-pressure-boss.webp";
    if (result?.teamStance) return "./src/assets/generated/story-fate-team-stance.webp";
    return "./src/assets/generated/story-fate-pressure-boss.webp";
  }

  function renderDialogueLines(lines) {
    return `<div class="event-dialogue-lines">${lines.map((line) => `<p><strong>${escapeHtml(line.speaker || "隊伍")}</strong><span>${escapeHtml(line.line || "")}</span></p>`).join("")}</div>`;
  }

  function renderCamp() {
    const scenario = core.scenariosById[state.run?.scenarioId];
    const forecast = core.campAction(state,"heal");
    const rows = core.getActiveParty(state).map(member=>{
      const healed = forecast.party.find(m=>m.id===member.id);
      return `<span class="treatment">
        ${image(characterArt(member.id),"","treatment-face")}
        <span><b>${escapeHtml(member.name)}</b><span class="treatment-track"><i style="width:${member.hp*100/member.maxHp}%"></i><em style="width:${(healed.hp-member.hp)*100/member.maxHp}%"></em></span></span>
        <span>${member.hp} → <b>${healed.hp}</b><small>壓力 ${member.stress} → ${healed.stress}</small></span>
      </span>`;
    });
    const choices = [];
    function option(action,id,art,label,name,diff) {
      choices.push(`<button class="camp-choice" data-action="camp" data-camp-action="${action}" data-target-id="${escapeHtml(id)}">
        ${image(art,"","camp-art")}<span><small>${escapeHtml(label)}</small><strong>${escapeHtml(name)}<b>＋</b></strong><span>${escapeHtml(diff)}</span></span>
      </button>`);
    }
    function cardOption(cardId,targetId,owner) {
      const base = core.cardsById[cardId];
      if (!base?.upgrade) return;
      const plus = core.effectiveCard({cardId,upgraded:true});
      option(owner?"upgrade-signature":"upgrade-deck",targetId,skillArt(cardId),owner?`${owner} · 專屬`:"一般牌",base.name,cardUpgradePreview(base,plus));
    }
    for (const member of core.getActiveParty(state)) {
      if (!state.permanentUpgrades.signatures.includes(member.id)) cardOption(member.signatureCardId,member.id,member.name);
    }
    for (const entry of state.equipmentInventory) {
      if (entry.upgraded) continue;
      const item = core.equipmentById[entry.equipmentId];
      option("upgrade-equipment",entry.instanceId,equipmentArt(item.id),"裝備",item.name,
        `${equipmentEffectLabel(item,entry)} → +${item.upgradedAmount ?? item.amount}`);
    }
    for (const entry of state.deck) {
      if (!entry.upgraded && core.cardsById[entry.cardId].category==="general") cardOption(entry.cardId,entry.instanceId);
    }
    return `<section class="camp-layout">
      <div class="camp-title"><div><span class="eyebrow">戰地休整</span><h2>補給與淬鍊</h2></div>
        <p>全隊急救或強化一項。選定後返回路線。</p></div>
      <div class="rest-table">
        ${renderScenarioRestScene(scenario,"整頓戰術桌")}
        <button class="heal-choice" data-action="camp" data-camp-action="heal">
          <span class="heal-head">${image(skillArt("field-medicine"),"","med-kit")}<span><strong>主神急救</strong><small>全體出戰隊員恢復 30% 生命，壓力 −15</small></span><b>＋</b></span>
          <span class="triage">${rows.join("")}</span>
        </button>
      </div>
      ${choices.length?`<div class="camp-heading"><h3>淬鍊強化</h3><span>選擇一項</span></div><div class="camp-grid">${choices.join("")}</div>`:""}
      <details class="briefing"><summary>調整隊員裝備</summary>${renderEquipmentManagement()}</details>
    </section>`;
  }

  function companion(member) {
    const actor = member || core.getActiveParty(state)[0] || state.party[0];
    if(!actor)return "";
    return `<button class="hub-companion" data-action="show-cast" data-character-id="${actor.id}" title="查看角色動作">
      <span class="cast-preview" data-actor="${actor.id}" aria-hidden="true"></span>
      <span class="companion-name">${escapeHtml(actor.name)}</span>
      <span>角色動作 ›</span>
    </button>`;
  }

  function openLobby() {
    if (atTitle || state.screen !== "hub" || !lobby) return;
    fx?.clear();
    hubView = "home";
    if (lobby.pinned() && !practiceOrigin?.chuPreview) lobby.reset();
    global.MainGodCrossing?.cut("home",lobby.background());
    audio?.play("ui.menu");
    render();
  }

  function openPanel(destination) {
    if (atTitle || state.screen !== "hub") return;
    if (destination === "summon" || destination === "profile") {
      hubView = destination;
      audio?.play("story.decision");
      return render();
    }
    const tabId = ["gear","bonds"].includes(destination) ? "roster" : destination;
    if (!["deployment","roster","growth","shop"].includes(tabId)) return;
    if (tabId === "roster") {
      rosterView = destination === "roster" ? "members" : destination;
      if (state.party.some(m=>m.id===lobby.selected())) rosterFocus = lobby.selected();
    }
    hubView = "panel";
    dispatch(core.setHubTab(state,tabId),{action:"hub-tab",tabId});
  }

  function renderSummon() {
    const available = data.characters.filter(c=>!c.tutorialOnly && !c.playerOnly && !state.party.some(m=>m.id===c.id));
    const trial = state.practice;
    return `<section class="summon-stage">
      <div class="summon-plate" aria-hidden="true">${["zero","zheng-zha","zhan-lan"].map((id,i)=>`<div class="summon-cut" style="--i:${i}">${image(lobby.face(id),"","summon-print",false)}</div>`).join("")}</div>
      <div class="summon-copy">
        <span class="ink-caption">RECRUIT　/　${trial ? "獨立演練" : "遠征集結"}</span><h2>輪迴<b>招募</b></h2>
        ${trial ? `<p>抽出最多三名未入隊的輪迴者，挑選一人加入演練小隊。已有三人出戰時，新人先進入候補。</p>
          <p>免費試抽，離開演練後重置。</p>
          <button class="ink-cta" data-action="practice-draw" ${available.length?"":"disabled"}>${available.length ? "抽取候選角色" : "已全員集結"}${icon("next")}</button>` :
          `<p>投放前，主神會從劇本名單抽出最多三名候選隊員。選中一人，永久加入${escapeHtml(state.teamName || "中洲隊")}。</p>
          <p>沒有合適人選時會直接進入劇本。</p>
          <button class="ink-cta" data-action="lobby-panel" data-destination="deployment">選擇出戰劇本 ${icon("next")}</button>`}
        <button class="summon-roster" data-action="lobby-panel" data-destination="roster">查看隊員　·　${combatMembers().length} 人 ${icon("next")}</button>
      </div>
    </section>`;
  }

  function renderHub() {
    if (hubView === "home") return lobby.home();
    if (hubView === "summon") return renderSummon();
    if (hubView === "profile") return renderLeadProfile();
    const tab = state.hubTab || "deployment";
    const teamName = escapeHtml(state.teamName || "中洲隊");
    return `
      <section class="hub-layout ${state.practice?"training":""}" data-hub="${tab}">
        <nav class="hub-tabs" role="tablist" aria-label="主神空間功能">
          ${renderHubTab("deployment", state.practice?"模擬挑戰":"出戰部署", state.practice?"選擇對手":"選劇本與編隊", tab)}
          ${renderHubTab("roster", "角色整備", "人物、生命與裝備", tab)}
          ${renderHubTab("growth", "隊長強化", "技法、血統與裝備", tab)}
          ${renderHubTab("shop", "強化商店", "永久強化與兌換", tab)}
        </nav>
        <section id="hub-workspace" class="hub-workspace" role="tabpanel" aria-labelledby="hub-tab-${tab}" tabindex="0">${tab === "roster" ? renderRosterHub() : tab === "growth" ? renderGrowthHub() : tab === "shop" ? renderShopHub() : state.practice ? renderPracticeHub() : renderDeploymentHub()}</section>
        ${!state.practice ? `<footer class="squad-ledger">
          <strong>${teamName}</strong>
          <details class="rename"><summary>更改隊名</summary><div class="team-rename">
            <input id="team-name-input" type="text" maxlength="16" value="${teamName}" aria-label="隊伍名稱">
            <button data-action="rename-team">確認改名</button>
          </div></details>
          <span>已招募　${combatMembers().length} / ${data.characters.filter(m=>!m.tutorialOnly && !m.playerOnly).length}</span>
          <span>永久牌組　${state.deck.length}</span>
          ${tab==="deployment" ? companion() : ""}
        </footer>` : ""}
        <details class="hub-detail-drawer">
          <summary>作戰中樞與加成來源</summary>
          ${renderEffectMatrix("hub")}
        </details>
      </section>
    `;
  }

  function renderHubTab(id, title, subtitle, activeTab) {
    const active = activeTab === id;
    const symbol = {deployment:"atlas",roster:"records",growth:"surge",shop:"deck"}[id];
    return `<button id="hub-tab-${id}" class="hub-tab ${active ? "active" : ""}" role="tab" aria-selected="${active}" aria-controls="hub-workspace" tabindex="${active ? "0" : "-1"}" data-action="hub-tab" data-tab-id="${id}" title="${subtitle}">${icon(symbol)}<strong>${title}</strong><span>${subtitle}</span></button>`;
  }

  function renderGrowthHub() {
    const growth = state.playerGrowth || {};
    const player = state.party.find((member) => member.id === "player-avatar");
    const purchasedTags = (growth.purchasedTags || []).map((id) => core.customTagsById[id]).filter(Boolean);
    const offers = (growth.tagOffers || []).map((id) => core.customTagsById[id]).filter(Boolean);
    const mutations = (growth.mutations || []).map((id) => core.customMutationsById[id]).filter(Boolean);
    const activeMutation = core.customMutationsById[growth.activeMutationId] || null;
    const activeTagIds = Array.isArray(growth.activeTagIds) ? growth.activeTagIds : [];
    const activeTags = activeTagIds.map((id) => core.customTagsById[id]).filter(Boolean);
    const supportEquipmentIds = Array.isArray(growth.supportEquipmentIds) ? growth.supportEquipmentIds.filter(Boolean) : [];
    if (!growthView.stat) {
      const closest = [...data.customStats].sort((a,b) => growth.stats[b.id]%100 - growth.stats[a.id]%100);
      growthView.stat = closest[0].id;
    }
    const branchName = activeMutation?.name || activeTags.at(-1)?.name || (purchasedTags.length ? "未啟用血統" : "未植入血統");
    return `
      <section class="growth-console" data-panel="${growthView.page}">
        <nav class="market-nav" aria-label="隊長強化分類">
          ${[["captain","技法星盤"],["stats","六維強化"],["tags","血統植入"],["support","支援配置"]].map(([id,label])=>`<button data-growth-page="${id}" aria-pressed="${id===growthView.page}">${label}</button>`).join("")}
        </nav>
        <div data-growth="captain" ${growthView.page==="captain"?"":"hidden"}></div>
        <aside class="growth-identity-panel">
          ${image(state.playerProfile ? professionArt(state.playerProfile.professionId,state.playerProfile.gender) : customGrowthArt(), player?.name || "輪迴隊長", "growth-portrait")}
          <div class="awakening-index" aria-hidden="true"><b>07</b><span>SUPPORT</span></div>
          ${growth.art ? `<div class="blood-seal">${image(growth.art,branchName,"growth-blood-art")}</div>` : ""}
          <div class="growth-identity-copy">
            <span class="eyebrow">固定隊長　／　不佔出戰位</span>
            <h2>${escapeHtml(player?.name || state.playerProfile?.name || "無名者")}</h2>
            <p>${escapeHtml(player?.role || "輪迴隊長")} · ${escapeHtml(branchName)}</p>
          </div>
          <div class="growth-summary-grid">
            <div><span>已購標籤</span><strong>${purchasedTags.length}</strong></div>
            <div><span>生效血統</span><strong>${activeTags.length}<small>/2</small></strong></div>
            <div><span>變異槽</span><strong>${activeMutation ? 1 : 0}<small>/1</small></strong></div>
            <div><span>支援裝備</span><strong>${supportEquipmentIds.length}<small>/2</small></strong></div>
          </div>
        </aside>
        <section class="growth-main-stack">
          <section class="growth-stat-panel" aria-label="RPG 六維強化" data-growth="stats" ${growthView.page==="stats"?"":"hidden"}>
            <div class="radar-surface">
              ${renderGrowthRadar(growth.stats)}
            </div>
            ${data.customStats.map(renderGrowthStat).join("")}
            <details class="main-god-file">
              <summary>${icon("guide")} 主神檔案 <span>身體素質</span></summary>
              <p>鄭吒在主神空間查到六項身體素質，分別是智力、精神力、細胞活力、神經反應速度、肌肉組織強度與免疫力強度。</p>
              <p>本隊的六維強化採用卡牌戰鬥屬性。每累積 100 點即可提升一階，被動效果會套用到整隊。</p>
            </details>
          </section>
          <div data-growth="support" ${growthView.page==="support"?"":"hidden"}>${renderGrowthSupportPanel(purchasedTags, mutations)}</div>
          <div data-growth="tags" ${growthView.page==="tags"?"":"hidden"}>
          <section class="panel growth-offer-panel" aria-label="主神候選池">
            <div class="press-title"><h2>本輪血統 <em>IMPLANT</em></h2><p><b>${data.customTags.length}</b> 個標籤<i>/</i><b>${data.customMutations.length}</b> 條變異配方</p></div>
            ${global.MainGodCaptain?.trackingPanel(state,escapeHtml) || ""}
            <div class="growth-tag-grid">${offers.map((tag) => renderCustomTagCard(tag, "offer")).join("") || "<p class=\"empty-state\">所有標籤都已植入。</p>"}</div>
            <button class="secondary-action growth-reroll" data-action="reroll-custom-tags" ${state.rewardPoints < Number(data.economy?.customTagRefreshCost || 300) ? "disabled" : ""}>刷新候選 · ${data.economy?.customTagRefreshCost || 300} 點</button>
          </section>
          <section class="growth-library-row">
            <section class="panel">
              <div class="press-title"><h3>標籤矩陣 <em>${purchasedTags.length}</em></h3><p>已植入</p></div>
              <div class="growth-owned-list">${purchasedTags.map((tag) => renderCustomTagCard(tag, "owned")).join("") || "<p class=\"empty-state\">尚未購買任何標籤。</p>"}</div>
            </section>
            <section class="panel">
              <div class="press-title"><h3>解鎖變異 <em>${mutations.length}</em></h3></div>
              <div class="growth-mutation-list">${mutations.map(renderCustomMutation).join("") || "<p class=\"empty-state\">湊齊指定標籤後，變異會自動啟動。</p>"}</div>
            </section>
          </section>
          </div>
        </section>
      </section>
      <details class="briefing"><summary>強化日誌</summary>${renderLog()}</details>
    `;
  }

  function statArt(id) {
    return skillArt({
      strength:"jjk-divergent-fist", intelligence:"team-tactics", technique:"sniper-line",
      luck:"causality-bullet", speed:"shadow-step", stamina:"iron-guard"
    }[id]);
  }

  function radarPoint(index, radius) {
    const angle = index*Math.PI/3;
    return [200+radius*Math.sin(angle),200-radius*Math.cos(angle)].map(n=>Number(n.toFixed(2)));
  }

  function radarShape(stats, changeId, amount = 0) {
    const scale = Math.max(100,...data.customStats.map(({id})=>stats[id]+(id===changeId ? amount : 0)));
    return data.customStats.map(({id},i)=>radarPoint(i,129*(stats[id]+(id===changeId ? amount : 0))/scale));
  }

  function renderGrowthRadar(stats) {
    const current = radarShape(stats);
    const ring = radius => data.customStats.map((_,i)=>radarPoint(i,radius)).join(" ");
    return `<div class="stat-radar" role="group" aria-label="選擇要強化的屬性">
      <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="stat-field"><stop stop-color="#76fbf6" stop-opacity=".12"/><stop offset="1" stop-color="#76fbf6" stop-opacity=".62"/></radialGradient>
        </defs>
        <g stroke="currentColor">
          <circle cx="200" cy="200" r="171" opacity=".36"/>
          <circle cx="200" cy="200" r="144" stroke-dasharray="2 5.54" stroke-width="7" opacity=".7" class="chart-dial"/>
          <circle cx="200" cy="200" r="158" stroke-dasharray="108 58" stroke-width="4" opacity=".9"/>
          <polygon points="${ring(129)}" stroke-width="1.5" opacity=".85"/>
        </g>
        <g stroke="#a3cfda" stroke-opacity=".28">
          ${[.25,.50,.75].map(f=>`<polygon points="${ring(f*129)}"/>`).join("")}
          ${data.customStats.map((_,i)=>`<path d="M200 200L${radarPoint(i,129)}"/>`).join("")}
        </g>
        <polygon points="${current.join(" ")}" class="radar-fill"/>
        <polygon class="radar-forecast"/>
        ${current.map(([x,y],i)=>`<g data-vertex="${data.customStats[i].id}" class="${data.customStats[i].id===growthView.stat?"pointed":""}">
          <circle cx="${x}" cy="${y}" r="5" fill="#fffaf0"/>
          <circle cx="${x}" cy="${y}" r="10" stroke="#fffaf0" stroke-width="2"/>
        </g>`).join("")}
      </svg>
      ${crest()}
      ${data.customStats.map(({id,name},i)=>{
        const [x,y] = radarPoint(i,169);
        return `<button data-attribute="${id}" style="left:${x/4}%;top:${y/4}%" aria-pressed="${growthView.stat===id}" aria-controls="tune-${id}"><span>${name}</span><b>${stats[id]}</b></button>`;
      }).join("")}
    </div>`;
  }

  function renderGrowthStat(stat) {
    const value = Number(state.playerGrowth.stats[stat.id]);
    const tier = Math.floor(value/100);
    const progress = value%100;
    const needed = 100-progress;
    const pointCost = Number(data.economy?.customStatPointCost || 1000);
    const attuned = growthView.stat === stat.id;
    const purchase = (amount,label) => `<button data-action="buy-custom-stat" data-stat-id="${stat.id}" data-amount="${amount}" ${state.rewardPoints<pointCost*amount?"disabled":""}>
      <b>${label}</b><small>${(pointCost*amount).toLocaleString("en-US")} 點</small></button>`;
    return `<article id="tune-${stat.id}" data-altar="${stat.id}" class="stat-altar ${attuned?"attuned":""}" ${attuned?"":"hidden"}>
      <div class="altar-art">${image(statArt(stat.id),stat.name,"stat-art")}<span>第 ${tier} 階</span></div>
      <div class="altar-copy">
        <h2>${stat.name} <b class="stat-value">${value}</b><em class="future" aria-live="polite"></em></h2>
        <div class="growth-stat-track"><span style="width:${progress}%"></span><i style="left:${progress}%"></i></div>
        <p>${escapeHtml(stat.text)}</p>
        <small>距離第 ${tier+1} 階還差 ${needed} 點${state.rewardPoints<pointCost?` · 尚欠 ${pointCost-state.rewardPoints} 獎勵點`:""}</small>
      </div>
      <div class="growth-stat-actions">
        ${purchase(1,"+1")}${purchase(10,"+10")}
        ${needed!==1 && needed!==10 && state.rewardPoints>=pointCost*needed ? purchase(needed,`突破 +${needed}`):""}
      </div>
    </article>`;
  }

  function bindGrowth() {
    const zone = app.querySelector?.(".growth-console");
    if (!zone) return;
    // The action commits and rebuilds the hub before its click bubbles here.
    // Draw the effect on the new portrait, only for a confirmed change.
    const previous = state;
    zone.addEventListener("click",event=>{
      if (state===previous) return;
      const control = event.target.closest("[data-action]");
      if (!control) return;
      const {action,statId} = control.dataset;
      if (!event.detail) {
        const target = control.closest(".support-picker-panel") ? '[data-support-slot][aria-pressed="true"]' :
          statId ? '[data-attribute][aria-pressed="true"]' : '[data-growth-page][aria-pressed="true"]';
        app.querySelector(target)?.focus();
      }
      if (document.documentElement.dataset.motion!=="full") return;
      const before = previous.playerGrowth, after = state.playerGrowth;
      if (action==="buy-custom-tag" && after.purchasedTags.length>before.purchasedTags.length) {
        animateGrowthPulse(true);
      } else if (action==="buy-custom-stat" && after.stats[statId]>before.stats[statId]) {
        animateGrowthPulse(core.customStatTier(state,statId)>core.customStatTier(previous,statId));
      }
    });
    const forecast = zone.querySelector(".radar-forecast");
    function preview(button) {
      const id = button?.dataset.statId;
      const amount = Number(button?.dataset.amount || 0);
      const stats = state.playerGrowth.stats;
      const panel = zone.querySelector(".attuned");
      if (panel.dataset.forecast === String(amount)) return;
      panel.dataset.forecast = String(amount);
      panel.querySelector(".future").textContent = amount ? `→ ${stats[id]+amount}` : "";
      panel.querySelector(".growth-stat-track i").style.width = `${amount?Math.min(100-stats[id]%100,amount):0}%`;
      if (amount) forecast.setAttribute("points",radarShape(stats,id,amount).join(" "));
      else forecast.removeAttribute("points");
    }
    let previewMutation = "";
    const showCaptain = () => global.MainGodCaptain?.mount(zone.querySelector('[data-growth="captain"]'), state, {
      art:{...art,signatureArt,equipmentArt}, escapeHtml, audio, previewMutation,
      commit:(next,destination="captain") => {
        growthView.page = destination;
        dispatch(next,{action:"equip-captain"});
        const panel = app.querySelector(destination === "tags" ? ".cap-track" : ".captain-lab");
        if (panel?.getBoundingClientRect().top<0) panel.scrollIntoView({block:"start"});
      },
      page:id => {
        zone.querySelector(`[data-growth-page="${id}"]`)?.click();
        if (zone.getBoundingClientRect().top<0) zone.scrollIntoView({block:"start"});
      }
    });
    if (growthView.page === "captain") showCaptain();
    zone.querySelectorAll("[data-cap-track]").forEach(button=>{
      button.onclick = () => {
        const captain = global.MainGodCaptain;
        if (button.dataset.capTrack === "view") {
          previewMutation = state.playerGrowth.captain?.trackingId;
          zone.querySelector('[data-growth-page="captain"]').click();
          previewMutation = "";
          if (zone.getBoundingClientRect().top<0) zone.scrollIntoView({block:"start"});
          return;
        }
        const refresh = button.dataset.capTrack === "refresh";
        const next = refresh ? captain.refreshTracked(state) : captain.track(state,null);
        if (next !== state) {
          audio?.play("card.turn",{gain:.74});
          dispatch(next,{action:refresh ? "reroll-custom-tags" : "equip-captain"});
        }
      };
    });
    zone.querySelectorAll("[data-growth-page]").forEach(button=>{
      button.onclick = () => {
        if (button.dataset.growthPage===growthView.page) return;
        growthView.page = button.dataset.growthPage;
        zone.dataset.panel = growthView.page;
        if (growthView.page === "captain") showCaptain();
        zone.querySelectorAll("[data-growth-page]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        zone.querySelectorAll("[data-growth]").forEach(el=>{el.hidden=el.dataset.growth!==growthView.page;});
        audio?.play("card.turn",{gain:.74});
        fx?.deal(zone.querySelector("[data-growth]:not([hidden])"));
      };
    });
    zone.querySelectorAll("[data-attribute]").forEach(button=>{
      button.onclick = () => {
        const id = button.dataset.attribute;
        if (growthView.stat===id) return;
        preview(null);
        growthView.stat = id;
        zone.querySelectorAll("[data-attribute]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        zone.querySelectorAll("[data-vertex]").forEach(el=>el.classList.toggle("pointed",el.dataset.vertex===id));
        zone.querySelectorAll("[data-altar]").forEach(el=>{
          el.hidden = el.dataset.altar!==id;
          el.classList.toggle("attuned",!el.hidden);
        });
        audio?.play("card.turn",{gain:.74});
      };
    });
    zone.querySelectorAll("[data-support-slot]").forEach(button=>{
      button.onclick = () => {
        if (button.getAttribute("aria-pressed")==="true") return;
        growthView.slot = Number(button.dataset.supportSlot);
        zone.querySelectorAll("[data-support-slot]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        zone.querySelectorAll(".support-picker-panel").forEach((panel,i)=>{panel.hidden=i!==growthView.slot;});
        audio?.play("card.turn",{gain:.74});
        fx?.deal(zone.querySelector(".support-picker-panel:not([hidden])"));
      };
    });
    zone.querySelectorAll('[data-action="buy-custom-stat"]:enabled').forEach(button=>{
      button.onpointermove = event=>{if(event.pointerType!=="touch") preview(button);};
      button.onfocus = ()=>preview(button);
      button.onpointerleave = button.onblur = ()=>preview(null);
    });
  }

  function animateGrowthPulse(awakening) {
    const portrait = app.querySelector(".growth-identity-panel");
    if (!portrait) return;
    const pulse = document.createElement("div");
    pulse.className = awakening ? "growth-motes awakening" : "growth-motes";
    pulse.setAttribute("aria-hidden","true");
    const count = awakening ? 32 : 12;
    for (let i=0;i<count;i++) {
      const spark = document.createElement("i");
      spark.style.left = `${6+(i*31)%86}%`;
      spark.style.top = awakening ? `${(i*47)%95}%` : "0";
      spark.style.animationDelay = `${(i*97)%430}ms`;
      pulse.append(spark);
    }
    portrait.append(pulse);
    global.setTimeout(()=>pulse.remove(),1450);
  }

  function renderGrowthSupportPanel(purchasedTags, mutations) {
    const growth = state.playerGrowth || {};
    const activeTagIds = Array.isArray(growth.activeTagIds) ? growth.activeTagIds : [];
    const activeTags = [0, 1].map((index) => core.customTagsById[activeTagIds[index]] || null);
    const supportEquipmentIds = Array.isArray(growth.supportEquipmentIds) ? [0, 1].map((index) => growth.supportEquipmentIds[index] || "") : ["", ""];
    const activeMutation = core.customMutationsById[growth.activeMutationId] || null;
    const slot = growthView.slot ?? (mutations.length ? 0 : purchasedTags.length ? 1 : 3);
    const picker = index=>`class="support-picker-panel" id="picker-${index}" ${slot===index?"":"hidden"}`;
    return `
      <section class="panel growth-support-panel" aria-label="隊長支援">
        <div class="press-title"><h2>血統與裝備槽 <em>SUPPORT</em></h2><p>選擇槽位，再指定血統或裝備</p></div>
        ${renderGrowthActiveLoadout(activeMutation, activeTags, supportEquipmentIds, slot)}
        <div class="growth-support-grid support-picker-grid">
          <article ${picker(0)}>
            <div class="support-picker-head"><strong>變異血統</strong><span>${activeMutation?"已啟用":"空槽"}</span></div>
            ${renderMutationPicker(mutations, growth.activeMutationId)}
          </article>
          ${[0, 1].map((index) => `<article ${picker(1+index)}>
            <div class="support-picker-head"><strong>一般血統 ${index + 1}</strong><span>${activeTagIds[index] ? "已啟用" : "空槽"}</span></div>
            ${renderTagSlotPicker(purchasedTags, index, activeTagIds)}
          </article>`).join("")}
          ${[0, 1].map((index) => `<article ${picker(3+index)}>
            <div class="support-picker-head"><strong>支援裝備 ${index + 1}</strong><span>${supportEquipmentIds[index] ? "已裝備" : "空槽"}</span></div>
            ${renderSupportEquipmentPicker(index, supportEquipmentIds)}
          </article>`).join("")}
        </div>
      </section>
    `;
  }

  function renderGrowthActiveLoadout(activeMutation, activeTags, supportEquipmentIds, selectedSlot) {
    const slots = [
      {
        type: "變異血統",
        title: activeMutation?.name || "未配置",
        text: activeMutation?.text || "湊齊標籤可解鎖變異。",
        art: activeMutation?.art || customGrowthArt()
      },
      ...[0, 1].map((index) => {
        const tag = activeTags[index];
        return {
          type: `一般血統 ${index + 1}`,
          title: tag?.name || "未配置",
          text: tag?.text || "可配置已植入的血統。",
          art: tag?.art || "./src/assets/generated/source-cover-main-god.webp"
        };
      }),
      ...[0, 1].map((index) => {
        const entry = state.equipmentInventory.find((item) => item.instanceId === supportEquipmentIds[index]);
        const item = entry ? core.equipmentById[entry.equipmentId] : null;
        return {
          type: `支援裝備 ${index + 1}`,
          title: item ? `${item.name}${entry.upgraded ? "+" : ""}` : "未配置",
          text: item ? equipmentEffectLabel(item, entry) : "加成全隊，不佔前排。",
          art: item ? equipmentArt(item.id) : "./src/assets/generated/reward-salvage-cache.webp"
        };
      })
    ];
    return `<div class="growth-active-loadout" role="group" aria-label="切換支援槽位">
      ${slots.map((slot,i) => `<button type="button" class="support-slot-card ${slot.title === "未配置" ? "empty" : ""}" aria-pressed="${selectedSlot===i}" aria-controls="picker-${i}" data-support-slot="${i}">
        ${image(slot.art, "", "support-slot-art")}
        <span>${escapeHtml(slot.type)}</span><strong>${escapeHtml(slot.title)}</strong><small>${escapeHtml(slot.text)}</small>
      </button>`).join("")}
    </div>`;
  }

  function renderMutationPicker(mutations, activeMutationId) {
    return `<div class="support-pick-list">
      <button class="support-pick-card empty ${activeMutationId ? "" : "selected"}" aria-pressed="${!activeMutationId}" data-action="set-custom-mutation" data-mutation-id="">
        <span class="support-pick-art placeholder">空</span><strong>未配置變異血統</strong><p>保留目前形態。</p>
      </button>
      ${mutations.map((mutation) => {
        const selected = mutation.id === activeMutationId;
        return `<button class="support-pick-card ${selected ? "selected" : ""}" aria-pressed="${selected}" data-action="set-custom-mutation" data-mutation-id="${selected ? "" : escapeHtml(mutation.id)}">
          ${image(mutation.art || customGrowthArt(), `${escapeHtml(mutation.name)}插畫`, "support-pick-art")}
          <strong>${escapeHtml(mutation.name)}</strong><p>${escapeHtml(mutation.text)}</p>
        </button>`;
      }).join("") || `<p class="empty-state compact">湊齊標籤後會出現變異選項。</p>`}
    </div>`;
  }

  function renderTagSlotPicker(purchasedTags, slotIndex, activeTagIds) {
    const activeTagId = activeTagIds[slotIndex] || "";
    return `<div class="support-pick-list">
      <button class="support-pick-card empty ${activeTagId ? "" : "selected"}" aria-pressed="${!activeTagId}" data-action="set-custom-tag-slot" data-slot-index="${slotIndex}" data-tag-id="">
        <span class="support-pick-art placeholder">空</span><strong>未配置一般血統</strong><p>留一個槽位等待下一輪成長。</p>
      </button>
      ${purchasedTags.map((tag) => {
        const selected = tag.id === activeTagId;
        const duplicate = activeTagIds.includes(tag.id) && !selected;
        return `<button class="support-pick-card ${selected ? "selected" : ""}" aria-pressed="${selected}" data-action="set-custom-tag-slot" data-slot-index="${slotIndex}" data-tag-id="${selected ? "" : escapeHtml(tag.id)}" ${duplicate ? "disabled" : ""}>
          ${image(tag.art || "./src/assets/generated/source-cover-main-god.webp", `${escapeHtml(tag.name)}插畫`, "support-pick-art")}
          <strong>${escapeHtml(tag.name)}</strong><p>${escapeHtml(tag.text)}</p>
          <span>${duplicate ? "已在另一槽" : `${escapeHtml(tag.family)} · ${escapeHtml(tag.tier || "B")}級`}</span>
        </button>`;
      }).join("") || `<p class="empty-state compact">尚未植入一般血統。</p>`}
    </div>`;
  }

  function renderSupportEquipmentPicker(slotIndex, supportEquipmentIds) {
    const activeInstanceId = supportEquipmentIds[slotIndex] || "";
    return `<div class="support-pick-list">
      <button class="support-pick-card empty ${activeInstanceId ? "" : "selected"}" aria-pressed="${!activeInstanceId}" data-action="set-custom-support-equipment" data-slot-index="${slotIndex}" data-equipment-instance-id="">
        <span class="support-pick-art placeholder">空</span><strong>未配置支援裝備</strong><p>不掛載額外裝備。</p>
      </button>
      ${sortEquipmentEntriesForVisibility(state.equipmentInventory, activeInstanceId).map((entry) => {
        const item = core.equipmentById[entry.equipmentId];
        const selected = entry.instanceId === activeInstanceId;
        const duplicate = supportEquipmentIds.includes(entry.instanceId) && !selected;
        const holder = getEquipmentHolder(entry.instanceId);
        const supportSlot = getSupportEquipmentSlot(entry.instanceId);
        const stateText = holder ? `${holder.name}持有中` : duplicate ? `已在支援槽 ${supportSlot + 1}` : equipmentEffectLabel(item, entry);
        return `<button class="support-pick-card ${selected ? "selected" : ""}" aria-pressed="${selected}" data-action="set-custom-support-equipment" data-slot-index="${slotIndex}" data-equipment-instance-id="${selected ? "" : escapeHtml(entry.instanceId)}" ${duplicate ? "disabled" : ""}>
          ${image(equipmentArt(item.id), `${escapeHtml(item.name)}插畫`, "support-pick-art")}
          <strong>${escapeHtml(item.name)}${entry.upgraded ? "+" : ""}</strong><p>${escapeHtml(item.text)}</p>
          <span>${escapeHtml(stateText)}</span>
        </button>`;
      }).join("") || `<p class="empty-state compact">目前沒有可用裝備。</p>`}
    </div>`;
  }

  function renderCustomTagCard(tag, mode) {
    const owned = mode === "owned";
    const cost = core.customTagCost(tag);
    const costText = formatCustomTagCost(cost);
    const canBuy = state.rewardPoints >= cost.rewardPointCost && state.sideStories >= cost.sideStoryCost;
    return `
      <article class="growth-tag-card tier-${escapeHtml(String(tag.tier || "B").toLowerCase())}">
        ${image(tag.art || "./src/assets/generated/source-cover-main-god.webp", `${tag.name}插畫`, "growth-tag-art")}
        <div>
          <span class="eyebrow">${escapeHtml(tag.family)} · ${escapeHtml(tag.tier || "B")}級</span>
          <h3>${escapeHtml(tag.name)}</h3>
          <p>${escapeHtml(tag.text)}</p>
          ${owned ? `<span class="ownership-chip max">已植入</span>` : `<button data-action="buy-custom-tag" data-tag-id="${tag.id}" ${canBuy ? "" : "disabled"}>植入 · ${costText}</button>`}
        </div>
      </article>
    `;
  }

  function formatCustomTagCost(cost) {
    return [
      cost.rewardPointCost ? `${cost.rewardPointCost} 點` : "",
      cost.sideStoryCost ? `${cost.sideStoryCost} 支線` : ""
    ].filter(Boolean).join(" / ") || "免費";
  }

  function renderCustomMutation(mutation) {
    const required = (mutation.requiredTags || []).map((id) => core.customTagsById[id]?.name || id).join(" + ");
    return `
      <article class="growth-mutation-card">
        ${image(mutation.art || "./src/assets/generated/source-cover-main-god.webp", `${mutation.name}插畫`, "growth-mutation-art")}
        <div><span class="eyebrow">${escapeHtml(required)}</span><strong>${escapeHtml(mutation.name)}</strong><p>${escapeHtml(mutation.text)}</p></div>
      </article>
    `;
  }

  function renderShopHub() {
    const cardEntries = data.shop.filter((entry) => entry.kind === "card");
    const equipmentEntries = data.shop.filter((entry) => entry.kind === "equipment");
    const shopDiscount = core.shopFateDiscountRate?.(state) || 0;
    const shopDiscountText = shopDiscount ? ` · 輪迴補給折扣 ${Math.round(shopDiscount * 100)}%` : "";
    return `
      <div class="market">
      <nav class="market-nav" aria-label="商店分類">
        ${[["team","永久強化"],["card","技能卡牌"],["equipment","裝備神器"],["deck","牌組整理"]].map(([id,label]) =>
          `<button data-store-page="${id}" aria-pressed="${storeView.page === id}">${label}</button>`).join("")}
      </nav>
      <div class="market-tools" hidden>
        <input type="search" aria-label="搜尋來源、名稱或效果" placeholder="搜尋來源、名稱或效果" value="${escapeHtml(storeView.search)}">
        <label><input type="checkbox" ${storeView.affordable ? "checked" : ""}> 可購買</label>
        <div class="source-pages">
          <button data-step="-1" aria-label="上一頁">${icon("next")}</button>
          <output aria-live="polite"></output>
          <button data-step="1" aria-label="下一頁">${icon("next")}</button>
        </div>
      </div>
      <section class="panel" data-store="team">
        <div class="press-title"><h2>全隊刻印 <em>IMPRINT</em></h2><p>已啟用 <b>${state.permanentUpgrades.team.length}</b> / ${data.permanentUpgrades.length}<i>／</i><b>${state.upgradeTokens}</b> 張強化券</p></div>
        <div class="upgrade-grid">${data.permanentUpgrades.map(renderPermanentUpgrade).join("")}</div>
      </section>
      <section class="panel" data-store="card" hidden>
        <div class="press-title"><h2>技能卡牌 <em>SKILL CARDS</em></h2><p>按來源展開${shopDiscountText}</p></div>
        ${renderCardShopSections(cardEntries)}
      </section>
      <section class="panel" data-store="equipment" hidden>
        <div class="press-title"><h2>裝備與神器 <em>GEAR</em></h2><p><b>${equipmentEntries.length}</b> 件唯一裝備${shopDiscountText}</p></div>
        <div class="shop-source-list">${renderEquipmentShopSections(equipmentEntries)}</div>
      </section>
      <div class="exchange-empty" hidden><p>試試另一個名稱或來源，或取消「可購買」篩選。</p><button data-reset-store>顯示全部</button></div>
      <section class="panel" data-store="deck" hidden>
        <div class="press-title"><h2>永久牌組 <em>DECK</em></h2><p>共 <b>${state.deck.length}</b> 張</p></div>
        ${renderDeckFilters()}
        <div class="deck-list">${state.deck.map(renderDeckEntry).join("")}</div>
      </section>
      <details class="main-god-file"><summary>${icon("guide")} 主神檔案 <span>兌換分類</span></summary>
        <p>鄭吒第一次查詢兌換時，主神把物品分為科技類、魔法傳說類、輔助類和娛樂類。</p>
        <p>這裡按戰鬥用途陳列。永久強化會為全隊留下刻印，技能卡牌會加入牌組，裝備則要在兵器庫指定持有人。</p>
      </details>
      <details class="briefing"><summary>兌換日誌</summary>${renderLog()}</details>
      </div>
    `;
  }

  function closeRemoval(restoreFocus = false) {
    const active = app.querySelector?.(".deck-row.extracting");
    if (!active) return false;
    active.classList.remove("extracting");
    active.querySelector(".deck-back").hidden = true;
    active.querySelector(".deck-face").inert = false;
    const pick = active.querySelector("[data-extract]");
    pick.setAttribute("aria-expanded","false");
    if (restoreFocus) pick.focus({preventScroll:true});
    return true;
  }

  function bindDeck(market) {
    const list = market.querySelector(".deck-list");
    for (const tab of market.querySelectorAll("[data-deck-filter]")) {
      tab.onclick = ()=>{
        closeRemoval();
        storeView.deckType = tab.dataset.deckFilter;
        market.querySelectorAll("[data-deck-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===tab)));
        list.querySelectorAll(".deck-row").forEach(row=>{
          row.hidden = storeView.deckType!=="all" && row.dataset.deckType!==storeView.deckType;
        });
        fx?.deal(list);
        audio?.play("card.turn",{gain:.74});
      };
    }
    for (const button of list.querySelectorAll("[data-extract]:enabled")) {
      const row = button.closest(".deck-row");
      button.onclick = ()=>{
        closeRemoval();
        row.classList.add("extracting");
        button.setAttribute("aria-expanded","true");
        row.querySelector(".deck-face").inert = true;
        row.querySelector(".deck-back").hidden = false;
        row.querySelector("[data-keep]").focus({preventScroll:true});
        audio?.play("card.turn",{gain:.74});
      };
      row.querySelector("[data-keep]").onclick = ()=>closeRemoval(true);
    }
  }

  function bindShop() {
    const market = app.querySelector?.(".market");
    if (!market) return;
    bindDeck(market);
    market.addEventListener("click",event=>{
      if (event.detail || market.isConnected) return;
      const purchase = event.target.closest("[data-upgrade-id],[data-shop-id]");
      if (purchase) {
        const key = purchase.dataset.shopId ? "shopId" : "upgradeId";
        const next = Array.from(app.querySelectorAll(".market [data-upgrade-id],.market [data-shop-id]"))
          .find(item=>item.dataset[key]===purchase.dataset[key]);
        const flip = next?.closest("article")?.querySelector("[data-flip]");
        (flip?.getClientRects().length ? flip : app.querySelector(".market input[type=search]"))?.focus();
      } else if (event.target.closest(".deck-back [data-action]")) {
        app.querySelector('.market [data-deck-filter][aria-pressed="true"]')?.focus();
      }
    });
    market.querySelectorAll("[data-flip]").forEach(button => {
      button.onclick = () => {
        const flipped = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(flipped));
        if (flipped) button.setAttribute("aria-description",button.querySelector(".flip-back").textContent);
        else button.removeAttribute("aria-description");
        audio?.play("card.turn",{gain:.74});
      };
    });
    market.querySelector("[data-reset-store]").onclick = () => {
      Object.assign(storeView,{index:0,search:"",affordable:false});
      const input = market.querySelector("input[type=search]");
      input.value = "";
      market.querySelector("input[type=checkbox]").checked = false;
      updateShop();
      input.focus();
    };
    market.querySelectorAll("[data-store-page]").forEach(button => {
      button.onclick = () => {
        closeRemoval();
        storeView.page = button.dataset.storePage;
        audio?.play("card.turn",{gain:.74});
        storeView.index = 0;
        storeView.search = "";
        market.querySelector("input[type=search]").value = "";
        updateShop();
        fx?.deal(market.querySelector("[data-store]:not([hidden])"));
      };
    });
    market.querySelector("input[type=search]").oninput = event => {
      storeView.search = event.target.value;
      storeView.index = 0;
      updateShop();
    };
    market.querySelector("input[type=checkbox]").onchange = event => {
      storeView.affordable = event.target.checked;
      storeView.index = 0;
      updateShop();
    };
    market.querySelectorAll("[data-step]").forEach(button => {
      button.onclick = () => {
        storeView.index += Number(button.dataset.step);
        updateShop();
        audio?.play("card.turn",{gain:.65});
        fx?.deal(market.querySelector("[data-store]:not([hidden])"));
      };
    });
    updateShop();
  }

  function updateShop() {
    const market = app.querySelector?.(".market");
    if (!market) return;
    const { page, affordable, search } = storeView;
    const tools = market.querySelector(".market-tools");
    market.querySelectorAll("[data-store-page]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.storePage === page)));
    market.querySelectorAll("[data-store]").forEach(panel => { panel.hidden = panel.dataset.store !== page; });
    tools.hidden = !["card","equipment"].includes(page);
    const empty = market.querySelector(".exchange-empty");
    empty.hidden = true;
    if (tools.hidden) return;

    const needle = search.trim().toLowerCase();
    const size = 8;
    const groups = [];
    let matches = 0;
    for (const group of market.querySelectorAll(`[data-store="${page}"] details`)) {
      const source = group.querySelector("summary strong").textContent.toLowerCase();
      let count = 0;
      for (const item of group.querySelectorAll(".shop-item")) {
        const relevant = !needle || source.includes(needle) || item.textContent.toLowerCase().includes(needle);
        item.hidden = !relevant || (affordable && item.querySelector("[data-action=buy-shop]").disabled);
        if (!item.hidden) count++;
      }
      if (count) groups.push(group);
      matches += count;
      group.hidden = !count;
      if (group.dataset.autoOpen) {
        group.open = false;
        delete group.dataset.autoOpen;
      }
    }
    empty.hidden = !!matches;
    const pages = Math.ceil(groups.length / size);
    storeView.index = Math.max(0, Math.min(storeView.index, pages - 1));
    groups.forEach((group,i) => {
      group.hidden = Math.floor(i / size) !== storeView.index;
      if (needle && matches <= 8 && !group.open) {
        group.open = true;
        group.dataset.autoOpen = "true";
      }
    });
    tools.querySelector("output").textContent = matches ? `${matches} 項 · ${storeView.index+1} / ${pages} 頁` : "沒有相符項目";
    tools.querySelector('[data-step="-1"]').disabled = storeView.index === 0;
    tools.querySelector('[data-step="1"]').disabled = storeView.index + 1 >= pages;
  }

  function renderCardShopSections(entries) {
    const sources = data.cardSources || [{ id: "main-god", name: "主神基礎", description: "通用卡牌。" }];
    const knownIds = new Set(sources.map((source) => source.id));
    const sections = sources.map((source) => renderCardShopSection(source, entries.filter((entry) => (core.cardsById[entry.itemId]?.sourceId || "main-god") === source.id))).join("");
    const unknownEntries = entries.filter((entry) => !knownIds.has(core.cardsById[entry.itemId]?.sourceId || "main-god"));
    return `<div class="shop-cover-grid">${sections}${unknownEntries.length ? renderCardShopSection({ id: "other", name: "其他來源", description: "尚未歸類的卡牌。" }, unknownEntries) : ""}</div>`;
  }

  function renderCardShopSection(source, entries) {
    if (!entries.length) return "";
    const status = sourceCardStatus(entries);
    return `
      <details class="shop-cover-section">
        <summary class="source-cover-card">
          ${image(sourceCoverArt(source.id), "", "source-cover-art")}
          <span class="source-cover-shade"></span>
          <span class="source-cover-copy"><span class="eyebrow">技能來源</span><strong>${source.name}</strong><small>${source.description || ""}</small><em>${status}</em></span>
        </summary>
        <div class="shop-drawer">
          <div class="subsection-heading"><strong>${source.name}</strong><span>${status}</span></div>
          <div class="shop-grid shop-section-grid">${entries.map(renderShopItem).join("")}</div>
        </div>
      </details>
    `;
  }

  function sourceCardStatus(entries) {
    const owned = entries.filter((entry) => cardOwnershipState(entry.itemId).status !== "new").length;
    const upgradable = entries.filter((entry) => cardOwnershipState(entry.itemId).status === "upgrade").length;
    const maxed = entries.filter((entry) => cardOwnershipState(entry.itemId).status === "max").length;
    return `${entries.length} 張 · 已有 ${owned} · 可強化 ${upgradable} · 最高級 ${maxed}`;
  }

  function renderEquipmentShopSections(entries) {
    const sources = data.equipmentSources || [{ id: "main-god-equipment", name: "主神裝備", description: "通用裝備。" }];
    const knownIds = new Set(sources.map((source) => source.id));
    const sections = sources.map((source) => renderEquipmentShopSection(source, entries.filter((entry) => (core.equipmentById[entry.itemId]?.sourceId || "main-god-equipment") === source.id))).join("");
    const unknownEntries = entries.filter((entry) => !knownIds.has(core.equipmentById[entry.itemId]?.sourceId || "main-god-equipment"));
    return sections + (unknownEntries.length ? renderEquipmentShopSection({ id: "other-equipment", name: "其他裝備", description: "尚未歸類的裝備。" }, unknownEntries) : "");
  }

  function renderEquipmentShopSection(source, entries) {
    if (!entries.length) return "";
    const held = entries.filter(e=>state.equipmentInventory.some(item=>item.equipmentId===e.itemId)).length;
    return `
      <details class="shop-source-section shop-cover-section equipment-source-section">
        <summary class="source-cover-card">
          ${image(equipmentArt(entries[0].itemId),"","source-cover-art")}
          <span class="source-cover-shade"></span>
          <span class="source-cover-copy"><strong>${escapeHtml(source.name)}</strong><small>${escapeHtml(source.description)}</small><em>${entries.length} 件 · 已有 ${held}</em></span>
        </summary>
        <div class="shop-drawer"><div class="shop-grid shop-section-grid">${entries.map(renderShopItem).join("")}</div></div>
      </details>
    `;
  }

  function renderScenarioButton(id) {
    const scenario = core.scenariosById[id];
    const complete = state.campaign.completedScenarios.includes(id);
    const fate = core.scenarioFateStatus?.(state, id) || null;
    const bossEnemyId = scenario.boss ? core.encountersById[scenario.boss]?.enemies?.[0] : null;
    const artSrc = scenarioArt(id) || (bossEnemyId ? enemyArt(bossEnemyId) : "");
    const superHard = core.isSuperHardScenario?.(scenario);
    const band = scenario.difficultyBand || (superHard ? "super-hard" : "standard");
    const label = superHard ? "超困難劇本" : complete ? `已通關 · ${core.scenarioDifficultyLabel(scenario)}` : core.scenarioDifficultyLabel(scenario);
    const fateChips = [
      fate?.hiddenRescued ? "已改命" : fate?.hasFate ? "有檔案" : "",
      fate?.hasFate || fate?.fatePressure ? `命壓 ${fate.fatePressure || 0} · ${fate.pressureLevel?.label || "穩定"}` : "",
      fate?.bossPreview?.affectsBoss ? "Boss 已改寫" : "",
      fate?.shopDiscountRate ? `補給 -${Math.round(fate.shopDiscountRate * 100)}%` : "",
      fate?.activeRescueCount ? `待救援 ${fate.activeRescueCount}` : "",
      fate?.lastRouteType ? fate.lastRouteType : "",
      fate?.completedRouteCount ? `路線 ${fate.completedRouteCount}` : ""
    ].filter(Boolean);
    return `<button class="dispatch-entry side-entry scenario-band-${escapeHtml(band)} ${superHard ? "super-hard" : ""}" data-action="begin-scenario" data-scenario-id="${id}">
      ${artSrc ? image(artSrc, "", "dispatch-scene",false) : ""}
      <span class="dispatch-label">${escapeHtml(label)}</span>
      <strong>${escapeHtml(scenario.name)}</strong>
      <span>${escapeHtml(scenario.subtitle)}</span>
      ${fateChips.length ? `<span class="dispatch-fate">${fateChips.map((chip) => `<small>${escapeHtml(chip)}</small>`).join("")}</span>` : ""}
      ${icon("next")}
    </button>`;
  }

  function renderRandomScenarioButton() {
    const pool = core.randomNormalScenarioPool(state);
    const preview = core.dynamicDifficultyPreview(state);
    const progression = core.scenarioProgressionStatus(state);
    const nextFixed = progression.nextFixedId ? core.scenariosById[progression.nextFixedId] : null;
    const recentNames = (preview.recent || []).map((id) => core.scenariosById[id]?.name).filter(Boolean);
    const sample = pool.slice(0, 4).map((scenario) => scenario.name).join(" / ");
    const featured = nextFixed ? (nextFixed.id === "alien" ? "chu-xuan" : "zheng-zha") : "";
    return `
      <button class="dispatch-entry random-normal ${nextFixed ? "opening-track" : ""}" data-action="begin-scenario" data-scenario-id="random-normal" ${pool.length ? "" : "disabled"}>
        ${image(nextFixed ? scenarioArt(nextFixed.id) : "./src/assets/generated/story-fate-dark-return.webp", "", "dispatch-scene",false)}
        ${featured ? image(`./src/assets/lobby/${featured}.webp`,"","dispatch-lead",false) : ""}
        <span class="dispatch-label">${nextFixed ? "原劇情 · 下一場固定劇本" : "普通劇本 · 主神亂序抽取"}</span>
        <strong class="dispatch-title">${nextFixed ? escapeHtml(nextFixed.name) : "下一場隨機劇本"}</strong>
        <span class="dispatch-subtitle">${nextFixed ? escapeHtml(nextFixed.subtitle) : pool.length ? `抽選池 ${pool.length} 場` : "尚未開放普通劇本"}</span>
        <span class="dispatch-summary">${escapeHtml(nextFixed ? nextFixed.intro : sample)}</span>
        <span class="dispatch-launch">出發集結 ${icon("next")}</span>
        <span class="dispatch-meta">
          <span>預估 ${formatMultiplier(preview.multiplier)}x</span>
          <span>${nextFixed ? `原劇情進度 ${progression.fixedOpening.filter((item) => item.complete).length}/${progression.fixedOpening.length}` : recentNames.length ? `避開 ${escapeHtml(recentNames.join("、"))}` : "無最近排除"}</span>
        </span>
      </button>
    `;
  }

  function renderScenarioProgressionOverview(progression) {
    const fixedDone = progression.fixedOpening.filter((item) => item.complete).length;
    const nextFixedName = progression.nextFixedId ? core.scenariosById[progression.nextFixedId]?.name : "已轉入亂序池";
    const tierText = progression.openTierNames.length ? progression.openTierNames.join("、") : "尚未開池";
    return `
      <div class="scenario-overview-grid">
        <article><span>原劇情前段</span><strong>${fixedDone}<small>/${progression.fixedOpening.length}</small></strong><p>下一場：${escapeHtml(nextFixedName)}</p></article>
        <article><span>亂序普通池</span><strong>${progression.randomUnlockedCount}</strong><p>${escapeHtml(tierText)}</p></article>
        <article><span>無限遠征</span><strong>${state.campaign.infiniteUnlocked ? "開放" : `${progression.completedNormalCount}/${progression.infiniteUnlockClearCount}`}</strong><p>${state.campaign.infiniteUnlocked ? `第 ${state.campaign.infiniteTier} 層` : "按正常通關數開放"}</p></article>
      </div>
    `;
  }

  function renderScenarioPoolGroups(progression) {
    if (!progression.groups.length) {
      return `<div class="scenario-pool-empty"><strong>亂序池尚未開放</strong><span>完成前四個原劇情後會按難度逐步加入劇本。</span></div>`;
    }
    return `
      <div class="scenario-pool-list">
        ${progression.groups.map((group, index) => `
          <details class="scenario-pool-group" ${index < 2 ? "open" : ""}>
            <summary><span><strong>${escapeHtml(group.name)}</strong><small>${group.scenarioIds.length} 場 · 已通關 ${group.completedCount}</small></span><em>${escapeHtml(group.hint || "")}</em></summary>
            <div class="scenario-chip-list">
              ${group.scenarioIds.map((id) => renderScenarioChip(id)).join("")}
            </div>
          </details>
        `).join("")}
      </div>
    `;
  }

  function renderScenarioChip(id) {
    const scenario = core.scenariosById[id];
    const complete = state.campaign.completedScenarios.includes(id);
    return `<span class="scenario-chip ${complete ? "complete" : ""}">${escapeHtml(scenario?.name || id)}</span>`;
  }

  function enterPractice(quiet=false,chuPreview=false) {
    if (practiceOrigin) return;
    if (chuPreview) lobby.previewChu(true,typeof chuPreview === "string" ? chuPreview : undefined);
    practiceOrigin = {state,atTitle,rosterView,hubView,rosterFocus,chuPreview,storeView:{...storeView},growthView:{...growthView}};
    atTitle = false;
    rosterFocus = "";
    hubView = lobby ? "home" : "panel";
    rosterView = "members";
    Object.assign(storeView,{page:"team",search:"",affordable:false,index:0,deckType:"all"});
    Object.assign(growthView,{page:"stats",stat:""});
    fx?.clear();
    dispatch(core.createPracticeState(),{action:"practice"});
    if (!quiet) audio?.play("story.arrival",{gain:.7});
  }

  function launchSignatureTrial() {
    if (!practiceOrigin) enterPractice(true);
    if (!state.practice || state.practice.story) return;
    if (!signatureLobby) signatureLobby = state;
    audio?.unlock?.();
    fx?.clear();
    dispatch(core.startSignaturePractice(state),{action:"signature-trial"});
  }

  function launchFormation(id="alien-queen") {
    if (!practiceOrigin) enterPractice(true);
    if (!state.practice || state.practice.story) return;
    if (!signatureLobby) signatureLobby = state;
    fx?.clear();
    dispatch(core.startFormationPractice(signatureLobby,id),{action:"formation-trial"});
  }

  // Run the ordinary campaign rules on an isolated copy. The workshop and
  // original slot both survive even if the player exits halfway through a run.
  function launchRouteTrial(direct = false,showArrival = false) {
    if (!practiceOrigin || !state.practice || state.screen !== "hub" || routeOrigin) return;
    const source = direct ? {...state, randomSeed:13} : state;
    let next = core.beginScenario({...source, practice:null}, "alien");
    if (next.screen === "hub") return;
    routeOrigin = core.setHubTab(state,"deployment");
    if (direct) {
      if (next.screen === "recruit") next = core.chooseRecruit(next,next.pending.candidates[0]);
      if (!showArrival && next.screen === "scenario-intro") next = core.continueScenarioIntro(next);
    }
    dispatch(next,{action:"route-trial",direct});
  }

  function launchStoryTrial() {
    if (!state.practice) return;
    if (!storyTrial) storyTrial = { lobby:state };
    dispatch(core.startStoryPractice(state),{action:"story-trial"});
  }

  function leavePractice() {
    if (!practiceOrigin) return;
    fx?.clear();
    if (practiceOrigin.chuPreview) lobby.previewChu(false);
    ({state,atTitle,rosterView,hubView,rosterFocus} = practiceOrigin);
    routeOrigin = null;
    Object.assign(storeView,practiceOrigin.storeView);
    Object.assign(growthView,practiceOrigin.growthView);
    practiceOrigin = null;
    storyTrial = null;
    signatureLobby = null;
    previewUid = "";
    lastRenderedScreen = null;
    render();
    cloud?.resume();
  }

  function rankMarks(n) {
    return `<span class="rank-marks" aria-label="${n} / 3 星">${[1,2,3].map(i=>`<i class="${i<=n?"lit":""}" style="--i:${i}"></i>`).join("")}</span>`;
  }

  function renderPracticeHub() {
    const trials = core.practiceBattles;
    const score = trials.reduce((sum, trial) => sum + (state.practice.best[trial.id]?.stars || 0), 0);
    return `<section class="dispatch-room">
      <header class="dispatch-head">
        <h2>模擬挑戰</h2>
        <p>每戰回復全隊，離開演練後進度清空。</p>
        <strong class="dispatch-score" aria-label="演練共獲得 ${score} 星，上限 ${trials.length*3} 星"><i aria-hidden="true"></i>${score}<small>/ ${trials.length*3}</small></strong>
      </header>
      <div class="dispatch-practice">
        <div class="trial-feature">
          <button class="dispatch-entry dispatch-route" data-action="route-trial">
            ${image(scenarioArt("alien"),"","dispatch-scene",false)}
            ${image("./src/assets/lobby/zero.webp","","dispatch-lead",false)}
            <span class="dispatch-label">${icon("atlas")} 異形 · 完整遠征</span>
            <strong class="dispatch-title">路線探索</strong>
            <span class="dispatch-summary">調查商船，追蹤異形皇后。</span>
            <span class="dispatch-launch">開始遠征 ${icon("next")}</span>
          </button>
          <button class="dispatch-story" data-action="story-trial">
            ${image("./src/assets/lobby/steel-room.webp","","dispatch-scene",false)}
            <span>原創短篇</span><strong>七號隔離艙</strong>
            <small>招募隊員，決定誰能活著迎戰皇后。</small>${icon("next")}
          </button>
          <button class="dispatch-tool" data-action="observe-queen">${icon("boss")} 觀察皇后</button>
          <button class="dispatch-tool" data-action="journal" data-page="films">${icon("films")} 技能影片</button>
        </div>
        <div class="dispatch-duels">
          ${trials.map((duel,i)=>{
            const best = state.practice.best[duel.id];
            const encounter = core.encountersById[duel.id];
            return `<button class="dispatch-entry dispatch-duel" data-action="practice-battle" data-id="${duel.id}">
              ${image(enemyArt(encounter.enemies[0]),"","dispatch-scene",false)}
              <span class="duel-index"><b>0${i+1}</b>${duel.label}</span>
              ${rankMarks(best?.stars||0)}
              <strong>${encounter.name}</strong>
              <span class="duel-goal">${icon(duel.type)} ${duel.goal}</span>
              <span class="duel-enter">${best?`最佳 ${best.turns} 回合 · 再挑戰`:"進入戰鬥"} ${icon("next")}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="trial-squad">
          <button class="dispatch-tool" data-action="show-cast">${icon("records")} 角色動作</button>
          <button class="dispatch-tool" data-action="formation-trial">${icon("battle")} 四人實戰</button>
          <div class="dispatch-crew">${core.getActiveParty(state).map(member=>`<span>${image(lobby?.face(member.id)||characterArt(member.id),"","trial-face",false)}${escapeHtml(member.name)}</span>`).join("")}
            <small>取勝、全員存活、完成挑戰各得一星。</small>
          </div>
        </div>
      </div>
    </section>`;
  }

  function renderBreachParty() {
    return `<section class="breach-squad">
      <div><span class="eyebrow">七號隔離艙　·　前哨失守</span>
        <h3>門後還有一個人。</h3>
        <p>氣密艙剛剛破裂，三人都掛了彩。救到鄭吒，他會成為第四名出戰隊員。你也可以先治療隊伍，或冒險取走巢穴裡的樣本。</p>
      </div>
      ${core.getActiveParty(state).map(m=>`<article>${image(characterArt(m.id),"","breach-face")}
        <div><strong>${escapeHtml(m.name)}</strong>${renderMeter("生命",m.hp,m.maxHp,"hp")}${renderMeter("壓力",m.stress,100,"stress")}</div>
      </article>`).join("")}
    </section>`;
  }

  function renderStoryTrialEnding() {
    const game = state.practice.last;
    const trail = state.run.lastStory;
    const saved = state.party.find(m=>m.id==="zheng-zha" && m.active);
    const first = core.getActiveParty(state)[0];
    const hero = saved || first;
    const victory = game.won;
    const left = core.getAliveActiveParty(state).length;
    const title = !victory ? "門外，還有人在敲" : saved && saved.hp>0 ? "第四個人的腳步" :
      game.together ? "三人，全員報到" : "最後一盞指示燈";
    const text = !victory ? "隔離艙的燈一盞盞熄滅。就在頻道中斷前，你又聽見了三下敲門聲。這次，是從你站著的這一邊傳來的。" :
      saved && saved.hp>0 ? "鎖舌彈回原位，皇后的爪尖再也碰不到你們。你正準備關掉通訊器，一隻沾滿機油的手搭上了你的肩膀。" :
      game.together ? "撤離艇滑出陰影。大家摘下頭盔，等著聽那三下敲門聲。過了一分鐘，機艙裡只剩三個人的呼吸。" :
      "閘門緩緩關上，通訊器裡有幾個燈號沒有再亮起。你把每一個名字都留在了返航紀錄上。";
    return `<section class="chapter chapter-ending">
      <div class="chapter-stage">
        ${image(victory?characterArt(hero.id):enemyArt("alien-queen"),"","chapter-art",false)}
        <div class="act-bar"><span>七號隔離艙　·　尾聲</span></div>
        <div class="chapter-text"><span class="eyebrow">${victory?"撤離成功":"訊號中斷"}</span><h2>${title}</h2><p>${text}</p></div>
        ${scenes.dialogue([victory && saved?.hp>0 ?
          {id:saved.id,speaker:saved.name,line:"別關。還沒點到我呢。"} :
          {speaker:"主神",line:victory?"撤離確認。最後一批生命訊號已離開商船。":"已找到先前的通訊紀錄。你可以在門打開之前，改下另一道命令。"}],state.party,art)}
      </div>
      <div class="decisions ending-ledger">
        <div class="act-heading"><span>${icon(victory?"aegis":"boss")}</span><h3>${escapeHtml(trail?.title)}</h3></div>
        ${storyPath("alien",trail?.steps)}
        <section class="ending-impact"><h3>隔離艙紀錄</h3>
          <p>${game.turns} 回合　·　${game.damage} 傷害　·　${left} / ${core.getActiveParty(state).length} 人存活</p></section>
        <p>${saved ? "鄭吒加入了這場決戰。" : "三人小隊獨力迎戰皇后。"}重選支線會回到第一次敲門的時刻。</p>
        <div class="ending-actions">
          <button class="primary-action" data-action="story-retry">${icon("records")} 重選支線</button>
          <button class="secondary-action" data-action="story-trial">重新集結</button>
          <button class="nav-tool" data-action="story-lobby">返回主神空間</button>
        </div>
      </div>
    </section>`;
  }

  function renderPracticeResult() {
    const result = state.practice.last;
    const trial = core.practiceBattles.find(duel=>duel.id===result.id);
    const encounter = core.encountersById[result.id];
    const best = state.practice.best[result.id];
    const tip = state.practice.formation ? "四人演練採用固定隊伍。可自由重試或換對手。" : state.practice.signatures ? "三人實戰只供試用，星數與原有隊伍分開計算。" : !result.won ? "試試用結界擋住攻擊，或返回整備提升戰力。" : result.stars===3 ? "三項目標全部達成。" : "保留現有配置，再試一次同樣的起手牌。";
    return `<section class="trial-result ${result.won?"won":"lost"}">
      ${image(enemyArt(encounter.enemies[0]),"","trial-backdrop",false)}
      <div class="trial-recap">
        <span class="eyebrow">演練結算　／　${encounter.name}</span>
        ${rankMarks(result.stars)}
        <h2>${result.won ? result.stars===3 ? "完美制勝" : "挑戰成功" : "戰線崩潰"}</h2>
        <ul>${[[true,"擊破敵方"],[result.together,"全員存活"],[result.bonus,trial.goal]].map(([met,title])=>`<li class="${met&&result.won?"met":""}">${icon(met&&result.won?"check":"close")} ${title}</li>`).join("")}</ul>
        <div class="trial-metrics">${[[result.turns,"回合"],[result.damage,"傷害"],[result.cards,"出牌"],[result.bursts,"共鳴"]].map(([n,caption])=>`<span><b>${n}</b>${caption}</span>`).join("")}</div>
        <p>${tip}${best?`　最佳 ${best.stars} 星 · ${best.turns} 回合`:""}</p>
        <div class="trial-actions">
          ${state.practice.formation ? formationSwitcher() : ""}
          <button class="primary-action" data-action="practice-battle" data-id="${trial.id}">${icon("records")} 再戰</button>
          <button class="secondary-action" data-action="practice-hub">返回整備</button>
          <button class="nav-tool" data-action="practice-exit">離開演練</button>
        </div>
      </div>
    </section>`;
  }

  function renderDeploymentHub() {
    const active = core.getActiveParty(state);
    const reserve = combatMembers().filter((member) => !member.active);
    const progression = core.scenarioProgressionStatus(state);
    const superHardScenarios = state.campaign.unlockedScenarios.filter((id) => core.isSuperHardScenario?.(core.scenariosById[id]));
    return `
      <section class="dispatch-room">
        <header class="dispatch-head">
          <h2>劇本出擊</h2>
          <p>${core.needsReinforcements(state) ? "緊急集結，出發時補足三人" : !active.length && state.campaign.firstAlienRecruitBonus ? "首次出擊，先招募隊員" : "選擇下一場遠征"}</p>
          ${toolButton("atlas","劇本圖鑑")}
        </header>
        <div class="dispatch-grid">
          ${renderRandomScenarioButton()}
          ${superHardScenarios.map((id) => renderScenarioButton(id)).join("")}
          ${state.campaign.infiniteUnlocked ? `<button class="dispatch-entry side-entry infinite" data-action="begin-scenario" data-scenario-id="infinite">
            ${image("./src/assets/generated/story-fate-pressure-boss.webp","","dispatch-scene",false)}
            <span class="dispatch-label">無限模式 · 第 ${state.campaign.infiniteTier} 層</span>
            <strong>無限恐怖</strong><span>連續挑戰，獎勵與壓力同步提高。</span>${icon("next")}
          </button>` : ""}
        </div>
        <ol class="dispatch-track" aria-label="原劇情進度">
          ${progression.fixedOpening.map((item,i)=>`<li class="${item.complete?"done":item.current?"now":""}" ${item.current?'aria-current="step"':""}>
            ${item.complete?icon("check"):`<b>0${i+1}</b>`}${escapeHtml(item.name)}
          </li>`).join("")}
          <li class="${progression.nextFixedId?"":"now"}">${icon("atlas")}亂序投放</li>
        </ol>
        <details class="briefing"><summary>劇本進度 · 原劇情後亂序投放</summary>
          ${renderScenarioProgressionOverview(progression)}${renderScenarioPoolGroups(progression)}
        </details>
      </section>
      <section class="main-god-console deployment-console dispatch-team">
        <section class="panel squad-column">
          <div class="section-heading"><div><span class="eyebrow">出戰隊伍</span><h2>${active.length}/6 已部署</h2></div><p>最低 3 人，最多 6 人。能量 ${core.calculateEnergy(state)}。</p></div>
          ${active.length ? `<div class="squad-slot-list">${active.map(renderSquadSlot).join("")}</div>` :
            `<p class="dispatch-empty">${state.campaign.firstAlienRecruitBonus || core.needsReinforcements(state) ? "選好劇本，按「出發集結」招募隊員。" : "從候補名單挑選三名隊員加入出戰。"}</p>`}
        </section>
        <section class="panel browser-column">
          <div class="section-heading"><div><span class="eyebrow">候補名單</span><h2>按隊伍分組挑人</h2></div><p>${reserve.length} 名候補，可展開查看能力後加入。</p></div>
          ${renderCharacterBrowser(reserve, "deployment")}
        </section>
        <aside class="side-stack">
          ${renderBondPanel("deployment")}
          ${renderLog()}
        </aside>
      </section>
    `;
  }

  function renderLeadProfile() {
    const id = lobby.selected();
    const base = core.charactersById[id];
    const owned = state.party.find(m=>m.id===id);
    const member = owned || {...base,hp:base.maxHp};
    const destination = base.tutorialOnly ? null : id==="player-avatar" ? "growth" : owned ? "roster" : "summon";
    return `<section class="lead-profile">
      <section class="profile-poster">
        ${lobby.portrait(id,"dossier-star")}
        ${lobby.identity(id)}
        ${companion(member)}
      </section>
      <section class="squad-sheet">
        <div class="profile-meta"><b>角色檔案</b><span>${owned ? "隊員" : "圖鑑　/　初始能力"}</span></div>
        ${renderManagementCharacter(member,"spotlight")}
        <div class="dossier-actions">
          <button data-action="show-cast" data-character-id="${id}">${icon("records")}角色動作</button>
          ${destination ? `<button data-action="lobby-panel" data-destination="${destination}">${destination==="growth"?"隊長強化":owned?"角色整備":"輪迴招募"} ${icon("next")}</button>`
            : `<span class="signature-limited">序章限定 · 不可招募</span>`}
        </div>
      </section>
    </section>`;
  }

  function renderDossier(roster) {
    const actor = roster.find(m=>m.id === rosterFocus) || roster[0];
    const active = core.getActiveParty(state).length;
    const unavailable = core.memberRecoveryStatus?.(actor) || actor.recoveryStatus;
    const blocked = unavailable || (actor.active ? active <= 3 : active >= 6);
    const label = unavailable ? "待救援" : actor.active ? active<=3 ? "出戰中" : "移至候補" : "加入出戰";
    const pin = actor.id === lobby.pinned();
    const index = data.characters.findIndex(c=>c.id===actor.id) + 1;
    return `<div class="squad-stageprint">
      <nav class="member-reel" aria-label="隊員名單">
        ${roster.map(member=>`<button data-focus-id="${member.id}" aria-pressed="${actor===member}" aria-label="查看${escapeHtml(member.name)}">
          ${image(lobby.face(member.id),"","reel-face",member!==actor)}
          <span>${escapeHtml(member.name)}</span>
          ${member.active ? '<i aria-label="出戰"></i>' : ""}
        </button>`).join("")}
      </nav>
      <section class="dossier" aria-label="隊員展示">
        <span class="dossier-serial" aria-hidden="true">${String(index).padStart(3,"0")}</span>
        ${lobby.portrait(actor.id,"dossier-star")}
        <div class="dossier-tag">
          <span>${actor.active && !unavailable ? "出戰中" : unavailable ? "暫離隊伍" : "候補"}　/　${active} 人出戰</span>
          <h2 style="--count:${Math.max(3,[...actor.name].length)}">${escapeHtml(actor.name)}</h2>
          <button data-pin-member="${actor.id}" aria-pressed="${pin}"><span aria-hidden="true">♥</span> ${pin ? "已設為大廳角色" : "設為大廳角色"}</button>
        </div>
        ${companion(actor)}
      </section>
      <section class="squad-sheet" aria-label="角色能力與強化">
        ${renderManagementCharacter(actor,"profile")}
        <div class="dossier-actions">
          <button data-action="arrival" data-character-id="${actor.id}">${icon("records")}重播登場</button>
          <button data-action="toggle-active" data-character-id="${actor.id}" ${blocked?"disabled":""}>${label} ${icon("next")}</button>
        </div>
        ${blocked && !unavailable ? `<p class="squad-limit">${actor.active ? "出戰至少 3 人" : "出戰已滿 6 人"}</p>` : ""}
      </section>
    </div>`;
  }

  function renderRosterHub() {
    const upgraded = Object.keys(state.permanentUpgrades.characters).length;
    const roster = combatMembers();
    const pages = [["members","隊員強化"],["gear","裝備調配"],["bonds","上陣羈絆"]];
    return `<section class="roster-console">
      <nav class="market-nav" aria-label="角色整備分類">
        ${pages.map(([id,label])=>`<button data-roster-page="${id}" aria-pressed="${rosterView===id}">${label}</button>`).join("")}
        <span class="roster-overview">已強化 ${upgraded} 人　·　專屬牌 ${state.permanentUpgrades.signatures.length}　·　血統 ${state.permanentUpgrades.bloodlines.length}</span>
      </nav>
      <section data-roster="members" ${rosterView==="members"?"":"hidden"}>
        ${roster.length ? (lobby ? `${renderDossier(roster)}<details class="briefing roster-archive"><summary>依作品查看全員　／　${roster.length} 人</summary>${renderCharacterBrowser(roster, "roster")}</details>` : renderCharacterBrowser(roster, "roster")) : `<div class="roster-empty">${image(rosterHeroArt({id:"main"}),"","roster-backdrop")}
          <div><h2>隊員尚未集結</h2><p>在出戰部署展開第一場遠征，即可招募隊員。</p>
          <button class="primary-action" data-deploy>前往出戰部署 ${icon("arrow")}</button></div></div>`}
      </section>
      <section data-roster="gear" ${rosterView==="gear"?"":"hidden"}>${renderEquipmentManagement()}</section>
      <section data-roster="bonds" ${rosterView==="bonds"?"":"hidden"}>${renderBondPanel("roster")}</section>
      <details class="briefing"><summary>隊伍日誌</summary>${renderLog()}</details>
    </section>`;
  }

  function bindRoster() {
    const zone = app.querySelector?.(".roster-console");
    if (!zone) return;
    // Build the bond gallery only when its tab opens. Hidden roster views
    // must not fetch dozens of additional portraits on mobile.
    const showBonds = () => {
      const panel = zone.querySelector("[data-bond-gallery]");
      if (!panel || panel.firstElementChild) return;
      global.MainGodBonds?.mount(panel,state,{
        image, icon, face:lobby?.face || characterArt, audio, escapeHtml,
        commit:(next,characterId)=>dispatch(next,{action:"toggle-active",characterId})
      });
    };
    if (rosterView==="bonds") showBonds();
    const reel = zone.querySelector(".member-reel");
    if (reel) {
      const selected = reel.querySelector('[aria-pressed="true"]');
      const info = zone.querySelector("[data-open-passive]");
      const panel = zone.querySelector(".file-passive");
      info.onclick = () => {
        panel.hidden = !panel.hidden;
        info.setAttribute("aria-expanded",String(!panel.hidden));
        audio?.play("card.turn");
      };
      zone.querySelector("[data-open-gear]").onclick = () => zone.querySelector('[data-roster-page="gear"]').click();

      const align = () => {
        reel.scrollLeft = selected.offsetLeft + (selected.offsetWidth - reel.clientWidth) / 2;
        reel.scrollTop = selected.offsetTop + (selected.offsetHeight - reel.clientHeight) / 2;
      };
      if (rosterView === "members") align();
      reel.querySelectorAll("[data-focus-id]").forEach(button=>{
        button.onclick = () => {
          if (button === selected) return;
          rosterFocus = button.dataset.focusId;
          audio?.play("card.turn",{gain:.68});
          render();
          app.querySelector('.member-reel [aria-pressed="true"]')?.focus({preventScroll:true});
        };
      });
      zone.querySelector("[data-pin-member]").onclick = event => {
        const button = event.currentTarget;
        const id = button.dataset.pinMember;
        if (lobby.pinned() === id) return openLobby();
        lobby.pin(id);
        button.setAttribute("aria-pressed","true");
        button.innerHTML = '<span aria-hidden="true">♥</span> 已設為大廳角色';
        audio?.play("energy.charge");
        cast?.celebrate();
      };
      zone.querySelector('[data-roster-page="members"]')?.addEventListener("click",()=>requestAnimationFrame(align));
    }
    zone.querySelector("[data-deploy]")?.addEventListener("click",()=>app.querySelector("#hub-tab-deployment").click());
    zone.querySelectorAll("[data-roster-page]").forEach(button=>{
      button.onclick = () => {
        if (button.dataset.rosterPage===rosterView) return;
        rosterView = button.dataset.rosterPage;
        zone.querySelectorAll("[data-roster-page]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
        zone.querySelectorAll("[data-roster]").forEach(el=>{el.hidden=el.dataset.roster!==rosterView;});
        if (rosterView==="bonds") showBonds();
        audio?.play("card.turn",{gain:.74});
        fx?.deal(zone.querySelector("[data-roster]:not([hidden])"));
      };
    });
  }

  function renderCharacterBrowser(members, mode) {
    if (!members.length) return `<p class="empty-state">目前沒有可顯示的角色。</p>`;
    if (mode === "roster") return renderRosterSourceBrowser(members);
    return `<div class="management-group-list">${groupMembersByFaction(members).map((group) => `
      <details class="management-group faction-${group.id}">
        <summary><span><strong>${group.name}</strong><small>${group.members.length} 名角色 · ${group.activeCount} 名出戰</small></span><em>${formatEnergy(group.energy)} 能量</em></summary>
        <div class="compact-character-list">${group.members.map((member) => renderManagementCharacter(member, mode)).join("")}</div>
      </details>
    `).join("")}</div>`;
  }

  function renderRosterSourceBrowser(members) {
    const groups = groupMembersByRosterSource(members);
    return `<div class="roster-source-grid">${groups.map((group) => `
      <details class="roster-source-section faction-${group.factionId || group.id}" ${groups.length===1?"open":""}>
        <summary class="roster-source-hero">
          ${image(rosterHeroArt(group), "", "roster-source-art")}
          <span class="roster-source-shade"></span>
          <span class="roster-source-copy"><span class="eyebrow">角色整備</span><strong>${group.name}</strong><small>${group.description || ""}</small><em>${group.members.length} 名 · 出戰 ${group.activeCount} · 能量 ${formatEnergy(group.energy)}</em></span>
        </summary>
        <div class="roster-source-drawer">
          <div class="subsection-heading"><strong>${group.name}</strong><span>${group.members.length} 名角色 · ${group.activeCount} 名出戰</span></div>
          <div class="roster-character-grid">${group.members.map((member) => renderManagementCharacter(member, "roster", group)).join("")}</div>
        </div>
      </details>
    `).join("")}</div>`;
  }

  function renderManagementCharacter(member, mode, rosterSource = null) {
    const signature = core.cardsById[member.signatureCardId];
    const level = Number(state.permanentUpgrades.characters[member.id] || 0);
    const signatureUpgraded = state.permanentUpgrades.signatures.includes(member.id);
    const bloodline = core.bloodlinesByCharacterId[member.id];
    const bloodlineUnlocked = Boolean(bloodline && (bloodline.tutorialOnly || state.permanentUpgrades.bloodlines.includes(member.id)));
    const canUpgradeBloodline = bloodline && !bloodline.tutorialOnly && canAffordUpgradeCost(bloodline);
    const energy = member.energyContribution + (member.passiveId === "low-health-energy" && member.hp <= member.maxHp / 2 ? 1 : 0);
    const loadout = getMemberLoadout(member);
    const factionLabel = mode === "roster" && rosterSource ? rosterSource.name : memberFactionName(member);
    const sourceSuffix = mode === "roster" && rosterSource && member.faction && member.faction !== factionLabel && (member.factionId || "main") !== "main" ? ` · ${escapeHtml(member.faction)}` : "";
    const recoveryStatus = core.memberRecoveryStatus?.(member) || member.recoveryStatus || null;
    const unavailable = Boolean(recoveryStatus);
    const recovery = recoveryMeta(recoveryStatus);
    const rescueMissions = activeRescueMissionsForCharacter(member.id);
    const recoveryCost = core.defeatRecoveryCosts?.[recoveryStatus] || data.defeatRecoveryCosts?.[recoveryStatus] || { rewardPointCost: 0, sideStoryCost: 0 };
    const canRecover = recoveryStatus && canAffordResourceCost(recoveryCost);
    const recoveryCostText = recoveryStatus ? formatUpgradeCost(recoveryCost) : "";
    const returnMeta = fateReturnMeta(member.fateReturnMode);
    const price = cost => state.upgradeTokens > 0 ? "強化券 ×1" : formatUpgradeCost(cost);
    const healthCost = data.economy?.characterUpgradeCost || { rewardPointCost: 500, sideStoryCost: 1 };
    const skillCost = data.economy?.signatureUpgradeCost || { rewardPointCost: 1000, sideStoryCost: 1 };
    const rosterActions = recoveryStatus ? `<div class="inline-actions roster-actions recovery-actions">
            <button class="recovery-action fate-${escapeHtml(recovery.tone || recoveryStatus)}" data-action="recover-character" data-character-id="${member.id}" ${canRecover ? "" : "disabled"}>${recoveryActionLabel(recoveryStatus)} · ${recoveryCostText}</button>
          </div>` : `<div class="inline-actions roster-actions">
            <button data-action="upgrade-character" data-character-id="${member.id}" ${level >= 3 || !canAffordUpgradeCost(healthCost) ? "disabled" : ""}>生命 +8<small>${level>=3?"已滿級":price(healthCost)}</small></button>
            <button data-action="upgrade-signature" data-character-id="${member.id}" ${signatureUpgraded || !canAffordUpgradeCost(skillCost) ? "disabled" : ""}>專屬牌+<small>${signatureUpgraded?"已升級":price(skillCost)}</small></button>
            <button class="bloodline-action" data-action="upgrade-bloodline" data-character-id="${member.id}" ${bloodlineUnlocked || !canUpgradeBloodline ? "disabled" : ""}>${bloodlineUnlocked ? "血統已解放" : !bloodline ? "未有血統" : `血統解放<small>${price(bloodline)}</small>`}</button>
          </div>`;
    if (mode === "profile" || mode === "spotlight") {
      const card = core.effectiveCard({cardId:signature.id,upgraded:signatureUpgraded});
      const effect = !signatureUpgraded && signature.upgrade
        ? cardUpgradePreview(card,core.effectiveCard({cardId:signature.id,upgraded:true})) : "";
      const film = movies?.match(member.id, signature.id);
      const stat = (name,value,max,type) => `<div class="pulse-stat ${type}">
        <span>${name}</span><div><i style="--amount:${Math.min(100,Math.max(0,100*value/max))}%"></i></div>
        <strong>${value}<small> / ${max}</small></strong></div>`;
      return `<article class="member-file" data-member="${member.id}">
        <header class="file-id">
          <div><span>${escapeHtml(factionLabel)}</span><b class="${[...member.role].length>7?"multi":""}">${escapeHtml(member.role)}</b></div>
          <div class="file-power">${icon("surge")} <strong>${formatEnergy(energy)}</strong><small>能量</small></div>
        </header>
        <div class="file-metrics">
          <div class="file-level"><span>LV</span><strong>${level}</strong></div>
          <div>${stat("生命",member.hp,member.maxHp,"vital")}${stat("壓力",member.stress,100,"stress")}</div>
        </div>
        ${recoveryStatus ? `<p class="file-note">${escapeHtml(recoveryStatusText(member))}　${escapeHtml(recovery.text || "")}</p>` : ""}
        ${returnMeta ? `<p class="file-note">${escapeHtml(returnMeta.label)}　${escapeHtml(member.fateReturnNote || returnMeta.text)}</p>` : ""}
        ${rescueMissions.length ? `<p class="file-note">救援線　${rescueMissions.map(m=>escapeHtml(core.scenariosById[m.scenarioId]?.name || m.scenarioId)).join("、")}</p>` : ""}
        ${global.MainGodSignature.panel(member,card,{
          escapeHtml, icon, tier:cardRarityLabel(card), type:cardTypeLabel(card),
          artwork:image(signatureArt(signature.id),"","foil-art",false),
          upgraded:signatureUpgraded, effect, film
        })}
        ${mode==="profile" ? `<div class="file-tools">
          <button data-open-gear>${icon("pierce")} ${loadout.item ? escapeHtml(loadout.item.name)+(loadout.entry.upgraded?"+":"") : "裝備武器"}${icon("next")}</button>
          <button data-open-passive aria-expanded="false">能力詳情 ${icon("next")}</button>
        </div>` : ""}
        <div class="file-passive" ${mode==="profile"?"hidden":""}>
          <p>${escapeHtml(member.passiveText)}</p>
          ${bloodline ? `<p><b>${escapeHtml(bloodline.name)}</b>　${escapeHtml(bloodline.text)}</p>` : ""}
          ${renderModifierChips("character",{member,loadout,signature,bloodline,bloodlineUnlocked})}
        </div>
        ${mode==="profile" ? rosterActions : ""}
      </article>`;
    }
    const deploymentDisabled = unavailable || (!member.active && core.getActiveParty(state).length >= 6);
    const deploymentLabel = unavailable ? "不可出戰" : member.active ? "移至候補" : "加入出戰";
    return `
      <article ${mode!=="roster" ? `data-try-cast="${member.id}"` : ""} class="mini-character-card faction-${member.factionId || "main"} ${member.active && !unavailable ? "active-member" : "reserve-member"} ${unavailable ? `recovery-member recovery-${escapeHtml(recoveryStatus)}` : ""}">
        ${image(characterArt(member.id), `${escapeHtml(member.name)}`, "mini-character-art")}
        <div class="mini-character-copy">
          <div class="mini-character-head">
            <div><span class="faction-inline faction-${member.factionId || "main"}">${escapeHtml(factionLabel)}</span><h3>${escapeHtml(member.name)}</h3><p>${escapeHtml(member.role)}${sourceSuffix}</p></div>
            <span class="energy-badge">${formatEnergy(energy)}</span>
          </div>
          <div class="mini-stat-row"><span>HP ${member.hp}/${member.maxHp}</span><span>壓力 ${member.stress}</span><span>Lv.${level}</span>${recoveryStatus ? `<span class="recovery-chip fate-${escapeHtml(recovery.tone || recoveryStatus)}">${escapeHtml(recoveryStatusText(member))}</span>` : ""}${returnMeta ? `<span class="recovery-chip fate-${escapeHtml(returnMeta.tone)}">${escapeHtml(returnMeta.label)}</span>` : ""}</div>
          <div class="loadout-chip">${loadout.item ? `${loadout.item.name}${loadout.entry.upgraded ? "+" : ""}` : "未裝備"}</div>
          ${recoveryStatus ? `<p class="recovery-note">${escapeHtml(recovery.text || "需要處理後才能重新出戰。")}</p>` : ""}
          ${returnMeta ? `<p class="recovery-note rescue-note">${escapeHtml(returnMeta.text)}${member.fateReturnNote ? `：${escapeHtml(member.fateReturnNote)}` : ""}</p>` : ""}
          ${rescueMissions.length ? `<p class="recovery-note rescue-note">救援線：${rescueMissions.map((mission) => escapeHtml(core.scenariosById[mission.scenarioId]?.name || mission.scenarioId)).join("、")}</p>` : ""}
          ${renderSignaturePreview(member, signatureUpgraded, bloodline, bloodlineUnlocked)}
          <details class="mini-details">
            <summary>能力詳情</summary>
            <button class="replay-entrance" data-action="arrival" data-character-id="${escapeHtml(member.id)}">${icon("records")} 重播登場</button>
            ${renderModifierChips("character", { member, loadout, signature, bloodline, bloodlineUnlocked })}
            <p>${escapeHtml(member.passiveText)}</p>
            ${bloodline ? `<p class="${bloodlineUnlocked ? "unlocked" : ""}">血統：${bloodline.name} · ${bloodline.text}</p>` : ""}
          </details>
          ${mode === "roster" ? rosterActions : `<div class="inline-actions deployment-actions"><button data-action="toggle-active" data-character-id="${member.id}" ${deploymentDisabled ? "disabled" : ""}>${deploymentLabel}</button></div>`}
        </div>
      </article>
    `;
  }

  function renderSignaturePreview(member, signatureUpgraded, bloodline, bloodlineUnlocked) {
    const base = core.cardsById[member.signatureCardId];
    const current = core.effectiveCard({ cardId: member.signatureCardId, upgraded: signatureUpgraded });
    const upgraded = base?.upgrade ? core.effectiveCard({ cardId: member.signatureCardId, upgraded: true }) : null;
    if (!base || !current) return "";
    const upgradeText = !signatureUpgraded && upgraded ? cardUpgradePreview(base, upgraded) : "";
    return `
      <article class="signature-preview">
        <div class="signature-preview-head">
          <span class="cost">${current.unplayable ? "!" : current.cost}</span>
          <div><strong>${escapeHtml(current.name)}</strong><small>${cardRarityLabel(base)} · ${cardTypeLabel(current)} · 專屬卡片</small></div>
        </div>
        <p>${escapeHtml(current.text || base.text || "")}</p>
        ${upgradeText ? `<p class="signature-upgrade-preview">升級預覽：${escapeHtml(upgradeText)}</p>` : ""}
        ${signatureUpgraded ? `<span class="signature-state">已升級</span>` : ""}
        ${bloodlineUnlocked && bloodline ? `<span class="signature-state support">血統附加：${escapeHtml(bloodline.name)}</span>` : ""}
        <div class="signature-tags">${(base.tags || []).slice(0, 4).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      </article>
    `;
  }

  function cardUpgradePreview(base, upgraded) {
    return core.upgradeChanges(base,upgraded).map(({label,from,to})=>`${label} ${from}→${to}`).join("，") || "數值與效果提升";
  }

  function renderSquadSlot(member) {
    const loadout = getMemberLoadout(member);
    return `
      <article class="squad-slot faction-${member.factionId || "main"}">
        ${image(characterArt(member.id), `${escapeHtml(member.name)}`, "squad-art")}
        <div>
          <div class="squad-head"><strong>${escapeHtml(member.name)}</strong><span>${formatEnergy(member.energyContribution)} 能量</span></div>
          <p>${escapeHtml(member.role)}</p>
          <div class="squad-equipment">${loadout.item ? `${loadout.item.name}${loadout.entry.upgraded ? "+" : ""}` : "未裝備"}</div>
        </div>
        <button data-action="toggle-active" data-character-id="${member.id}" ${core.getActiveParty(state).length <= 3 ? "disabled" : ""}>候補</button>
      </article>
    `;
  }

  function assignGear(instanceId, destination) {
    const source = getSupportEquipmentSlot(instanceId);
    const holder = getEquipmentHolder(instanceId);
    let next;
    if (destination.startsWith("support:")) next = core.setCustomSupportEquipment(state,destination.slice(8),instanceId);
    else if (destination) next = core.equipItem(state,destination,instanceId);
    else if (source >= 0) next = core.setCustomSupportEquipment(state,source,"");
    else if (holder) next = core.equipItem(state,holder.id,"");
    if (next) dispatch(next,{action:"assign-equipment",instanceId,destination});
  }

  function bindArmory() {
    const zone = app.querySelector?.(".equipment-console");
    if (!zone) return;
    const supply = zone.querySelector("[data-supply]");
    if (supply) supply.onclick = () => {
      Object.assign(storeView,{page:"equipment",index:0,search:"",affordable:false});
      app.querySelector("#hub-tab-shop").click();
    };
    const summary = zone.querySelector(".fit-prompt");
    let chosen = "";
    function select(id) {
      chosen = id;
      const item = state.equipmentInventory.find(e=>e.instanceId===id);
      const gear = core.equipmentById[item?.equipmentId];
      summary.hidden = !gear;
      summary.querySelector("strong").textContent = gear ? `分配「${gear.name}」` : "";
      zone.querySelectorAll(".choose-gear").forEach(button=>{
        const selected = button.dataset.gear===id;
        button.setAttribute("aria-pressed",String(selected));
        button.querySelector("span").textContent = selected?"取消":"選擇";
      });
      zone.querySelectorAll(".fit-gear").forEach(button=>{
        button.hidden = !gear;
        button.disabled = !!id && button.closest("[data-holder]").dataset.current===id;
      });
      zone.classList.toggle("fitting",!!id);
      if (gear) {
        const column = zone.querySelector(".loadout-column");
        if (column.getBoundingClientRect().top<0) column.scrollIntoView({block:"start",behavior:"instant"});
        audio?.play("card.turn",{gain:.74});
      }
    }
    function cancelFitting() {
      const source = zone.querySelector('.choose-gear[aria-pressed="true"]');
      select("");
      source?.focus();
    }
    summary.querySelector("button").onclick = state.screen==="hub" ? cancelFitting : ()=>select("");
    if (state.screen==="hub") zone.addEventListener("keydown",event=>{
      if (chosen && event.key==="Escape" && !event.target.matches("select")) {
        event.stopPropagation();
        event.preventDefault();
        cancelFitting();
      }
    });
    zone.querySelectorAll(".choose-gear").forEach(button=>{
      button.onclick = event=>{
        select(chosen===button.dataset.gear?"":button.dataset.gear);
        if (chosen && !event.detail && state.screen==="hub") zone.querySelector(".fit-gear:enabled")?.focus();
      };
      fx?.bindDrag(button, destination=>{
        audio?.unlock();
        assignGear(button.dataset.gear,destination);
      },()=>{},()=>{},button.dataset.name);
    });
    zone.querySelectorAll(".fit-gear").forEach(button=>{
      button.onclick = event=>{
        assignGear(chosen,button.closest("[data-holder]").dataset.holder);
        if (!event.detail && state.screen==="hub") {
          Array.from(app.querySelectorAll(".choose-gear")).find(source=>source.dataset.gear===chosen)?.focus();
        }
      };
    });
  }

  function renderEquipmentManagement() {
    // The camp reuses the same destinations, with the compact camp presentation.
    const hub = state.screen==="hub";
    const entries = state.equipmentInventory;
    const roster = combatMembers();
    if (hub) roster.sort((a,b)=>Number(!!b.active)-Number(!!a.active));
    const supportCount = (state.playerGrowth?.supportEquipmentIds || []).filter(Boolean).length;
    const equippedCount = Object.keys(state.equipped || {}).filter((id) => roster.some((member) => member.id === id)).length + supportCount;
    return `
      <section class="panel equipment-panel equipment-console ${hub?"field-kit":""}">
        ${hub ? "" : `<div class="section-heading"><div><span class="eyebrow">裝備管理</span><h2>角色裝備與兵器庫</h2></div><p>${entries.length} 件道具 · ${equippedCount} 件已裝備</p></div>`}
        <div class="equipment-layout">
          <section class="loadout-column">
            ${hub ? `<div class="press-title"><h2>裝備調配 <em>LOADOUT</em></h2><p>${roster.length ? "拖到隊員身上，或點裝備再選人" : "招募隊員後可分配裝備"}</p></div>` :
              `<div class="subsection-heading"><strong>角色目前裝備</strong><span>把道具拖到隊員身上，或點圖再選人。</span></div>`}
            <div class="fit-prompt" hidden><strong role="status"></strong><button>取消</button></div>
            <div class="loadout-grid">${roster.map(renderLoadoutCard).join("") || (hub ? `<div class="kit-empty">${icon("battle")}<strong>隊員尚未集結</strong><p>出發前可先放置兩件支援裝備。</p></div>` : "")}</div>
            ${hub ? `<div class="kit-support-label">${icon("aegis")}隊長支援 <span>不佔前排</span></div>` : ""}
            <div class="gear-support">${[0,1].map(renderGearSocket).join("")}</div>
          </section>
          <section class="armory-column">
            ${hub ? `<div class="press-title"><h2>兵器庫 <em>ARMORY</em></h2><p><b>${equippedCount}</b> 已裝備<i>/</i><b>${entries.length}</b> 件</p></div>` :
              `<div class="subsection-heading"><strong>兵器庫</strong><span>也可直接指定持有人。</span></div>`}
            ${renderEquipmentBrowser(entries)}
            ${hub ? `<button data-supply>${icon("treasure")} 兌換裝備 ${icon("next")}</button>` : ""}
          </section>
        </div>
      </section>
    `;
  }

  function renderLoadoutCard(member, index) {
    const loadout = getMemberLoadout(member);
    const effectText = loadout.item ? equipmentEffectLabel(loadout.item, loadout.entry) : "可裝備一件道具";
    return `
      <article data-try-cast="${member.id}" data-holder="${escapeHtml(member.id)}" data-current="${escapeHtml(loadout.entry?.instanceId || "")}" data-label="${escapeHtml(member.name)}" class="loadout-card faction-${member.factionId || "main"} ${member.active ? "active-member" : "reserve-member"}">
        <button class="fit-gear" hidden>裝備給${escapeHtml(member.name)}</button>
        ${image(lobby?.face(member.id) || characterArt(member.id), member.name, "loadout-character-art")}
        ${state.screen==="hub" ? `<span class="kit-index" aria-hidden="true">${String(index+1).padStart(2,"0")}</span>` : ""}
        <div>
          <span class="faction-inline faction-${member.factionId || "main"}">${escapeHtml(memberFactionName(member))}</span>
          <strong>${escapeHtml(member.name)}</strong>
          <p>${member.active ? "出戰中" : "候補"} · ${escapeHtml(member.role)}</p>
          <div class="equipped-preview">${loadout.item ? `${image(equipmentArt(loadout.item.id), "", "loadout-equipment-art")}<span>${escapeHtml(loadout.item.name)}${loadout.entry.upgraded ? "+" : ""}</span>` : "<span>未裝備</span>"}</div>
          <small class="loadout-effect-summary">${escapeHtml(effectText)}</small>
        </div>
      </article>
    `;
  }

  function renderGearSocket(index) {
    const uid = state.playerGrowth?.supportEquipmentIds?.[index];
    const entry = state.equipmentInventory.find(e=>e.instanceId===uid);
    const item = entry && core.equipmentById[entry.equipmentId];
    const label = `支援槽 ${index+1}`;
    const art = item ? equipmentArt(item.id) : "./src/assets/generated/reward-salvage-cache.webp";
    return `<article class="support-socket" data-holder="support:${index}" data-label="${label}" data-current="${escapeHtml(uid || "")}">
      <button class="fit-gear" hidden>放入${label}</button>
      ${image(art, "", "socket-art")}
      <div><small>${label}</small><strong>${item ? escapeHtml(item.name)+(entry.upgraded?"+":"") : "未裝備"}</strong>
      ${item ? `<span>${escapeHtml(equipmentEffectLabel(item,entry))}</span>` : ""}</div>
    </article>`;
  }

  function renderEquipmentBrowser(entries) {
    if (!entries.length && state.screen==="hub") return `<div class="kit-empty">${image("./src/assets/generated/reward-salvage-cache.webp","","empty-kit-art")}<strong>還沒有裝備</strong><p>可從劇本帶回掉落物，或到商店兌換。</p></div>`;
    if (!entries.length) return `<p class="empty-state">目前還沒有裝備。</p>`;
    const groups = groupEquipmentBySource(entries);
    return `<div class="management-group-list armory-group-list">${groups.map((group,index) => `
      <details class="management-group equipment-group" ${groups.length===1 || state.screen==="hub" && index===0?"open":""}>
        <summary><span><strong>${group.name}</strong><small>${group.description || "可裝備道具"}</small></span><em>${group.entries.length} 件</em></summary>
        <div class="armory-list">${group.entries.map(renderArmoryItem).join("")}</div>
      </details>
    `).join("")}</div>`;
  }

  function renderArmoryItem(entry) {
    const item = core.equipmentById[entry.equipmentId];
    const holder = getEquipmentHolder(entry.instanceId);
    const supportSlot = getSupportEquipmentSlot(entry.instanceId);
    const equipped = holder || supportSlot >= 0;
    return `
      <article class="armory-item rarity-${item.rarity || "common"} ${equipped ? "equipped" : ""}">
        <button class="choose-gear" data-gear="${escapeHtml(entry.instanceId)}" data-name="${escapeHtml(item.name)}" aria-pressed="false" aria-label="選擇${escapeHtml(item.name)}">${image(equipmentArt(item.id), "", "armory-art")}<span>選擇</span></button>
        <div class="armory-copy">
          <div class="armory-head"><strong>${item.name}${entry.upgraded ? "+" : ""}</strong><span>${rarityLabel(item.rarity)}${item.weaponClass === "firearm" ? " · 槍械" : ""}${supportSlot >= 0 ? ` · 隊長支援${supportSlot + 1}` : ""}</span></div>
          <p class="gear-power">${escapeHtml(equipmentEffectLabel(item, entry))}</p>
          <label class="assign-row"><span>持有人</span><select data-action="assign-equipment" data-equipment-instance-id="${entry.instanceId}">${renderEquipmentHolderOptions(holder, supportSlot)}</select></label>
        </div>
      </article>
    `;
  }

  function renderEquipmentHolderOptions(holder, supportSlot = -1) {
    const active = core.getActiveParty(state);
    const reserve = combatMembers().filter((member) => !member.active);
    const optionFor = (member) => `<option value="${escapeHtml(member.id)}" ${holder?.id === member.id ? "selected" : ""}>${escapeHtml(member.name)}${member.active ? " · 出戰" : " · 候補"}</option>`;
    return `
      <option value="" ${holder || supportSlot >= 0 ? "" : "selected"}>未裝備</option>
      <optgroup label="隊長支援">${[0,1].map(i=>`<option value="support:${i}" ${supportSlot===i?"selected":""}>隊長支援槽 ${i+1}${state.playerGrowth?.supportEquipmentIds?.[i] && supportSlot!==i?" · 替換":""}</option>`).join("")}</optgroup>
      <optgroup label="出戰隊伍">${active.map(optionFor).join("")}</optgroup>
      <optgroup label="候補隊員">${reserve.map(optionFor).join("")}</optgroup>
    `;
  }

  function getMemberLoadout(member) {
    const entry = state.equipmentInventory.find((item) => item.instanceId === state.equipped?.[member.id]);
    return { entry, item: entry ? core.equipmentById[entry.equipmentId] : null };
  }

  function getEquipmentHolder(instanceId) {
    const holderId = Object.entries(state.equipped || {}).find(([, value]) => value === instanceId)?.[0];
    return holderId ? combatMembers().find((member) => member.id === holderId) : null;
  }

  function getSupportEquipmentSlot(instanceId) {
    return (state.playerGrowth?.supportEquipmentIds || []).findIndex((id) => id === instanceId);
  }

  function equipmentVisibilityRank(entry, activeInstanceId = "") {
    if (entry.instanceId === activeInstanceId) return 0;
    if (getSupportEquipmentSlot(entry.instanceId) >= 0) return 1;
    if (getEquipmentHolder(entry.instanceId)) return 2;
    return 3;
  }

  function sortEquipmentEntriesForVisibility(entries, activeInstanceId = "") {
    return entries
      .map((entry, index) => ({ entry, index, rank: equipmentVisibilityRank(entry, activeInstanceId) }))
      .sort((left, right) => left.rank - right.rank || left.index - right.index)
      .map((row) => row.entry);
  }

  function renderEffectMatrix(mode = "hub") {
    const bonds = core.getActiveBonds(state);
    const loadoutRows = getLoadoutEffectRows();
    const supportRows = getSupportEffectRows();
    const activeParty = core.getActiveParty(state);
    const currentTab = hubTabLabel(state.hubTab || "deployment");
    const title = mode === "combat" ? "戰鬥加成來源" : "作戰中樞";
    const subtitle = mode === "combat" ? "主要決策資訊前移到卡牌、敵人與狀態列。" : "羈絆、角色裝備與隊長支援集中顯示。";
    return `
      <section class="panel effect-matrix ${mode === "combat" ? "combat-effect-matrix compact" : ""}">
        <div class="section-heading"><div><span class="eyebrow">效果矩陣</span><h2>${title}</h2></div><p>${subtitle}</p></div>
        <div class="effect-matrix-grid">
          <article class="effect-cell">
            <span>${mode === "combat" ? "戰鬥狀態" : "目前分頁"}</span>
            <strong>${mode === "combat" ? `回合 ${state.turn}` : currentTab}</strong>
            <p>${mode === "combat" ? `出戰 ${activeParty.length} 人 · 能量 ${state.energy}/${state.maxEnergy}` : `獎勵點 ${state.rewardPoints} · 支線 ${state.sideStories}`}</p>
          </article>
          <article class="effect-cell">
            <span>羈絆加成</span>
            <strong>${bonds.length ? `已啟用 ${bonds.length} 條` : "未啟用"}</strong>
            ${renderEffectRows(bonds.map((bond) => ({ label: "羈絆", name: bond.name, text: bond.text, tone: "bond" })).slice(0, mode === "combat" ? 2 : 4), "調整出戰角色可啟用羈絆。")}
          </article>
          <article class="effect-cell">
            <span>裝備持有人</span>
            <strong>${loadoutRows.length ? `${loadoutRows.length} 件可見` : "未裝備"}</strong>
            ${renderEffectRows(loadoutRows.slice(0, mode === "combat" ? 3 : 6), "角色與支援槽尚未配置裝備。")}
          </article>
          <article class="effect-cell">
            <span>隊長支援</span>
            <strong>${supportRows.length ? `${supportRows.length} 項啟用` : "空槽"}</strong>
            ${renderEffectRows(supportRows.slice(0, 5), "維持 1 變異血統 / 2 一般血統 / 2 支援裝備上限。")}
          </article>
        </div>
      </section>
    `;
  }

  function renderEffectRows(rows, emptyText) {
    if (!rows.length) return `<p class="empty-state compact">${escapeHtml(emptyText)}</p>`;
    return `<div class="effect-row-list">${rows.map((row) => `
      <div class="loadout-effect-row tone-${escapeHtml(row.tone || "neutral")}">
        <span>${escapeHtml(row.label)}</span>
        <strong>${escapeHtml(row.name)}</strong>
        <small>${escapeHtml(row.text)}</small>
      </div>
    `).join("")}</div>`;
  }

  function renderModifierChips(kind, context = {}) {
    const chips = buildModifierChips(kind, context).filter((chip) => chip && chip.value !== "");
    if (!chips.length) return "";
    return `<div class="modifier-chip-row ${kind}-chips">${chips.map((chip) => `
      <span class="modifier-chip tone-${escapeHtml(chip.tone || "neutral")}"${modifierChipTooltipAttrs(chip)}><b>${escapeHtml(chip.label)}</b><em>${escapeHtml(chip.value)}</em></span>
    `).join("")}</div>`;
  }

  function modifierChipTooltipAttrs(chip) {
    return chip.tooltip ? ` data-tooltip="${escapeHtml(chip.tooltip)}"` : "";
  }

  function buildModifierChips(kind, context) {
    if (kind === "card") return buildCardModifierChips(context);
    if (kind === "character") return buildCharacterModifierChips(context);
    if (kind === "bond") return summarizeEffectChips(context.bond?.effects, "羈絆");
    return [];
  }

  function buildCardModifierChips({ card, cost, owner, bloodline, bloodlineUnlocked }) {
    const bonds = core.getActiveBonds(state);
    const equipmentRows = getCardRelevantEffectRows(card);
    const supportRows = getSupportEffectRows();
    const chips = [
      { label: "費用", value: card.unplayable ? "不可打出" : String(cost), tone: cost > state.energy ? "danger" : "signal" },
      { label: "類型", value: cardTypeLabel(card), tone: card.type },
      owner ? { label: "擁有者", value: owner.name, tone: "owner" } : null,
      bloodlineUnlocked && bloodline ? { label: "血統", value: bloodline.name, tone: "support", tooltip: joinTooltipLines([bloodline.name, bloodline.text]) } : null,
      bonds.length ? { label: "羈絆", value: `${bonds.length} 條`, tone: "bond", tooltip: buildRowsTooltip("已啟用羈絆", bonds) } : null,
      equipmentRows.length ? { label: "裝備", value: equipmentRows.slice(0, 2).map((row) => row.name).join(" / "), tone: "equipment", tooltip: buildRowsTooltip("會影響這張牌的裝備", equipmentRows) } : null,
      supportRows.length ? { label: "隊長支援", value: `${supportRows.length} 項`, tone: "support", tooltip: buildRowsTooltip("隊長支援與血統", supportRows) } : null
    ];
    return chips;
  }

  function buildCharacterModifierChips({ member, loadout, signature, bloodline, bloodlineUnlocked }) {
    const memberBonds = getCharacterBondRows(member);
    return [
      { label: "職能", value: member.role, tone: member.active ? "signal" : "neutral" },
      { label: "能量", value: formatEnergy(member.energyContribution), tone: "signal" },
      signature ? { label: "專屬牌", value: signature.name, tone: "owner" } : null,
      loadout?.item ? { label: "裝備", value: `${loadout.item.name}${loadout.entry?.upgraded ? "+" : ""}`, tone: "equipment", tooltip: buildEquipmentTooltip(loadout.item, loadout.entry, member.name) } : { label: "裝備", value: "未裝備", tone: "neutral" },
      bloodlineUnlocked && bloodline ? { label: "血統", value: bloodline.name, tone: "support", tooltip: joinTooltipLines([bloodline.name, bloodline.text]) } : null,
      memberBonds.length ? { label: "羈絆", value: `${memberBonds.length} 條`, tone: "bond", tooltip: buildRowsTooltip(`${member.name} 的羈絆`, memberBonds) } : null
    ];
  }

  function getCardDisabledReason(instance, card, cost) {
    if (card.unplayable) return "詛咒不可打出";
    if (cost > state.energy) return `能量不足：需要 ${cost}`;
    if (instance.ownerId && !state.party.some((member) => member.id === instance.ownerId && member.active && core.isAlive(member))) return "專屬角色未出戰或倒下";
    return "";
  }

  function getLoadoutEffectRows() {
    const characterRows = combatMembers().map((member) => {
      const loadout = getMemberLoadout(member);
      if (!loadout.item) return null;
      return {
        label: member.active ? "出戰裝備" : "候補裝備",
        name: `${member.name} · ${loadout.item.name}${loadout.entry.upgraded ? "+" : ""}`,
        text: equipmentEffectLabel(loadout.item, loadout.entry),
        tone: "equipment",
        effect: loadout.item.effect,
        item: loadout.item,
        entry: loadout.entry,
        member
      };
    }).filter(Boolean);
    const supportRows = getSupportEquipmentRows();
    return [...characterRows, ...supportRows];
  }

  function getSupportEffectRows() {
    const growth = state.playerGrowth || {};
    const activeMutation = core.customMutationsById[growth.activeMutationId] || null;
    const activeTags = (growth.activeTagIds || []).map((id) => core.customTagsById[id]).filter(Boolean);
    const mutationRows = activeMutation ? [{ label: "變異血統", name: activeMutation.name, text: activeMutation.text, tone: "support", effects: activeMutation.effects }] : [];
    const tagRows = activeTags.map((tag, index) => ({ label: `一般血統 ${index + 1}`, name: tag.name, text: tag.text, tone: "support", effects: tag.effects }));
    return [...mutationRows, ...tagRows, ...getSupportEquipmentRows()];
  }

  function getSupportEquipmentRows() {
    const ids = state.playerGrowth?.supportEquipmentIds || [];
    return ids.map((instanceId, index) => {
      const entry = state.equipmentInventory.find((item) => item.instanceId === instanceId);
      const item = entry ? core.equipmentById[entry.equipmentId] : null;
      if (!item) return null;
      return {
        label: `支援槽 ${index + 1}`,
        name: `${item.name}${entry.upgraded ? "+" : ""}`,
        text: equipmentEffectLabel(item, entry),
        tone: "support",
        effect: item.effect,
        item,
        entry,
        scope: "support"
      };
    }).filter(Boolean);
  }

  function getCardRelevantEffectRows(card) {
    const rows = getLoadoutEffectRows();
    if (!card) return rows.slice(0, 3);
    const effectsByType = {
      attack: ["attackBonus", "firstAttackBonus", "firstAttackBurn", "firstAttackPierce"],
      guard: ["turnBlock", "openingEvade"],
      support: ["turnHealLowest", "turnStressRelief", "turnBlock"],
      tactic: ["openingDraw", "openingEnergy"]
    };
    const matching = rows.filter((row) => (effectsByType[card.type] || []).includes(row.effect));
    return matching.length ? matching : rows.slice(0, 2);
  }

  function getCharacterBondRows(member) {
    if (!member) return [];
    return core.getActiveBonds(state).filter((bond) => {
      if (Array.isArray(bond.members) && bond.members.includes(member.id)) return true;
      if (Array.isArray(bond.sourceMembers) && bond.sourceMembers.includes(member.id)) return true;
      if (bond.faction && (bond.faction === member.factionId || bond.faction === member.faction)) return true;
      return false;
    });
  }

  function buildEquipmentTooltip(item, entry, holderName = "") {
    return joinTooltipLines([
      `${item.name}${entry?.upgraded ? "+" : ""}`,
      holderName ? `持有人：${holderName}` : "",
      `效果：${equipmentEffectLabel(item, entry)}`,
      item.text ? `說明：${item.text}` : ""
    ]);
  }

  function buildRowsTooltip(title, rows, limit = 6) {
    const visibleRows = rows.slice(0, limit).map((row) => {
      const name = row.name || row.label || "效果";
      const text = row.text || summarizeEffectsForTooltip(row.effects);
      const label = row.label && row.label !== name ? `${row.label} · ` : "";
      return `${label}${name}${text ? `：${text}` : ""}`;
    });
    const remaining = rows.length > limit ? `另有 ${rows.length - limit} 項，完整資料可在右側抽屜查看。` : "";
    return joinTooltipLines([title, ...visibleRows, remaining]);
  }

  function summarizeEffectsForTooltip(effects) {
    const parts = Object.entries(effects || {}).slice(0, 5).map(([effect, value]) => `${effectLabel(effect)} ${formatEffectValue(value)}`);
    return parts.join(" / ");
  }

  function joinTooltipLines(lines) {
    return lines.map((line) => String(line || "").trim()).filter(Boolean).join("\n");
  }

  function equipmentEffectLabel(item, entry) {
    if (!item) return "未裝備";
    const amount = Number(entry?.upgraded ? item.upgradedAmount ?? item.amount : item.amount);
    const base = {
      attackBonus: `攻擊牌傷害 +${amount}`,
      firstAttackBonus: `首張攻擊 +${amount}`,
      openingDraw: `開場抽牌 +${amount}`,
      turnBlock: `回合護甲 +${amount}`,
      turnStressRelief: `回合壓力 -${amount}`,
      firstAttackBurn: `首攻燃燒 +${amount}`,
      turnHealLowest: `最低生命治療 +${amount}`,
      openingEvade: `開場閃避 +${amount}`,
      firstAttackPierce: `首攻穿甲 +${amount}`,
      openingEnergy: `首回合能量 +${amount}`
    }[item.effect] || `${equipmentEffectTypeLabel(item.effect)} +${amount}`;
    const firearmBoost = item.weaponClass === "firearm" ? getFirearmMultiplier() : 1;
    return firearmBoost > 1 ? `${base} · 槍械羈絆 x${formatMultiplier(firearmBoost)}` : base;
  }

  function equipmentEffectTypeLabel(effect) {
    return {
      attackBonus: "攻擊加成",
      firstAttackBonus: "首攻加成",
      openingDraw: "開場抽牌",
      turnBlock: "回合護甲",
      turnStressRelief: "壓力修正",
      firstAttackBurn: "首攻燃燒",
      turnHealLowest: "生命支援",
      openingEvade: "開場閃避",
      firstAttackPierce: "首攻穿甲",
      openingEnergy: "開場能量"
    }[effect] || effect || "效果";
  }

  function summarizeEffectChips(effects, label) {
    return Object.entries(effects || {}).slice(0, 4).map(([effect, value]) => ({ label, value: `${effectLabel(effect)} ${formatEffectValue(value)}`, tone: "bond" }));
  }

  function effectLabel(effect) {
    return {
      attackBonus: "攻擊",
      statusExploitBonus: "狀態追擊",
      openingEnergy: "首回合能量",
      openingDraw: "開場抽牌",
      turnBlockAll: "全隊護甲",
      turnReduceStressAll: "壓力降低",
      turnStressAll: "壓力代價",
      turnHealAll: "全隊恢復",
      firearmMultiplier: "槍械放大",
      firstAttackPierce: "首攻穿甲",
      firstTacticDraw: "戰術抽牌",
      firstTacticCostReduction: "戰術降費",
      secondCardDamage: "二連追加"
    }[effect] || effect;
  }

  function formatEffectValue(value) {
    return typeof value === "number" && value > 0 ? `+${value}` : String(value);
  }

  function getFirearmMultiplier() {
    return core.getActiveBonds(state).reduce((max, bond) => Math.max(max, Number(bond.effects?.firearmMultiplier || 1)), 1);
  }

  function formatMultiplier(value) {
    return Number(value).toFixed(2).replace(/\.?0+$/, "");
  }

  function formatPercent(value) {
    return `${Math.round(Number(value || 0) * 100)}%`;
  }

  function hubTabLabel(tab) {
    return {
      deployment: "出戰部署",
      roster: "角色整備",
      growth: "隊長強化",
      shop: "強化商店"
    }[tab] || "出戰部署";
  }

  function groupMembersByFaction(members) {
    const groups = new Map();
    members.forEach((member) => {
      const id = member.factionId || "main";
      if (!groups.has(id)) groups.set(id, { id, name: memberFactionName(member), members: [], activeCount: 0, energy: 0 });
      const group = groups.get(id);
      group.members.push(member);
      if (member.active && !core.isMemberUnavailable?.(member)) group.activeCount += 1;
      group.energy += Number(member.energyContribution || 0);
    });
    return [...groups.values()].sort((a, b) => Number(b.activeCount) - Number(a.activeCount) || a.name.localeCompare(b.name, "zh-Hant"));
  }

  function groupMembersByRosterSource(members) {
    const byId = new Map(members.map((member) => [member.id, member]));
    const used = new Set();
    const sources = data.characterSources || [];
    const groups = sources.map((source) => {
      const sourceMembers = (source.memberIds || []).map((id) => byId.get(id)).filter(Boolean);
      sourceMembers.forEach((member) => used.add(member.id));
      return makeRosterSourceGroup(source, sourceMembers);
    }).filter((group) => group.members.length);
    const missing = members.filter((member) => !used.has(member.id));
    if (missing.length) {
      groups.push(makeRosterSourceGroup({ id: "other", name: "其他角色", description: "尚未歸入來源分類的角色。", heroFileName: "roster-hero-main.webp" }, missing));
    }
    return groups;
  }

  function makeRosterSourceGroup(source, members) {
    const activeCount = members.filter((member) => member.active && !core.isMemberUnavailable?.(member)).length;
    const energy = members.reduce((sum, member) => sum + Number(member.energyContribution || 0), 0);
    const factionId = members.find((member) => member.factionId)?.factionId || source.id;
    return { ...source, name: source.id === "main" ? state.teamName || "中洲隊" : source.name, members, activeCount, energy, factionId };
  }

  function groupEquipmentBySource(entries) {
    const sources = new Map((data.equipmentSources || []).map((source) => [source.id, source]));
    const groups = new Map();
    entries.forEach((entry) => {
      const item = core.equipmentById[entry.equipmentId];
      const id = item.sourceId || "main-god-equipment";
      const source = sources.get(id) || { id, name: item.sourceName || "主神裝備", description: "" };
      if (!groups.has(id)) groups.set(id, { ...source, entries: [] });
      groups.get(id).entries.push(entry);
    });
    return [...groups.values()]
      .map((group, index) => ({ ...group, index, entries: sortEquipmentEntriesForVisibility(group.entries) }))
      .sort((left, right) => {
        const leftRank = Math.min(...left.entries.map((entry) => equipmentVisibilityRank(entry)));
        const rightRank = Math.min(...right.entries.map((entry) => equipmentVisibilityRank(entry)));
        return leftRank - rightRank || left.index - right.index;
      });
  }

  function renderBondPanel(mode) {
    if (mode === "roster" && global.MainGodBonds) {
      return '<section class="bond-gallery" data-bond-gallery aria-label="上陣羈絆"></section>';
    }
    if (mode === "deployment" && global.MainGodBonds) {
      return global.MainGodBonds.summary(state,{image,icon,face:lobby?.face || characterArt,escapeHtml});
    }
    const bonds = core.getActiveBonds(state);
    return `
      <section class="panel bond-panel ${mode === "combat" ? "compact" : ""}">
        <div class="section-heading"><div><span class="eyebrow">上陣羈絆</span><h2>${bonds.length ? `已啟用 ${bonds.length} 條` : "尚未啟用"}</h2></div></div>
        <div class="bond-grid">${bonds.map((bond) => `<article class="bond-card"><strong>${bond.name}</strong><p>${bond.text}</p>${renderModifierChips("bond", { bond })}</article>`).join("") || "<p class=\"empty-state\">調整出戰角色可啟用羈絆效果。</p>"}</div>
      </section>
    `;
  }

  function effectiveUpgradeCost(cost) {
    const sideStoryCost = Number(cost?.sideStoryCost || 0);
    const rewardPointCost = Number(cost?.rewardPointCost ?? (sideStoryCost ? sideStoryCost * Number(data.economy?.defaultSideStoryPointCost || 1400) : 0));
    return { rewardPointCost, sideStoryCost };
  }

  function canAffordUpgradeCost(cost) {
    const normalized = effectiveUpgradeCost(cost);
    return state.upgradeTokens > 0 || (state.rewardPoints >= normalized.rewardPointCost && state.sideStories >= normalized.sideStoryCost);
  }

  function formatUpgradeCost(cost) {
    const normalized = effectiveUpgradeCost(cost);
    return [
      normalized.rewardPointCost ? `${normalized.rewardPointCost} 點` : "",
      normalized.sideStoryCost ? `${normalized.sideStoryCost} 支線` : ""
    ].filter(Boolean).join(" / ") || "免費";
  }

  function canAffordResourceCost(cost) {
    const normalized = effectiveUpgradeCost(cost);
    return state.rewardPoints >= normalized.rewardPointCost && state.sideStories >= normalized.sideStoryCost;
  }

  function recoveryMeta(status) {
    return core.defeatFates?.[status] || data.defeatFates?.[status] || { label: "不可出戰", text: "需要處理後才能重新上場。", tone: status || "lost" };
  }

  function activeRescueMissionsForCharacter(characterId) {
    return (state.campaign?.rescueMissions || []).filter((mission) => mission.status === "active" && mission.characterId === characterId);
  }

  function recoveryActionLabel(status) {
    if (status === "dead") return "復活";
    if (status === "lost") return "追蹤重逢";
    if (status === "injured") return "主神治療";
    return "處理後果";
  }

  function recoveryStatusText(member) {
    const status = core.memberRecoveryStatus?.(member) || member.recoveryStatus || null;
    if (!status) return "";
    const remaining = Number(member.recoveryRunsRemaining || 0);
    if (status === "dead") return recoveryMeta(status).label;
    return remaining > 0 ? `${recoveryMeta(status).label} · ${remaining} 場` : recoveryMeta(status).label;
  }

  function fateReturnMeta(mode) {
    if (mode === "costly-revival") return { label: "復活代價", tone: "fatal", text: "這名角色是透過救援奇遇付出代價回歸。" };
    if (mode === "field-rehab") return { label: "復健回歸", tone: "injury", text: "這名角色的重傷被改寫成可完成的復健線。" };
    if (mode === "hardened-return") return { label: "黑化歸來", tone: "lost", text: "這名角色從失散裂縫裡變強回來。" };
    if (mode === "paid-recovery") return { label: "主神修復", tone: "escape", text: "這名角色由主神付費修復回歸。" };
    return null;
  }

  function shopFlip(art, name, label, note) {
    return `<button type="button" class="shop-flip" data-flip aria-label="翻看${escapeHtml(name)}詳情" aria-pressed="false">
      <span class="flip-surfaces">
        <span class="flip-front">${art}<small>${icon("deck")} 翻面</small></span>
        <span class="flip-back">${crest()}<b>${escapeHtml(label)}</b><span>${escapeHtml(note)}</span></span>
      </span>
    </button>`;
  }

  function permanentArt(id) {
    const keys = {
      "team-opening-block":"captain-shield-rally", "team-opening-draw":"team-tactics",
      "team-opening-energy":"adrenaline-rush", "team-field-aegis":"iron-guard",
      "team-field-medic":"field-medicine", "team-focus-fire":"focus-fire",
      "team-status-exploit":"player-profiler-weakpoint-mark", "team-tactical-cycle":"pencilgon-meta-trap",
      "team-fifth-card-relay":"psychic-barrier", "team-evasive-opening":"emergency-dodge"
    };
    return skillArt(keys[id] || "team-tactics");
  }

  function renderPermanentUpgrade(upgrade, index) {
    const owned = state.permanentUpgrades.team.includes(upgrade.id);
    const canBuy = canAffordUpgradeCost(upgrade);
    const price = formatUpgradeCost(upgrade);
    const art = image(permanentArt(upgrade.id),"","relic-art") + `<span class="imprint-index" aria-hidden="true">${String(index+1).padStart(2,"0")}</span>`;
    const label = owned ? "已啟用" : state.upgradeTokens > 0 ? "使用永久強化券" : price;
    const missing = effectiveUpgradeCost(upgrade);
    const resources = [
      missing.rewardPointCost > state.rewardPoints && `欠 ${missing.rewardPointCost-state.rewardPoints} 點`,
      missing.sideStoryCost > state.sideStories && `欠 ${missing.sideStoryCost-state.sideStories} 支線`
    ].filter(Boolean);
    const note = owned ? "已永久生效，之後的遠征都會保留。" : canBuy ? `原價 ${price}。${state.upgradeTokens ? "可用 1 張強化券兌換。" : "全隊永久生效，戰敗後仍會保留。"}` : resources.join(" · ");
    return `<article class="upgrade-item ${owned ? "infused" : ""}">
      ${shopFlip(art, upgrade.name, owned ? "刻印已啟用" : "永久強化", note)}
      <div class="relic-info"><strong>${upgrade.name}</strong><p>${upgrade.text}</p></div>
      <button data-action="buy-permanent" aria-label="${escapeHtml(upgrade.name)} · ${label}" data-upgrade-id="${upgrade.id}" ${owned || !canBuy ? "disabled" : ""}>
        ${icon(owned ? "check" : "elite")} ${label}
      </button>
    </article>`;
  }

  function renderShopItem(entry) {
    const item = entry.kind === "card" ? core.cardsById[entry.itemId] : core.equipmentById[entry.itemId];
    if (!item) return "";
    const bought = state.purchased[entry.id] || 0;
    const ownedEquipment = entry.kind === "equipment" && state.equipmentInventory.some((value) => value.equipmentId === entry.itemId);
    const rewardPointCost = core.discountedShopRewardPointCost?.(state, entry.rewardPointCost) ?? entry.rewardPointCost;
    const canAfford = state.rewardPoints >= rewardPointCost && state.sideStories >= Number(entry.sideStoryCost || 0);
    const label = entry.kind === "card" ? (item.sourceName || "主神基礎") : (item.sourceName || "主神裝備");
    const discountLabel = rewardPointCost < entry.rewardPointCost ? ` <em>原 ${entry.rewardPointCost}</em>` : "";
    const costText = `${rewardPointCost} 點${entry.sideStoryCost ? ` / ${entry.sideStoryCost} 支線` : ""}`;
    if (entry.kind === "card") {
      const ownership = cardOwnershipState(item.id);
      const stockLocked = ownership.repeatable && bought >= entry.stock;
      const disabled = ownership.status === "max" || stockLocked || !canAfford;
      const buttonLabel = ownership.status === "max" ? "已擁有最高級技能" : ownership.status === "upgrade" ? `強化+ · ${costText}` : stockLocked ? "已達購買上限" : `購買 · ${costText}`;
      const best = core.effectiveCard({cardId:item.id,upgraded:true});
      const current = core.effectiveCard({cardId:item.id,upgraded:ownership.entry?.upgraded});
      const detail = shopFlip(renderCardArtFrame(item, "shop-art"), item.name, item.upgrade ? "強化前後" : cardTypeLabel(item), item.upgrade ? cardUpgradePreview(item,best) : item.text);
      return `<article class="shop-item shop-card-item rarity-${cardRarityTier(item)} ownership-${ownership.status}">${detail}<span class="eyebrow">${label} · ${cardRarityLabel(item)} · ${current.cost} 能量</span><h3>${item.name}${ownership.entry?.upgraded ? "+" : ""}</h3><div class="shop-status-row"><span class="ownership-chip ${ownership.status}">${ownership.label}</span><span>${costText}${discountLabel}</span></div><p>${current.text}</p><button data-action="buy-shop" data-shop-id="${entry.id}" ${disabled ? "disabled" : ""}>${buttonLabel}</button></article>`;
    }
    const disabled = bought >= entry.stock || ownedEquipment || !canAfford;
    const flip = shopFlip(image(equipmentArt(item.id), "", "shop-art"), item.name, "裝備強化", equipmentEffectLabel(item,{})+" → "+equipmentEffectLabel(item,{upgraded:true}));
    return `<article class="shop-item">${flip}<span class="eyebrow">${label} · ${rarityLabel(item.rarity)}</span><h3>${item.name}</h3><div class="shop-status-row"><span class="ownership-chip ${ownedEquipment ? "max" : "new"}">${ownedEquipment ? "已擁有" : "未持有"}</span><span>${costText}${discountLabel}</span></div><p>${escapeHtml(equipmentEffectLabel(item,{}))}</p><button data-action="buy-shop" data-shop-id="${entry.id}" ${disabled ? "disabled" : ""}>${ownedEquipment ? "已擁有" : `購買 · ${costText}`}</button></article>`;
  }

  function renderDeckFilters() {
    const counts = new Map([["all",state.deck.length]]);
    state.deck.forEach(entry=>{
      const type = core.cardsById[entry.cardId].type;
      counts.set(type,(counts.get(type) || 0)+1);
    });
    if (!counts.has(storeView.deckType)) storeView.deckType = "all";
    return `<div class="deck-filters" aria-label="篩選牌組">${["all","attack","guard","support","tactic","curse"].filter(id=>counts.has(id)).map(id=>
      `<button data-deck-filter="${id}" aria-pressed="${id===storeView.deckType}">${id==="all"?"全部":cardTypeLabel({type:id})}<b>${counts.get(id)}</b></button>`).join("")}</div>`;
  }

  function renderDeckEntry(entry) {
    const card = core.effectiveCard(entry);
    const curse = card.category === "curse";
    const cost = Number(curse ? data.economy?.curseRemovalCost || 400 : data.economy?.deckCardRemovalCost || 300);
    const minimum = Number(data.economy?.minimumDeckSize || 6);
    const locked = !curse && state.deck.length <= minimum;
    const verb = curse ? "淨化" : "移除";
    const afford = state.rewardPoints>=cost;
    const label = locked ? `最少保留 ${minimum} 張` : !afford ? `尚欠 ${cost-state.rewardPoints} 點` : `${verb} · ${cost} 點`;
    return `<article class="deck-row ${card.type} rarity-${cardRarityTier(card)}" data-deck-type="${card.type}" ${storeView.deckType!=="all" && storeView.deckType!==card.type?"hidden":""}>
      <div class="deck-face">
        ${renderCardArtFrame(card)}<span class="deck-cost">${curse ? "!" : card.cost}</span>
        <div class="deck-copy"><small>${cardTypeLabel(card)}${entry.upgraded ? " · 已強化" : ""}</small><strong>${escapeHtml(card.name)}</strong><p>${escapeHtml(card.text)}</p></div>
        <button data-extract ${locked||!afford?"disabled":""} aria-expanded="false">${label}</button>
      </div>
      <div class="deck-back" hidden>
        ${crest()}<strong>${verb}「${escapeHtml(card.name)}」？</strong>
        <span>花費 ${cost} 點<br>牌組 ${state.deck.length} → ${state.deck.length-1} 張</span>
        <button data-action="${curse?"remove-curse":"remove-deck-card"}" data-deck-id="${entry.instanceId}">確認${verb}</button>
        <button data-keep>保留此牌</button>
      </div>
    </article>`;
  }

  function renderRunParty() {
    return `<section class="panel"><div class="section-heading"><div><span class="eyebrow">遠征隊伍</span><h2>目前狀態</h2></div></div><div class="run-party-grid">${core.getActiveParty(state).map((member) => `<article>${image(characterArt(member.id), "", "run-party-art")}<div><span class="faction-inline faction-${member.factionId || "main"}">${escapeHtml(memberFactionName(member))}</span><strong>${escapeHtml(member.name)}</strong></div>${renderMeter("生命", member.hp, member.maxHp, "hp")}${renderMeter("壓力", member.stress, 100, "stress")}</article>`).join("")}</div></section>`;
  }

  function renderPortraitCard(member) {
    return `<article class="portrait-card faction-${member.factionId || "main"}">${image(characterArt(member.id), `${escapeHtml(member.name)}插畫`, "portrait-art")}<span class="faction-badge">${escapeHtml(memberFactionName(member))}</span><span class="energy-badge">${formatEnergy(member.energyContribution)} 能量</span><h3>${escapeHtml(member.name)}</h3><p>${escapeHtml(member.passiveText)}</p></article>`;
  }

  function renderDefeat() {
    const report = state.pending?.report || state.lastDefeatReport || null;
    if (state.run?.scenarioId === "tutorial" && state.playerProfile) {
      return `<section class="defeat-layout"><div class="defeat-report">${image(defeatArt(report?.imageFile), "", "defeat-art")}
        <div class="defeat-report-copy"><span class="eyebrow">序章 · 生化危機</span><h2>蜂巢重啟</h2><p>白光把你送回了列車。保留角色設定，從第一戰重新開始，本次獲得的獎勵會重置。</p>
        <button class="primary-action" data-action="return-after-defeat">返回列車，再試一次</button></div></div>${renderLog()}</section>`;
    }
    const fates = report?.fates || [];
    return `
      <section class="defeat-layout">
        <div class="defeat-report">
          ${image(defeatArt(report?.imageFile), "", "defeat-art")}
          <div class="defeat-report-copy">
            <span class="eyebrow">${escapeHtml(report?.scenarioName || "遠征失敗")}${report?.superHard ? " · 超困難副本" : ""}</span>
            <h2>${escapeHtml(report?.title || "全隊失去戰鬥能力")}</h2>
            <p>${escapeHtml(report?.subtitle || "本次取得的一般卡牌、裝備與暫時強化將失去；招募角色、詛咒與支線劇情會保留。")}</p>
            <blockquote>${escapeHtml(report?.line || "主神沒有解釋，只有結算。")}</blockquote>
          </div>
        </div>
        <section class="defeat-fate-panel">
          <div class="section-heading"><div><span class="eyebrow">角色後果</span><h2>${fates.length ? `${fates.length} 名出戰者結算` : "後果未明"}</h2></div><p>死亡、重傷與失散會留下後續路線；可直接付費處理，也可重進劇本救回或讓角色變強歸來。</p></div>
          <div class="defeat-fate-grid">
            ${fates.map((fate) => `<article class="defeat-fate fate-${escapeHtml(fate.tone || fate.fate)}"><strong>${escapeHtml(fate.name)}</strong><span>${escapeHtml(fate.label)}</span><p>${escapeHtml(fate.text)}</p></article>`).join("") || "<p class=\"empty-state\">沒有可結算的出戰者。</p>"}
          </div>
        </section>
        <button class="primary-action" data-action="return-after-defeat">承受後果，返回主神空間</button>
        ${renderLog()}
      </section>
    `;
  }

  function renderLog() {
    return `<div class="log-panel" role="log" aria-live="polite" aria-relevant="additions text">${state.log.slice().reverse().map((line) => `<p>${escapeHtml(line)}</p>`).join("")}</div>`;
  }

  function renderMeter(label, value, max, type) {
    const ratio = Math.max(0, Math.min(100, (value / max) * 100));
    const ariaNow = Math.max(0, Math.min(max, value));
    return `<div class="meter ${type}" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${ariaNow}"><div class="meter-label"><span>${label}</span><strong>${value}/${max}</strong></div><span class="meter-track"><span style="width:${ratio}%"></span></span></div>`;
  }

  // Only a confirmed game-state change earns a reveal. Presentation reads the same numbers as combat.
  function rewardPresentation(prev, next, meta) {
    const { action, characterId, shopId, upgradeId, tagId, targetId } = meta;
    if (action === "story-supply" && next.practice?.supply) {
      const item = core.storySupplyOffers(next).find(v=>v.id===next.practice.supply.id);
      if (item) return {art:supplyArt(item),title:item.name,caption:"補給已裝上",detail:item.detail,upgrade:true};
    }
    const cardGift = (cardId, upgrade, caption) => {
      const card = core.effectiveCard({cardId,upgraded:upgrade});
      const signature = action === "upgrade-signature" || (action === "camp" && meta.campAction === "upgrade-signature");
      const artwork = signature ? signatureArt(cardId) : skillArt(cardId);
      const frame = signature ? global.MainGodSignature.card(card,image(artwork,"","foil-art",false),cardRarityLabel(card)) : "";
      return {art:artwork, frame, title:card.name, caption, detail:upgrade ? cardUpgradePreview(core.cardsById[cardId],card) : card.text, upgrade};
    };
    const equipmentGift = (id, upgrade, caption) => {
      const item = core.equipmentById[id];
      const before = equipmentEffectLabel(item,{});
      return {art:equipmentArt(id), title:item.name, caption, detail:upgrade ? before+" → "+equipmentEffectLabel(item,{upgraded:true}) : before, upgrade};
    };
    if (action === "buy-shop" && next.purchased[shopId] > (prev.purchased[shopId] || 0)) {
      const offer = core.shopById[shopId];
      if (offer.kind === "equipment") return equipmentGift(offer.itemId,false,"裝備入庫");
      const upgraded = !core.isRepeatableCard(offer.itemId) && !!core.findOwnedCardEntry(prev,offer.itemId);
      return cardGift(offer.itemId,upgraded,upgraded ? "卡牌強化" : "加入永久牌組");
    }
    if (action === "buy-permanent" && !prev.permanentUpgrades.team.includes(upgradeId) && next.permanentUpgrades.team.includes(upgradeId)) {
      const upgrade = data.permanentUpgrades.find(x=>x.id===upgradeId);
      return { art:permanentArt(upgradeId), title:upgrade.name, caption:"全隊刻印", detail:upgrade.text, upgrade:true };
    }
    if (action === "buy-custom-stat") {
      const stat = data.customStats.find(stat=>stat.id===meta.statId);
      const tier = core.customStatTier(next,meta.statId);
      if (tier > core.customStatTier(prev,meta.statId)) {
        return {art:statArt(stat.id),title:`${stat.name} · 第 ${tier} 階`,caption:"被動覺醒",detail:stat.text,upgrade:true};
      }
    }
    if (action === "assign-equipment") {
      const {instanceId,destination} = meta;
      const item = next.equipmentInventory.find(e=>e.instanceId===instanceId);
      const character = next.party.find(m=>m.id===destination);
      const slot = next.playerGrowth.supportEquipmentIds.indexOf(instanceId);
      if (!item || (destination && !character && slot===-1)) return;
      const caption = character ? `${character.name} · 已裝備` : slot>=0 ? `支援槽 ${slot+1} · 裝備` : "卸下裝備";
      return {...equipmentGift(item.equipmentId,false,caption),detail:equipmentEffectLabel(core.equipmentById[item.equipmentId],item)};
    }
    if (action === "buy-custom-tag" && next.playerGrowth.purchasedTags.length > prev.playerGrowth.purchasedTags.length) {
      const mutation = next.playerGrowth.mutations.find(id=>!prev.playerGrowth.mutations.includes(id));
      const item = core.customMutationsById[mutation] || core.customTagsById[tagId];
      return {art:item.art || customGrowthArt(),title:item.name,caption:mutation ? "變異覺醒" : "血統植入",detail:item.text,upgrade:true};
    }
    if (characterId && ["upgrade-character","upgrade-bloodline","upgrade-signature","recover-character"].includes(action)) {
      const old = prev.party.find(m=>m.id===characterId);
      const member = next.party.find(m=>m.id===characterId);
      if (!old || !member) return;
      if (action==="upgrade-signature" && next.permanentUpgrades.signatures.length > prev.permanentUpgrades.signatures.length)
        return cardGift(member.signatureCardId,true,member.name+" · 專屬強化");
      if (action==="upgrade-bloodline" && next.permanentUpgrades.bloodlines.length > prev.permanentUpgrades.bloodlines.length) {
        const blood = core.bloodlinesByCharacterId[member.id];
        return {art:characterArt(member.id), title:blood.name, caption:member.name+" · 血統解放", detail:blood.text,upgrade:true};
      }
      if (member.maxHp > old.maxHp) return {art:characterArt(member.id),title:member.name,caption:`生命強化　Lv.${next.permanentUpgrades.characters[member.id]}`,detail:`最大生命　${old.maxHp} → ${member.maxHp}`,upgrade:true};
      if (old.recoveryStatus && !member.recoveryStatus) return {art:characterArt(member.id),title:member.name,caption:"重返隊伍",detail:`生命 ${member.hp} · 壓力 ${member.stress}`};
    }
    if (action === "camp" && next.screen === "map") {
      if (meta.campAction === "upgrade-deck") return cardGift(next.deck.find(e=>e.instanceId===targetId).cardId,true,"休整強化");
      if (meta.campAction === "upgrade-signature") return cardGift(core.charactersById[targetId].signatureCardId,true,"專屬強化");
      if (meta.campAction === "upgrade-equipment") return equipmentGift(next.equipmentInventory.find(e=>e.instanceId===targetId).equipmentId,true,"裝備強化");
      const recovered = next.party.reduce((sum,m,i)=>sum+m.hp-prev.party[i].hp,0);
      const relief = next.party.reduce((sum,m,i)=>sum+prev.party[i].stress-m.stress,0);
      return {art:skillArt("field-medicine"),title:"主神急救",caption:"整頓完畢",detail:`全隊生命 +${recovered} · 壓力 −${relief}`};
    }
    if (action === "combat-reward" && next.screen === "map" && meta.rewardId !== "skip") {
      const upgraded = !core.isRepeatableCard(meta.rewardId) && !!core.findOwnedCardEntry(prev,meta.rewardId);
      return cardGift(meta.rewardId,upgraded,upgraded ? "卡牌強化" : "加入遠征牌組");
    }
    if (action === "boss-reward" && next.screen === "hub") {
      const offer = prev.rewardChoices.find(r=>r.id===meta.rewardId);
      if (!offer) return;
      if (offer.kind === "equipment") {
        if (prev.equipmentInventory.some(e=>e.equipmentId===offer.itemId)) {
          return {art:equipmentArt(offer.itemId),title:offer.name,caption:"回收裝備",detail:duplicateGearText()};
        }
        return equipmentGift(offer.itemId,false,"首領戰利品");
      }
      if (offer.kind === "card") {
        const upgraded = !core.isRepeatableCard(offer.itemId) && !!core.findOwnedCardEntry(prev,offer.itemId);
        return cardGift(offer.itemId,upgraded,upgraded ? "首領獎勵 · 強化" : "首領戰利品");
      }
      return {art:"./src/assets/generated/reward-upgrade-token.webp",title:offer.name,caption:"首領戰利品",detail:offer.text,upgrade:true};
    }
    if (action === "treasure" && next.screen === "map") {
      if (core.equipmentById[meta.rewardId]) return equipmentGift(meta.rewardId,false,"取得裝備");
      const secret = meta.rewardId === "qi-secret";
      if (next.rewardPoints > prev.rewardPoints) return {
        art:secret ? characterArt("qi-tengyi") : "./src/assets/generated/reward-salvage-cache.webp",
        caption:"封存物資",title:secret ? "隱藏夾層" : "回收裝備殘件",
        detail:`獎勵點 +${next.rewardPoints-prev.rewardPoints}${secret ? " · 支線劇情 +1" : ""}`
      };
    }
  }

  function actionSound(previous, next, meta) {
    if (!audio) return;
    if (["remove-curse","remove-deck-card"].includes(meta.action) && next.deck.length < previous.deck.length) {
      audio.play(meta.action==="remove-curse" ? "card.play.tactic" : "combat.hit.light",{gain:.5});
    }
    if (previous.screen !== "event" && next.screen === "event" && next.pending?.scenarioId === "alien") audio.play("story.bulkhead");
    if (["event","story-option","continue-event-result","continue-scenario-intro"].includes(meta.action)) audio.play("story.decision");
    if (meta.action === "event" && next.screen === "event-result" && !next.pending?.result?.arrivals?.length) audio.play("story.arrival",{gain:.58});
    if (meta.action === "play-card") handleCardAudio(previous, next, meta);
    if (meta.action === "resonate") audio.play(({pierce:"combat.hit.heavy",aegis:"card.play.guard",surge:"card.play.tactic"})[meta.id]);
    if (meta.action === "end-turn") {
      if (previous.hand.length) audio.play("card.sweep");
      const contacts = new Map();
      for (const hit of core.getActionEvents(next)) {
        if (!hit.characterId || !(hit.absorbed || hit.loss || hit.evade)) continue;
        const ms = meta.contacts?.get(hit.attackerUid) || meta.contact || 0;
        if (hit.loss || !contacts.has(ms)) contacts.set(ms, hit.loss ? "combat.hit.heavy" : "combat.parry");
      }
      for (const [ms, cue] of contacts) cueAfter(next, ms, cue, contacts.size > 1 ? .62 : .84);
    }
    if (["select-target","toggle-active","hub-tab","map-node","begin-scenario","reroll-custom-tags"].includes(meta.action)) audio.play("ui.menu");
    if (meta.action === "recruit" && next.screen !== previous.screen) audio.play("story.arrival");
  }

  function cueAfter(next, delay, event, gain = 1) {
    if (!delay) return audio.play(event, {gain});
    global.setTimeout(() => {
      if (state === next) audio.play(event, {gain});
    }, delay);
  }

  function handleAudioTransition(previous, next, meta, played = false) {
    if (!audio || previous === next) return;
    if (!played) actionSound(previous, next, meta);
    if (shouldPlayDraw(previous, next, meta)) cueAfter(next, meta.action === "end-turn" ? 315 : 0, "card.draw");
    const finished = previous.screen === "combat" && next.screen !== "combat" &&
      !["story-lobby","practice-hub","route-exit","practice"].includes(meta.action);
    if (finished) {
      audio.play(next.screen === "defeat" ? "combat.defeat" : "combat.victory");
    } else if (shouldPlayReward(previous, next, meta)) cueAfter(next, 135, "card.reward", .85);
    if (meta.action === "buy-custom-stat" && !meta.gift && previous.rewardPoints > next.rewardPoints) audio.play("energy.charge");
    if (meta.gift && !["combat-reward","boss-reward","treasure"].includes(meta.action)) {
      if (meta.action === "buy-shop") audio.play("hub.buy");
      else if (["assign-equipment", "story-supply"].includes(meta.action)) audio.play("hub.equip");
      else audio.play(meta.gift.upgrade ? "hub.growth" : "card.reward");
    }
  }

  function handleCardAudio(previous, next, meta) {
    if (previous.screen !== "combat") return;
    const instance = previous.hand.find((entry) => entry.uid === meta.cardUid);
    const card = instance ? core.effectiveCard(instance) : null;
    if (!card || next.hand.some((entry) => entry.uid === meta.cardUid)) return;

    const type = ["attack","guard","support","tactic"].includes(card.type) ? card.type : "tactic";
    const [castCue, impactCue] = ({
      "tanjiro-kamado": ["skill.blade","skill.tide"],
      "naruto-uzumaki": ["skill.wind","skill.burst"],
      "frieren-mage": ["skill.spell","skill.pierce"],
      "chu-xuan": ["card.play.tactic"],
      "clone-chu-xuan": ["card.play.tactic"],
      "zero": ["skill.gun"]
    })[instance.ownerId] || [];
    audio.play(castCue || "card.play." + type);
    const result = summarizeEnemyDamage(previous, next, card);
    const strike = meta.strike || 0;
    const queen = previous.activeEnemies.some(e=>e.enemyId === "alien-queen");
    if (result.totalDamage > 0 || result.damagedEnemies > 0) {
      const hit = result.damagedEnemies > 1 || card.damageAll ? "combat.hit.aoe" :
        result.totalDamage >= 24 ? "combat.hit.heavy" : "combat.hit.light";
      cueAfter(next, strike, impactCue || hit, Math.min(1.07, .87 + result.totalDamage / 140));
      if (queen && !result.breaks && result.totalDamage >= 22) cueAfter(next, strike + 72, "queen.hurt");
    }
    if (result.breaks > 0) {
      cueAfter(next, strike + 90, queen && next.screen !== "combat" ? "queen.vanish" : "combat.enemy.break");
    }
    if (next.screen !== "combat") return;
    if (next.hand.length > previous.hand.length - 1) cueAfter(next, 110, "card.draw", .7);
    if (next.combatFlags.resonance === core.resonanceLimit && previous.combatFlags.resonance < core.resonanceLimit) {
      cueAfter(next, strike + 145, "energy.full");
    } else if (next.energy > previous.energy - core.getCardCost(previous, instance)) {
      cueAfter(next, strike + 80, "energy.charge");
    }
  }

  function summarizeEnemyDamage(previous, next, card) {
    const after = new Map((next.activeEnemies || []).map((enemy) => [enemy.uid, enemy]));
    return (previous.activeEnemies || []).reduce((summary, enemy) => {
      if (enemy.hp <= 0) return summary;
      const nextEnemy = after.get(enemy.uid);
      if (!nextEnemy) {
        if (card.type === "attack") {
          summary.damagedEnemies += 1;
          summary.totalDamage += Math.max(1, enemy.hp);
          summary.breaks += 1;
        }
        return summary;
      }
      const hpDelta = Math.max(0, enemy.hp - nextEnemy.hp);
      if (hpDelta > 0) {
        summary.damagedEnemies += 1;
        summary.totalDamage += hpDelta;
      }
      if ((nextEnemy.hp <= 0 && enemy.hp > 0) || (!enemy.phaseTwoTriggered && nextEnemy.phaseTwoTriggered)) summary.breaks += 1;
      return summary;
    }, { totalDamage: 0, damagedEnemies: 0, breaks: 0 });
  }

  function shouldPlayDraw(previous, next, meta) {
    if (next.screen !== "combat") return false;
    if (meta.action === "formation-trial" && spreadHand) return true;
    if (previous.screen !== "combat" && next.hand?.length) return true;
    if (meta.action === "end-turn" && next.hand?.length) return true;
    return meta.action !== "play-card" && previous.screen === "combat" && next.hand?.length > previous.hand?.length;
  }

  function shouldPlayReward(previous, next, meta) {
    if (["reward", "boss-reward", "treasure"].includes(next.screen) && previous.screen !== next.screen) return true;
    if (meta.action === "combat-reward" && meta.rewardId !== "skip" && stateChanged(previous, next)) return true;
    if (meta.action === "boss-reward" && stateChanged(previous, next)) return true;
    if (meta.action === "treasure" && stateChanged(previous, next)) return true;
    return false;
  }

  function stateChanged(previous, next) {
    return JSON.stringify(previous) !== JSON.stringify(next);
  }

  function switchSave(index, imported, fromCloud = false) {
    Object.assign(storeView,{page:"team", search:"", affordable:false, index:0, deckType:"all"});
    rosterView = "members";
    Object.assign(growthView,{page:"stats",stat:""});
    if (imported) {
      state = imported.state;
      savedRaw = imported.raw;
      saveWarning = "";
      readFailed = unsaved = false;
    } else {
      slot = index;
      if (!fromCloud) try { localStorage.setItem(slotKey, String(slot)); } catch {}
      state = loadState();
    }
    lobby?.reset();
    hubView = lobby ? "home" : "panel";
    rosterFocus = "";
    lastRenderedScreen = null;
    atTitle = false;
    previewUid = "";
    fx?.clear();
    render();
    if (!fromCloud) cloud?.changed();
  }

  // Build the candidate screen in memory before allowing a backup to replace a slot.
  function validateSave(candidate) {
    const previous = state;
    const previousView = hubView;
    try {
      state = candidate;
      hubView = lobby ? "home" : "panel";
      if (state.screen !== "onboarding" && state.screen !== "hub") renderHeader();
      renderScreen();
      return true;
    } catch { return false; }
    finally { state = previous; hubView = previousView; }
  }

  function openJournal(page) {
    journal?.open(page, {
      state, slot, saveKey, readSetting, icon, image, escapeHtml, scenarioArt, cardTypeLabel, skillArt,
      handCard: renderHandCard,
      inPractice: Boolean(practiceOrigin || state.practice),
      tryFilms: !practiceOrigin || state.screen === "hub" && !storyTrial && !signatureLobby ? launchSignatureTrial : null,
      userMotion, systemMotion: motionQuery?.matches, saveWarning,
      readFailed, unsaved, canSwitch:!unsaved, original:savedRaw, validate:validateSave,
      imported(index, saved) {
        if (index === slot) switchSave(index, saved);
        else cloud?.changed();
        openJournal("saves");
      },
      setMotion(value) {
        userMotion = value;
        setMotion();
        try { localStorage.setItem("main-god-motion",value); } catch {}
      },
      title() { if(practiceOrigin) return leavePractice(); atTitle = true; fx?.clear(); render(); },
      soundChanged: refreshSoundButton,
      selectSlot(index) {
        if (slot === index || unsaved || practiceOrigin || ![1,2,3].includes(index)) return;
        switchSave(index);
      }
    });
  }

  function refreshSoundButton() {
    const button = app.querySelector('[data-action="toggle-audio"]');
    if (!button) return;
    const muted = audio.getState().muted;
    button.title = muted ? "開啟聲音" : "靜音";
    button.setAttribute("aria-label",button.title);
    button.setAttribute("aria-pressed",String(muted));
    button.innerHTML = icon(muted ? "mute" : "volume");
  }

  function handleShortcut(event) {
    if (app.inert || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.repeat ||
        document.querySelector("dialog[open]") || event.defaultPrevented) return;
    if (app.querySelector(".era-black") || (!atTitle && prelude?.current(state))) return;
    const target = event.target;
    if (target.matches("input,select,textarea,[contenteditable]")) {
      if (event.key === "Enter" && target.id === "player-name-input") app.querySelector('[data-action="player-name"]')?.click();
      if (event.key === "Enter" && target.id === "team-name-input") app.querySelector('[data-action="rename-team"]')?.click();
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "escape") {
      event.preventDefault();
      if (fx?.cancelDrag()) return;
      if (closeRemoval(true)) return;
      if (!atTitle && lobby && state.screen === "hub" && hubView !== "home") return openLobby();
      openJournal("settings");
      return;
    }
    if (!atTitle && state.screen === "hub" && ["home","profile"].includes(hubView) && ["arrowleft","arrowright"].includes(key)) {
      event.preventDefault();
      return lobby.step(key === "arrowright" ? 1 : -1);
    }
    if (atTitle || state.screen !== "combat" || fx?.dragging()) return;
    let button;
    if (/^[1-9]$/.test(key)) button = app.querySelectorAll('[data-action="play-card"]')[Number(key)-1];
    if (["arrowleft","arrowright"].includes(key)) {
      const targets = Array.from(app.querySelectorAll('[data-action="select-target"]:enabled'));
      const current = targets.findIndex(t=>t.dataset.enemyId === state.selectedTargetId);
      button = targets[(current+(key === "arrowright" ? 1 : -1)+targets.length)%targets.length];
    }
    if (["q","w","e"].includes(key)) button = app.querySelectorAll('[data-action="resonate"]')["qwe".indexOf(key)];
    if (key === "r") button = app.querySelector('[data-action="end-turn"]');
    if (key === "d") openJournal("hand");
    if (button) { event.preventDefault(); button.click(); }
  }

  function previewCard(instance, target = state.selectedTargetId) {
    if (state.screen !== "combat" || !instance) return;
    previewAction(`${instance.uid}/${target}`,()=>core.playCard(state,instance.uid,target));
    if (fan && !fx?.dragging()) fan.focus(instance.uid);
    const strip=app.querySelector(".hand-reading");
    if(strip && strip.dataset.uid!==instance.uid){
      const card=core.effectiveCard(instance);
      strip.dataset.uid=instance.uid;
      strip.innerHTML=`<strong>${escapeHtml(card.name)}</strong><span>${escapeHtml(card.text)}</span>`;
      strip.hidden=false;
    }
  }

  function previewAction(key, predict) {
    if (previewUid === key || state.screen !== "combat" || app.inert) return;
    clearPreview();
    previewUid = key;
    const predicted = predict();
    cast?.preview(state,key);
    hud.preview(app,state,key,predicted);
    const events = core.getActionEvents(predicted);
    const incoming = key === "end";
    const bits = [];
    const damage = events.reduce((sum,hit)=>sum+(hit.enemyUid ? hit.loss : 0),0);
    const block = events.reduce((sum,hit)=>sum+(hit.enemyUid ? hit.absorbed : 0),0);
    if (damage) bits.push(`扣血 ${damage}`);
    if (block) bits.push(`削甲 ${block}`);
    const element = id=>Array.from(app.querySelectorAll("[data-unit]")).find(el=>el.dataset.unit===id);
    function mark(unit,label,tone) {
      if (!unit || !label) return;
      const badge = document.createElement("span");
      badge.className = `forecast-badge ${tone}`;
      badge.textContent = label;
      unit.append(badge);
      if(unit.classList.contains("combat-character")){
        badge.dataset.ally=unit.dataset.unit;
        cast?.positionForecast(badge);
      }
    }
    let losses = 0, fallen = 0;
    for (const member of core.getAliveActiveParty(state)) {
      const after = predicted.party.find(m => m.id === member.id);
      if (!after || (!incoming && predicted.screen !== "combat")) continue;
      const armor = after.block - member.block;
      const heal = after.hp - member.hp;
      const unit = element(member.id);
      const received = events.filter(hit=>hit.characterId===member.id);
      const evaded = received.some(hit=>hit.evade);
      const guarded = received.reduce((sum,hit)=>sum+hit.absorbed,0);
      const stress = after.stress-member.stress;
      if (incoming) {
        if (heal<0) losses-=heal;
        if (after.hp===0) fallen++;
      } else {
        if (armor>0) bits.push(`護甲 +${armor}`);
        if (heal>0) bits.push(`治療 ${heal}`);
        if (after.evade>member.evade) bits.push("閃避");
      }
      if (heal<0) {
        mark(unit,after.hp===0 ? "倒下" : `−${-heal}`,"risk");
        unit?.querySelector(".hp .meter-track")?.style.setProperty("--preview",`${Math.min(100,-heal*100/member.hp)}%`);
      } else if (heal>0) mark(unit,`+${heal}`,"recovery");
      else if (guarded) mark(unit,`擋 ${guarded}`,"ward");
      else if (evaded || after.evade>member.evade) mark(unit,"閃避","ward");
      else if (armor>0 && !incoming) mark(unit,`甲 +${armor}`,"ward");
      else if (stress!==0 && !incoming) mark(unit,`壓 ${stress>0?"+":""}${stress}`,stress>0?"risk":"recovery");
    }
    if (incoming) {
      bits.unshift(losses?`隊伍失去 ${losses} 生命`:"隊伍不會損血");
      if (fallen) bits.push(`${fallen} 人倒下`);
    }
    if (predicted.screen !== "combat") bits.push(predicted.screen === "defeat" ? "隊伍將倒下" : "戰鬥勝利");
    else {
      const draws = predicted.hand.length - state.hand.length + (key.startsWith("burst-")?0:1);
      if (!incoming && draws>0) bits.push(`抽牌 ${draws}`);
      bits.push(`${incoming?"下回合":"餘下"} ${predicted.energy} 能量`);
    }
    const hint = app.querySelector(".tactical-hint");
    hint.textContent = `${incoming?"結束回合":"預估"} · ${[...new Set(bits)].join("  /  ")}`;
    hint.classList.add("previewing");
    app.querySelectorAll(".enemy-unit").forEach(el=>{
      const uid = el.dataset.enemyId;
      const received = events.filter(e=>e.enemyUid===uid);
      const loss = received.reduce((sum,hit)=>sum+hit.loss,0);
      const enemy = state.activeEnemies.find(e=>e.uid===uid);
      const after = predicted.activeEnemies.find(e=>e.uid===uid);
      const lethal = enemy.hp>0 && (after ? after.hp===0 : loss>=enemy.hp);
      el.classList.toggle("lethal",lethal);
      el.querySelector(".meter-track").style.setProperty("--preview",`${enemy.hp?Math.min(enemy.hp,loss)*100/enemy.hp:0}%`);
      if (lethal) return;
      if (loss>0) mark(el,`−${loss}`,"risk");
      else if (received.some(e=>e.absorbed)) mark(el,"格擋","ward");
      else if (after && !incoming) {
        const status = [["stun","封鎖"],["burn","燃燒"],["poison","中毒"],["weak","虛弱"]].find(([name])=>after[name]>enemy[name]);
        if (status) mark(el,status[1],"hex");
      }
    });
  }

  function clearPreview() {
    fan?.focus("");
    if (!previewUid) return;
    previewUid = "";
    cast?.preview(state,"");
    hud.preview(app,state);
    const strip=app.querySelector(".hand-reading");
    if(strip){strip.hidden=true;delete strip.dataset.uid;}
    const hint = app.querySelector(".tactical-hint");
    if (hint) {
      hint.innerHTML = handHint(state.activeEnemies.find(e=>e.uid===state.selectedTargetId));
      hint.classList.remove("previewing");
    }
    app.querySelectorAll(".forecast-badge").forEach(el=>el.remove());
    app.querySelectorAll(".combat-stage [data-unit]").forEach(el=>{
      el.classList.remove("lethal");
      el.querySelector(".hp .meter-track").style.removeProperty("--preview");
    });
  }

  function bindHandPages() {
    const rail = app.querySelector?.(".hand-card-grid");
    if (!rail) return;
    const layout = fan?.bind(rail);
    const pages = app.querySelector(".hand-pages");
    const [back,forward] = pages.querySelectorAll("button");
    const update = ()=>{
      // Deal and hover transforms can enlarge scrollWidth for one frame.
      const last=rail.lastElementChild;
      const end = layout ? layout() : last ? last.offsetLeft - rail.firstElementChild.offsetLeft +
        last.offsetWidth + parseFloat(getComputedStyle(rail).paddingInline)*2 - rail.clientWidth : 0;
      pages.hidden = end < 2;
      back.disabled = rail.scrollLeft <= 1;
      forward.disabled = rail.scrollLeft >= end-1;
    };
    for (const button of [back,forward]) {
      button.onclick = ()=>{
        const distance = rail.clientWidth - (rail.firstElementChild?.offsetWidth || 0)*.65;
        rail.scrollBy({left:Number(button.dataset.slide)*distance,
          behavior:document.documentElement.dataset.motion==="reduced" ? "instant" : "smooth"});
      };
    }
    // Keep the direction of a swipe until release. Native momentum swallowing
    // the next tap is especially noticeable at the first and last card.
    let touch=null,swiped=false;
    rail.addEventListener("pointerdown",event=>{
      if(!event.isPrimary)return;
      swiped=false;
      if(event.pointerType!=="touch")return;
      rail.classList.add("touch-hand");
      rail.scrollTo({left:rail.scrollLeft,behavior:"instant"});
      touch={id:event.pointerId,x:event.clientX,y:event.clientY,left:rail.scrollLeft,at:event.timeStamp};
      // Disabled cards have no cast handler. They can still be inspected.
      const locked=event.target.closest(".fan-slot:disabled");
      if(locked){
        const start=touch;
        touch.inspect=global.setTimeout(()=>{
          if(touch===start && locked.isConnected)fan.focus(locked.dataset.cardUid);
        },300);
      }
    },true);
    rail.addEventListener("pointermove",event=>{
      if(event.pointerId!==touch?.id)return;
      const dx=touch.x-event.clientX,dy=touch.y-event.clientY;
      if(!swiped){
        if(Math.hypot(dx,dy)<8)return;
        if(touch.inspect){clearTimeout(touch.inspect);fan.focus("");}
        if(Math.abs(dx)<=Math.abs(dy)){touch=null;return;}
        swiped=true;
        fx?.cancelDrag();
        clearPreview();
        rail.setPointerCapture(event.pointerId);
      }
      rail.scrollLeft=touch.left+dx;
    },true);
    function settle(event) {
      if(event.pointerId!==touch?.id)return;
      const start=touch;
      touch=null;
      if(start.inspect){clearTimeout(start.inspect);fan.focus("");}
      if(!swiped || event.type==="pointercancel")return;
      const stride=rail.children[1]?.offsetLeft-rail.firstElementChild.offsetLeft;
      if(!(stride>0))return;
      const dx=start.x-event.clientX;
      const velocity=dx/Math.max(90,event.timeStamp-start.at);
      const projected=rail.scrollLeft+Math.max(-stride,Math.min(stride,velocity*86));
      const end=Math.max(0,rail.scrollWidth-rail.clientWidth);
      const left=projected>=end-stride*.33 ? end : Math.round(projected/stride)*stride;
      rail.scrollTo({left,behavior:document.documentElement.dataset.motion==="reduced"?"instant":"smooth"});
    }
    rail.addEventListener("pointerup",settle,true);
    rail.addEventListener("pointercancel",settle,true);
    rail.addEventListener("click",event=>{
      if(swiped && event.detail){event.preventDefault();event.stopImmediatePropagation();}
    },true);
    rail.addEventListener("scroll",update,{passive:true});
    if (global.ResizeObserver) {
      handObserver = new ResizeObserver(update);
      handObserver.observe(rail);
    }
    update();
  }

  function bindActions() {
    handObserver?.disconnect();
    lobby?.bind(app);
    const replay = clip => {
      audio?.unlock();
      movies?.replay(clip);
    };
    global.MainGodSignature?.bind(app,{escapeHtml,icon,replay});
    app.querySelectorAll("[data-ability]").forEach(button=>{
      button.onclick = () => replay(button.dataset.ability);
    });
    if (state.screen === "map" && !atTitle) global.MainGodRoute?.bind(app,state);
    if (state.screen === "combat" && !atTitle) bindHandPages();
    if (state.screen === "hub" && state.hubTab === "shop") bindShop();
    if (state.screen === "hub" && state.hubTab === "growth") bindGrowth();
    if (state.screen === "hub" && state.hubTab === "roster") bindRoster();
    app.querySelector?.("[data-open-bonds]")?.addEventListener("click",()=>{
      rosterView = "bonds";
      dispatch(core.setHubTab(state,"roster"),{action:"hub-tab",tabId:"roster"});
    });
    if (state.screen === "camp" || state.screen === "hub") {
      app.querySelectorAll(".shop-cover-section,.roster-source-section,.equipment-group").forEach(group=>{
        group.querySelector("summary")?.addEventListener("click",()=>requestAnimationFrame(()=>{
          if (group.open && group.isConnected) fx?.deal(group);
        }));
      });
      bindArmory();
    }
    app.querySelectorAll("[data-action]").forEach((element) => {
      const action = element.dataset.action;
      if (action === "toggle-audio") {
        element.addEventListener("click", () => {
          audio?.setMuted(!audio.getState().muted);
          refreshSoundButton();
        });
        return;
      }
      if (action === "play-card" && !element.disabled) {
        const uid = element.dataset.cardUid;
        const item = state.hand.find(e=>e.uid === uid);
        const preview = () => { if (!fx?.dragging()) previewCard(item); };
        // Replacing the hand under a stationary pointer must not forecast the next card.
        element.addEventListener("pointermove", e => { if (e.pointerType !== "touch") preview(); });
        element.addEventListener("pointerleave", () => { if (!fx?.dragging()) clearPreview(); });
        element.addEventListener("focus", preview);
        element.addEventListener("blur", clearPreview);
        fx?.bindDrag(element, target => {
          audio?.unlock();
          dispatch(core.playCard(state, uid, target || state.selectedTargetId),
            { action, cardUid: uid, targetEnemyUid: target || state.selectedTargetId });
        }, target => previewCard(item, target), clearPreview);
      }

      if ((action === "resonate" || action === "end-turn") && !element.disabled) {
        const preview = () => {
          if (fx?.dragging()) return;
          if (action === "end-turn") previewAction("end",()=>core.endPlayerTurn(state));
          else previewAction("burst-"+element.dataset.id,()=>core.useResonance(state,element.dataset.id));
        };
        element.addEventListener("pointermove",e=>{ if (e.pointerType!=="touch") preview(); });
        element.addEventListener("focus",preview);
        element.addEventListener("pointerleave",clearPreview);
        element.addEventListener("blur",clearPreview);
      }

      if (action === "equip") {
        element.addEventListener("change", () => {
          audio?.unlock?.();
          dispatch(core.equipItem(state, element.dataset.characterId, element.value), { action });
        });
        return;
      }
      if (action === "assign-equipment") {
        element.addEventListener("change", () => {
          audio?.unlock?.();
          assignGear(element.dataset.equipmentInstanceId,element.value);
        });
        return;
      }
      if (action === "set-custom-mutation") {
        const applyCustomMutation = () => {
          audio?.unlock?.();
          const mutationId = element.tagName === "SELECT" ? element.value : element.dataset.mutationId || "";
          dispatch(core.setCustomActiveMutation(state, mutationId), { action, mutationId });
        };
        element.addEventListener(element.tagName === "SELECT" ? "change" : "click", applyCustomMutation);
        return;
      }
      if (action === "set-custom-tag-slot") {
        const applyCustomTagSlot = () => {
          audio?.unlock?.();
          const tagId = element.tagName === "SELECT" ? element.value : element.dataset.tagId || "";
          dispatch(core.setCustomActiveTag(state, element.dataset.slotIndex, tagId), { action, slotIndex: element.dataset.slotIndex, tagId });
        };
        element.addEventListener(element.tagName === "SELECT" ? "change" : "click", applyCustomTagSlot);
        return;
      }
      if (action === "set-custom-support-equipment") {
        const applyCustomSupportEquipment = () => {
          audio?.unlock?.();
          const equipmentInstanceId = element.tagName === "SELECT" ? element.value : element.dataset.equipmentInstanceId || "";
          dispatch(core.setCustomSupportEquipment(state, element.dataset.slotIndex, equipmentInstanceId), { action, slotIndex: element.dataset.slotIndex, equipmentInstanceId });
        };
        element.addEventListener(element.tagName === "SELECT" ? "change" : "click", applyCustomSupportEquipment);
        return;
      }
      if (action === "hub-tab") {
        const activateTab = (tabId) => {
          audio?.unlock?.();
          dispatch(core.setHubTab(state, tabId), { action, tabId });
          if (typeof app.querySelectorAll !== "function") return;
          const activeTab = Array.from(app.querySelectorAll('[data-action="hub-tab"]')).find((tab) => tab.dataset.tabId === tabId);
          activeTab?.focus?.();
        };
        element.addEventListener("click", () => activateTab(element.dataset.tabId));
        element.addEventListener("keydown", (event) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          const tabs = Array.from(app.querySelectorAll('[data-action="hub-tab"]'));
          const currentIndex = tabs.indexOf(element);
          if (currentIndex < 0 || !tabs.length) return;
          event.preventDefault();
          const nextIndex = event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
          activateTab(tabs[nextIndex].dataset.tabId);
        });
        return;
      }
      element.addEventListener("click", event => {
        if (action === "lobby-home") return openLobby();
        if (action === "lobby-panel") {
          if (element.dataset.captainOpen === "true") growthView.page = "captain";
          return openPanel(element.dataset.destination);
        }
        if (action === "route-trial") return launchRouteTrial();
        if (action === "route-exit" && routeOrigin) {
          fx?.clear();
          return dispatch(routeOrigin,{action});
        }
        if (action === "practice-cancel" && state.practice && state.pending?.kind==="practice-recruit") {
          return dispatch(core.practiceHub(state,state.hubTab),{action});
        }
        if (action === "practice-draw" && state.practice) {
          audio?.play("card.reward");
          return dispatch(core.offerPracticeRecruits(state),{action});
        }
        if (action === "practice-accept" && state.practice) {
          const characterId = element.dataset.characterId;
          const next = core.acceptPracticeRecruit(state,characterId);
          if (next === state) return;
          rosterFocus = characterId;
          rosterView = "members";
          return dispatch(next,{action,characterId});
        }
        if (action === "journal") return openJournal(element.dataset.page);
        if (action === "view-pile") return openJournal(element.dataset.pile);
        if (action === "hand-style") {
          clearPreview();
          spreadHand=!spreadHand;
          render();
          if (!event.detail) app.querySelector(".fan-switch")?.focus({preventScroll:true});
          return;
        }
        if (action === "show-cast") return global.CastGallery?.open(art,element.dataset.characterId);
        if (action === "observe-queen") return actors?.open();
        if (action === "arrival") return showArrivals(element.dataset.characterId,true);
        if (action === "practice") { audio?.unlock?.(); return enterPractice(); }
        if (action === "practice-exit" || action === "title" && practiceOrigin) return leavePractice();
        if (action === "inspect-team") {
          const active=element.getAttribute("aria-expanded")!=="true";
          element.setAttribute("aria-expanded",String(active));
          element.textContent=active ? "收起試算" : "隊員試算";
          app.querySelectorAll(".change-forecast").forEach(line=>{ line.hidden=!active; });
          audio?.play("story.decision",{gain:.65});
          return;
        }
        if (action === "story-trial") return launchStoryTrial();
        if (action === "story-supply") {
          const id = element.dataset.id;
          const next = core.chooseStorySupply(state,id);
          if (next===state) return;
          dispatch(next,{action});
          app.querySelector(`[data-action="story-supply"][data-id="${id}"]`)?.focus({preventScroll:true});
          return;
        }
        if (action === "story-retry" && storyTrial?.checkpoint) return dispatch(storyTrial.checkpoint,{action});
        if (action === "story-lobby" && storyTrial) {
          const { lobby } = storyTrial;
          storyTrial = null;
          fx?.clear();
          return dispatch(lobby,{action});
        }
        if (action === "practice-hub" && signatureLobby) {
          const lobby = signatureLobby;
          signatureLobby = null;
          fx?.clear();
          return dispatch(lobby,{action});
        }
        if (action === "practice-hub") return dispatch(core.practiceHub(state),{action});
        if (action === "formation-trial") return launchFormation(element.dataset.id);
        if (action === "practice-battle" && state.practice?.formation) return launchFormation(element.dataset.id);
        if (action === "practice-battle" && state.practice?.signatures) return launchSignatureTrial();
        if (action === "practice-battle") {
          audio?.unlock?.();
          return dispatch(core.startPractice(state,element.dataset.id),{action});
        }
        if (action === "title" || action === "resume") {
          atTitle = action === "title";
          fx?.clear();
          return render();
        }
        audio?.unlock?.();
        if (action === "contract") {
          const open = app.querySelector(".change-contract")?.open;
          dispatch(core.chooseContract(state,element.dataset.id || null), {action});
          if (open) app.querySelector(".change-contract").open = true;
          app.querySelector(`[data-action="contract"][data-id="${element.dataset.id}"]`)?.focus({preventScroll:true});
        }
        if (action === "resonate") {
          dispatch(core.useResonance(state, element.dataset.id), {action, id:element.dataset.id});
        }
        if (action === "main-god-invite" && element.dataset.answer === "no") return introTitle.decline();
        if (action === "main-god-invite") dispatch(core.answerMainGodInvite(state, element.dataset.answer), { action, answer: element.dataset.answer });
        if (action === "restart-onboarding") dispatch(core.restartOnboarding(state), { action });
        if (action === "player-name") dispatch(core.setPlayerName(state, app.querySelector("#player-name-input")?.value || ""), { action });
        if (action === "player-gender") dispatch(core.setPlayerGender(state, element.dataset.gender), { action, gender: element.dataset.gender });
        if (action === "player-profession") dispatch(core.setPlayerProfession(state, element.dataset.professionId), { action, professionId: element.dataset.professionId });
        if (action === "player-personality") dispatch(core.setPlayerPersonality(state, element.dataset.personalityId), { action, personalityId: element.dataset.personalityId });
        if (action === "onboarding-back") dispatch(core.goToOnboardingStage(state, element.dataset.stage), { action, stage: element.dataset.stage });
        if (action === "confirm-player") dispatch(core.confirmPlayerCreation(state), { action });
        if (action === "rename-team") dispatch(core.renameTeam(state, app.querySelector("#team-name-input")?.value || ""), { action });
        if (action === "story-option") dispatch(core.chooseStoryOption(state, element.dataset.optionId), { action, optionId: element.dataset.optionId });
        if (action === "recruit") dispatch(core.chooseRecruit(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "begin-scenario") dispatch(core.beginScenario(state, element.dataset.scenarioId), { action, scenarioId: element.dataset.scenarioId });
        if (action === "continue-scenario-intro") dispatch(core.continueScenarioIntro(state), { action });
        if (action === "map-node") dispatch(core.chooseMapNode(state, element.dataset.nodeId), { action, nodeId: element.dataset.nodeId });
        if (action === "select-target") dispatch(core.selectTarget(state, element.dataset.enemyId), { action, enemyId: element.dataset.enemyId });
        if (action === "play-card") dispatch(core.playCard(state, element.dataset.cardUid, state.selectedTargetId), { action, cardUid: element.dataset.cardUid, targetEnemyUid: state.selectedTargetId });
        if (action === "end-turn") dispatch(core.endPlayerTurn(state), { action });
        if (action === "combat-reward") dispatch(core.claimCombatReward(state, element.dataset.rewardId), { action, rewardId: element.dataset.rewardId });
        if (action === "boss-reward") dispatch(core.claimBossReward(state, element.dataset.rewardId), { action, rewardId: element.dataset.rewardId });
        if (action === "treasure") dispatch(core.claimTreasure(state, element.dataset.rewardId), { action, rewardId: element.dataset.rewardId });
        if (action === "event") dispatch(core.resolveEvent(state, element.dataset.optionId), { action, optionId: element.dataset.optionId });
        if (action === "continue-event-result") dispatch(core.continueEventResult(state), { action });
        if (action === "camp") dispatch(core.campAction(state, element.dataset.campAction, element.dataset.targetId), { action, campAction: element.dataset.campAction, targetId: element.dataset.targetId });
        if (action === "return-after-defeat") dispatch(core.returnAfterDefeat(state), { action });
        if (action === "toggle-active") dispatch(core.toggleActive(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "recover-character") dispatch(core.recoverCharacter(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "buy-shop") dispatch(core.buyShopItem(state, element.dataset.shopId), { action, shopId: element.dataset.shopId });
        if (action === "buy-permanent") dispatch(core.buyPermanentUpgrade(state, element.dataset.upgradeId), { action, upgradeId: element.dataset.upgradeId });
        if (action === "upgrade-character") dispatch(core.upgradeCharacter(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "upgrade-signature") dispatch(core.upgradeSignature(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "upgrade-bloodline") dispatch(core.upgradeBloodline(state, element.dataset.characterId), { action, characterId: element.dataset.characterId });
        if (action === "buy-custom-stat") dispatch(core.buyCustomStat(state, element.dataset.statId, element.dataset.amount), { action, statId: element.dataset.statId, amount: element.dataset.amount });
        if (action === "buy-custom-tag") dispatch(core.buyCustomTag(state, element.dataset.tagId), { action, tagId: element.dataset.tagId });
        if (action === "reroll-custom-tags") dispatch(core.rerollCustomTagOffers(state), { action });
        if (action === "remove-curse") dispatch(core.removeCurse(state, element.dataset.deckId), { action, deckId: element.dataset.deckId });
        if (action === "remove-deck-card") dispatch(core.removeDeckCard(state, element.dataset.deckId), { action, deckId: element.dataset.deckId });
      });
    });
  }

  function bindTooltips() {
    if (typeof app.querySelector !== "function" || typeof app.querySelectorAll !== "function") return;
    const tooltip = app.querySelector(".game-tooltip");
    if (!tooltip) return;
    app.querySelectorAll("[data-tooltip]").forEach((element) => {
      const show = (event) => {
        tooltip.textContent = element.dataset.tooltip || "";
        tooltip.hidden = !tooltip.textContent;
        positionTooltip(event, tooltip, element);
      };
      const hide = () => {
        tooltip.hidden = true;
        tooltip.textContent = "";
      };
      const tagName = String(element.tagName || "").toLowerCase();
      const naturallyFocusable = ["button", "input", "select", "textarea", "summary"].includes(tagName)
        || (tagName === "a" && element.hasAttribute?.("href"));
      const insideInteractiveControl = element.parentElement?.closest?.("button, a[href], input, select, textarea, summary, label");
      if (!naturallyFocusable && !insideInteractiveControl && !element.hasAttribute?.("tabindex")) element.setAttribute?.("tabindex", "0");
      element.addEventListener("mouseenter", show);
      element.addEventListener("mouseover", show);
      element.addEventListener("pointerenter", show);
      element.addEventListener("focus", show);
      element.addEventListener("mousemove", (event) => positionTooltip(event, tooltip, element));
      element.addEventListener("pointermove", (event) => positionTooltip(event, tooltip, element));
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        show(event);
      });
      element.addEventListener("mouseleave", hide);
      element.addEventListener("pointerleave", hide);
      element.addEventListener("blur", hide);
    });
  }

  function positionTooltip(event, tooltip, anchor) {
    if (tooltip.hidden) return;
    const offset = 14;
    const viewportWidth = Number(global.innerWidth || 1280);
    const viewportHeight = Number(global.innerHeight || 720);
    const width = Number(tooltip.offsetWidth || 300);
    const height = Number(tooltip.offsetHeight || 120);
    const pointerX = Number(event?.clientX);
    const pointerY = Number(event?.clientY);
    const anchorRect = !Number.isFinite(pointerX) || !Number.isFinite(pointerY) ? anchor?.getBoundingClientRect?.() : null;
    const left = Number.isFinite(pointerX) ? pointerX + offset : Number(anchorRect?.left || 8);
    const top = Number.isFinite(pointerY) ? pointerY + offset : Number(anchorRect?.bottom || 8) + offset;
    tooltip.style.left = `${Math.max(8, Math.min(left, viewportWidth - width - 8))}px`;
    tooltip.style.top = `${Math.max(8, Math.min(top, viewportHeight - height - 8))}px`;
  }

  function image(src, alt, className, lazy = state.screen === "hub" && className !== "scenario-art") {
    src = global.MainGodArt?.resolve(src) || src;
    const framing = global.MainGodArt?.framing(src) || "";
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" class="${escapeHtml(className)}"${framing} draggable="false" ${lazy ? 'loading="lazy"' : ""} onerror="this.onerror=null;this.src='./src/assets/main-god-space.svg'" />`;
  }

  function combatMembers() {
    return state.party.filter((member) => member.id !== "player-avatar");
  }

  function formatEnergy(value) {
    const amount = Number(value || 0);
    return amount > 0 ? `+${amount}` : String(amount);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function memberFactionName(member) {
    if ((member.factionId || "main") === "main" || member.faction === "中洲隊") return state.teamName || "中洲隊";
    return member.faction || "中洲隊";
  }

  function renderOpeningHeroArt(opening, scenarioId) {
    const storyArt = scenarioId==="alien" && !state.practice?.story ? "./src/assets/lobby/steel-room.webp" : scenarioArt(scenarioId);
    if (storyArt) return image(storyArt, "", "scenario-intro-art scenario-wide-art");
    const firstPanel = opening.panels?.[0];
    return image(firstPanel?.enemyId ? enemyArt(firstPanel.enemyId) : "./src/assets/generated/ui-main-god-nexus.webp", "", "scenario-intro-art");
  }

  function illustration(key) {
    return global.MainGodArt?.path(key) || `./src/assets/generated/${key}.webp`;
  }

  function scenarioArt(id) {
    return illustration(`scenario-${id}`);
  }

  function characterArt(id) {
    if (id === "player-avatar") {
      const profile = state.playerProfile || state.party.find((member) => member.id === "player-avatar")?.playerProfile;
      const growthArt = state.playerGrowth?.art;
      if (growthArt) return growthArt;
      if (profile?.professionId && profile?.gender) return professionArt(profile.professionId, profile.gender);
    }
    return illustration(`character-${id}`);
  }

  function customGrowthArt() {
    if (state.playerGrowth?.art) return state.playerGrowth.art;
    return characterArt("player-avatar");
  }

  function professionArt(professionId, gender) {
    return `./src/assets/generated/character-player-${professionId}-${gender === "female" ? "female" : "male"}.webp`;
  }

  function rosterHeroArt(source) {
    return `./src/assets/generated/${source.heroFileName || `roster-hero-${source.id}.webp`}`;
  }

  function skillArt(id) {
    return illustration(`skill-${id}`);
  }

  function signatureArt(id) {
    return ["strategist-calculation","blood-awakening","mental-link","sniper-line","wind-arrow","shadow-step"].includes(id)
      ? `./src/assets/lobby/${id}.webp` : skillArt(id);
  }

  function sourceCoverArt(id) {
    return illustration(`source-cover-${id}`);
  }

  function equipmentArt(id) {
    return illustration(`equipment-${id}`);
  }

  function enemyArt(id) {
    return illustration(`enemy-${id}`);
  }

  function defeatArt(fileName) {
    return `./src/assets/generated/${fileName || "ui-main-god-nexus.webp"}`;
  }

  function cardTypeLabel(card) {
    if (card.category === "curse" || card.type === "curse") return "詛咒";
    return { attack: "攻擊", guard: "防護", support: "支援", tactic: "戰術" }[card.type] || card.type;
  }

  function renderCardArtFrame(card, imageClass = "skill-art") {
    return `<span class="card-frame rarity-${cardRarityTier(card)}">${image(skillArt(card.id), `${card.name}插畫`, imageClass)}<span class="rarity-mark">${cardRarityLabel(card)}</span></span>`;
  }

  function cardRarityTier(cardOrRarity) {
    const rarity = typeof cardOrRarity === "string" ? cardOrRarity : cardOrRarity.rarity;
    return { starter: "basic", common: "r", uncommon: "sr", rare: "ssr", signature: "ur", curse: "curse" }[rarity] || "basic";
  }

  function cardRarityLabel(cardOrRarity) {
    const rarity = typeof cardOrRarity === "string" ? cardOrRarity : cardOrRarity.rarity;
    return { starter: "基礎", common: "R", uncommon: "SR", rare: "SSR", signature: "UR", curse: "詛咒" }[rarity] || rarity;
  }

  function cardOwnershipState(cardId) {
    const card = core.cardsById[cardId];
    const entry = core.findOwnedCardEntry(state, cardId);
    const count = state.deck.filter((item) => item.cardId === cardId).length;
    const repeatable = core.isRepeatableCard(cardId);
    if (!entry) return { status: "new", label: "未持有", entry: null, repeatable, count };
    if (repeatable) return { status: "repeatable", label: `已持有 ${count} 張`, entry, repeatable, count };
    if (entry.upgraded || !card?.upgrade) return { status: "max", label: "已擁有最高級", entry, repeatable, count };
    return { status: "upgrade", label: "已持有 · 可強化+", entry, repeatable, count };
  }

  function rarityLabel(rarity) {
    return { common: "普通", uncommon: "精良", rare: "稀有", legendary: "傳說" }[rarity] || rarity;
  }

  function rewardKindLabel(kind) {
    return { card: "稀有卡牌", equipment: "強力裝備", upgrade: "永久強化" }[kind];
  }

  function nodeTypeLabel(type) {
    return { battle: "戰鬥", elite: "精英", event: "奇遇", treasure: "寶箱", miniboss: "小王", camp: "整頓", boss: "首領" }[type] || type;
  }

  function powerName(power) {
    return {
      "battle-instinct": "戰鬥本能：攻擊 +2",
      warded: "古物護佑：開場護甲 +4",
      "book-of-amun-ra": "復活真經殘頁：開場護甲 +6",
      "electric-fence": "高壓電網：每回合護甲 +2",
      "pressure-suit": "壓力密封服：每回合護甲 +2",
      "silvered-weapons": "鍍銀武裝：攻擊 +3",
      "black-flame-overclock": "黑炎超載：攻擊 +5",
      "main-god-calibration": "主神白光校準：每回合護甲 +4",
      "federal-fireline": "聯邦火力校準：攻擊 +4",
      "predator-hunt-mark": "獵人熱視標記：攻擊 +4",
      "lucid-anchor": "清醒錨點：每回合護甲 +3",
      "mithril-stand": "秘銀遠征誓約：開場護甲 +12",
      "thunder-spear-route": "雷槍與立體機動線：攻擊 +4",
      "nichirin-counteroffensive": "赫刀連攜：攻擊 +6",
      "kurama-chakra-link": "九尾查克拉連結：攻擊 +5",
      "mugetsu-final-window": "無月出刀窗口：攻擊 +6",
      "yorozuya-last-stand": "萬事屋逆境連攜：每回合護甲 +4",
      "joyo-final-blade-line": "攘夷終局斬線：攻擊 +5",
      "avengers-assemble-protocol": "復仇者集結：攻擊 +4",
      "justice-dawn-truce": "正義黎明停戰：攻擊 +4",
      "stylish-combo-rating": "Stylish連段評級：攻擊 +5",
      "premonition-loop": "死亡設計預判：每回合護甲 +3",
      "wulin-manual-focus": "武林盟誓：攻擊 +4",
      "jaeger-drift-sync": "獵人機甲同步：攻擊 +5",
      "war-rig-breakthrough": "狂怒公路衝刺：開場護甲 +12",
      "c-virus-antibody-window": "C病毒抗體窗口：攻擊 +5",
      "great-rune-overload": "大盧恩超載：攻擊 +7",
      "black-flash-chain-window": "黑閃連續校準：攻擊 +6",
      "prison-realm-break": "獄門疆破碎：攻擊 +6",
      "prison-realm-shard-route": "獄門疆殘片：開場護甲 +10",
      "boogie-woogie-feint": "不義遊戲佯攻：攻擊 +4",
      "mahoraga-adaptive-guard": "魔虛羅適應護牆：每回合護甲 +7",
      "event-duel-tempo": "短兵相認：攻擊 +3",
      "event-oath-guard": "共戰誓約：每回合護甲 +4",
      "event-marked-route": "伏線標記：開場護甲 +8",
      "event-shield-matrix": "核心盾矩陣：每回合護甲 +6",
      "event-core-overload": "核心超載：攻擊 +6",
      "event-crack-guard": "裂縫護佑：開場護甲 +6",
      "event-timer-buffer": state.run?.scenarioId === "alien" ? "提前設防 · 每回合護甲 +3" : "倒數延後 · 每回合護甲 +3",
      "event-ambush-line": "假退伏擊：攻擊 +2",
      "event-loop-instinct": "輪迴偏差：攻擊 +4"
    }[power.id] || power.id;
  }

  function intentText(intent) {
    if (intent.kind === "attack") return `單體傷害 ${intent.amount}`;
    if (intent.kind === "cleave") return `全隊傷害 ${intent.amount}`;
    if (intent.kind === "stress") return `全隊壓力 +${intent.amount}`;
    if (intent.kind === "regen") return `自我修復 ${intent.amount}${intent.block ? `，護甲 +${intent.block}` : ""}`;
    return `護甲 +${intent.amount}`;
  }

  function renderCharacterStatuses(member) {
    const statuses = [];
    if (member.evade > 0) statuses.push(`<span class="combat-status evade">閃避 ${member.evade}</span>`);
    return statuses.length ? `<div class="combat-status-row">${statuses.join("")}</div>` : "";
  }

  function renderEnemyStatuses(enemy) {
    const statuses = [];
    if (enemy.burn > 0) statuses.push(`<span class="combat-status burn">燃燒 ${enemy.burn}</span>`);
    if (enemy.poison > 0) statuses.push(`<span class="combat-status poison">中毒 ${enemy.poison}</span>`);
    if (enemy.stun > 0) statuses.push(`<span class="combat-status stun">封鎖 ${enemy.stun}</span>`);
    if (enemy.weak > 0) statuses.push(`<span class="combat-status weak">虛弱 ${enemy.weak}</span>`);
    if (enemy.regen > 0) statuses.push(`<span class="combat-status regen">再生 ${enemy.regen}</span>`);
    if (enemy.phaseTwo && !enemy.phaseTwoTriggered) statuses.push(`<span class="combat-status phase">二階段</span>`);
    if (enemy.phaseTwoTriggered) statuses.push(`<span class="combat-status phase">第二階段</span>`);
    return statuses.length ? `<div class="combat-status-row">${statuses.join("")}</div>` : "";
  }
})(globalThis);
