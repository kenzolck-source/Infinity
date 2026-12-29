(function (global) {
  "use strict";
  const core = global.MainGodCore;
  const data = global.MainGodData;
  const audio = global.MainGodAudio;
  const featured = ["chu-xuan","zhan-lan","zheng-zha","zero","zhang-heng","zhao-yingkong"];
  const portraits = new Set(featured);
  const order = [...featured, ...data.characters.map(m => m.id).filter(id => !featured.includes(id))];
  const gates = [
    ["deployment","劇本遠征","EXPEDITION","M5 29 19 3l8 3 4 19-7 3M19 3l3 15-9 10m-7 0 13-10m-1-6-4 6m13-4 5-4M7 14l-5-1"],
    ["roster","角色編隊","SQUAD","M17 3a6 6 0 1 1-1 0ZM5 29l3-8 8-4 8 4 3 8ZM25 6q7 4 1 10l5 4M7 6q-7 4-1 10l-5 4"],
    ["gear","裝備","GEAR","m6 26 16-16M3 23l6 6m1-13 6 6M13 16 25 4l5-1-1 6-12 12m0-13L8 4 3 6l9 10m6 6 6 6m-4 2 8-8"],
    ["summon","輪迴招募","SUMMON","M15 2q0 13 13 14-13 0-13 14 0-13-13-14 13 0 13-14ZM27 3v8m-4-4h8M5 24v6m-3-3h6"],
    ["growth","強化","AWAKEN","M4 13 16 3l12 10-12-5zM4 22l12-10 12 10-12-5zM4 30l12-9 12 9-12-4z"],
    ["shop","商店","EXCHANGE","M5 12h22l2 17H3ZM11 15V8a5 5 0 0 1 10 0v7m-9 6 4-4 4 4-4 4z"]
  ];
  const mark = () => `<svg aria-hidden="true" viewBox="0 0 84 50" class="rift-mark">
    <path fill="currentColor" d="M36 11Q22 0 11 11C-9 29 8 53 29 39L56 17C67 8 78 24 66 31Q60 34 51 27l-7 6q18 19 32 2C91 14 68-2 52 10L24 32C12 41 6 20 19 16q6-1 11 3Z"/>
    <path fill="var(--signal,#ed1d35)" d="m56 0-17 19 4 1-19 30 25-26-6-1z"/></svg>`;
  const stamp = (path) => `<svg aria-hidden="true" viewBox="0 0 33 33" class="rift-stamp" fill="none" stroke="currentColor" stroke-width="2.65" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
  const word = (name) => [...name].map(l=>`<i>${l}</i>`).join("");
  function menu() {
    return `<nav class="rift-menu" aria-label="主神空間功能">${gates.map(([id, name, label, path],index)=>`
      <button data-action="lobby-panel" data-destination="${id}" aria-label="${name}" style="--i:${index}">
        <span class="rift-bolt"></span>${stamp(path)}
        <span class="rift-type"><strong aria-hidden="true">${word(name)}</strong><small>${label}</small></span>
        <span class="rift-caret" aria-hidden="true"></span>
      </button>`).join("")}</nav>`;
  }

  function create({ art, escapeHtml:esc, readSetting, getSlot, getState, refresh, soundButton, toolButton }) {
    const {characterArt, image, icon} = art;
    let browsing = "", line = 0, detachFilm, scenePreview = "";
    const sceneKey = () => "main-god-lobby-scene-" + getSlot();
    const scene = () => scenePreview || (readSetting(sceneKey()) === "city" ? "city" : "platform");
    const pref = () => "main-god-lobby-lead-" + getSlot();
    const pinned = () => readSetting(pref());
    const background = () => "./src/assets/lobby/" + (scene()==="city" ? "threshold" : "platform") + ".webp";
    const selected = () => [browsing,pinned(),featured[0]].find(id=>order.includes(id));
    function nameOf(id) {
      return id === "player-avatar" ? getState().playerProfile?.name || core.charactersById[id].name : core.charactersById[id].name;
    }
    function changeLead(id, remember = false, focus = "") {
      if (!order.includes(id)) return;
      browsing = id;
      line = 0;
      if (remember) {
        try { localStorage.setItem(pref(), id); } catch { /* Still show the selected hero this session. */ }
      }
      audio?.play(remember ? "energy.charge" : "card.turn");
      refresh();
      if (focus) document.querySelector(focus)?.focus({preventScroll:true});
    }
    function portrait(id, css) {
      const standalone = portraits.has(id);
      const file = face(id);
      return `<div class="${css} ${standalone ? "ink-figure" : "ink-print"}" data-lead="${id}" aria-hidden="true">
        ${image(file,"","ink-portrait",false)}
        ${id==="chu-xuan"?'<i class="lens-flare"></i>':""}
      </div>`;
    }
    const face = id => portraits.has(id) ? "./src/assets/lobby/" + id + ".webp" : characterArt(id);
    function lines(id) {
      const actual = core.characterQuoteLines?.[id]?.filter(value=>!/[{}]/.test(value));
      return actual?.length ? actual : [core.charactersById[id].passiveText];
    }
    function identity(id, inHall = false) {
      const hero = core.charactersById[id];
      const name = nameOf(id);
      const isPinned = id === pinned();
      return `<section class="rift-signature" aria-label="展示角色">
        <div class="rift-ident"><span class="rift-index">NO. ${String(data.characters.findIndex(m=>m.id===id)+1).padStart(3,"0")}</span>
          <span class="rift-role">${esc(hero.role)}</span></div>
        <div class="rift-hero-line">
          <h2 class="rift-name" style="--name-length:${Math.max(3,[...name].length)}" aria-live="polite">${esc(name)}</h2>
          <button data-favorite aria-label="${isPinned?"取消固定":"固定展示"}${esc(name)}" aria-pressed="${isPinned}" title="${isPinned?"取消固定":"設為大廳角色"}">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 6C6-3-5 10 6 20l10 9 10-9C37 10 26-3 16 6Z"/></svg></button>
        </div>
        <div class="rift-voice-row">
          <button class="rift-quote" data-line aria-label="下一句對白"><span aria-live="polite">${esc(lines(id)[line] || "")}</span></button>
          ${inHall && (global.MainGodLobbyFilm?.has?.(id) ?? id === "chu-xuan") ? `<button class="rift-voice" data-voice="${id}" aria-label="播放${esc(name)}的語音" title="播放角色語音">
            <svg aria-hidden="true" viewBox="0 0 28 26" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">${[3,7,11,5,9,3].map((h,i)=>`<path d="M${4+i*4} ${13-h}v${h*2}"/>`).join("")}</svg>
          </button>` : ""}
        </div>
        <div class="rift-picker">
          <button data-step="-1" aria-label="上一位角色">${icon("next")}</button>
          <button data-pick>${icon("deck")}更換展示</button>
          <button data-step="1" aria-label="下一位角色">${icon("next")}</button>
        </div>
      </section>`;
    }
    function squad(state, team, lead) {
      const skipper = state.party.find(m=>m.id==="player-avatar");
      const captainName = skipper?.name || state.playerProfile?.name || (state.campaign?.tutorialComplete ? "輪迴者" : "");
      const profile = state.playerProfile || skipper?.playerProfile;
      const portrait = profile?.professionId && profile?.gender ? art.professionArt(profile.professionId,profile.gender)
        : "./src/assets/generated/character-player-avatar.webp";
      const colors = {"zheng-zha":"#ff354a","zhan-lan":"#47e8e5","zero":"#f1b856","chu-xuan":"#6ce0ff","zhang-heng":"#9ed65d","zhao-yingkong":"#d796ff"};
      const count = team.length;
      const path = global.MainGodCaptain?.describe?.(state);
      return `<section class="sortie" aria-label="隊長與出戰隊伍" data-party-size="${count}" data-density="${count>3?'full':'brief'}">
        ${captainName ? `<button type="button" class="sortie-captain" data-action="lobby-panel" data-destination="growth" data-captain-open="true" title="${esc(path?.ready ? path.legendName : "隊長強化")}" aria-label="隊長${esc(captainName)}，查看隊長強化">
          <span>${image(portrait,"","sortie-player",false)}</span>
          <b><small>${icon("boss")}隊長</small><strong>${esc(captainName)}</strong></b>
          ${icon("surge")}
        </button>` : ""}
        <button class="sortie-head" data-action="lobby-panel" data-destination="roster" aria-label="查看出戰隊伍，${count}人，最多六人">
          ${icon("battle")}<strong>出戰隊伍</strong><span><b>${count}</b> / 6</span>${icon("next")}
        </button>
        <div class="sortie-members">
          ${team.map((m,i)=>`<button type="button" data-squad-lead="${esc(m.id)}" aria-label="展示${esc(m.name)}" aria-pressed="${lead===m.id}" title="${esc(m.name)}　·　${esc(m.role || core.charactersById[m.id]?.role || "")}"
                style="--stripe:${colors[m.id] || ["#e0516a","#78d5f0","#ffb168","#b88cff","#a5d168","#ef70c4"][i]};--order:${i}">
              <span class="sortie-stripe"><i></i>${image(face(m.id),"","sortie-face"+(portraits.has(m.id)?" cutout":""),false)}
                <b>${esc(m.name)}</b><small>0${i+1}</small></span>
            </button>`).join("") || `<button class="sortie-empty" data-action="lobby-panel" data-destination="${state.party.some(m=>m.id!=="player-avatar")?"roster":"deployment"}">
              ${icon("battle")}<b>${state.party.some(m=>m.id!=="player-avatar")?"編入隊員":"出發前集結隊員"}</b>${icon("next")}</button>`}
        </div>
      </section>`;
    }
    function home() {
      const state = getState();
      const id = selected();
      const team = core.getActiveParty(state);
      return `<section class="rift-home" aria-label="主神空間大廳" data-scene="${scene()}">
        <div class="rift-world" aria-hidden="true"></div>
        ${portrait(id,"rift-lead")}
        <button class="rift-inspect" data-action="lobby-panel" data-destination="profile" aria-label="查看${esc(nameOf(id))}的角色檔案">
          <span>${icon("records")}角色檔案</span>
        </button>
        <div class="rift-flecks" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="--x:${(i*37+3)%100}%;--y:${(i*17+6)%97}%;--d:-${(i*3.7)%13}s"></i>`).join("")}</div>
        <header class="rift-top">
          <button class="rift-brand" data-action="${state.practice ? "practice-exit" : "title"}" title="${state.practice ? "離開演練" : "返回標題"}" aria-label="${state.practice ? "離開演練" : "返回標題"}">
            ${mark()}<span><b>${esc(state.teamName || "中洲隊")}</b><small>${state.practice ? "演練場　/　不存檔" : "主神空間　/　存檔 0"+getSlot()}</small></span>
          </button>
          <div class="rift-funds">
            <span title="獎勵點">${icon("elite")}<b data-count="rewardPoints">${state.rewardPoints.toLocaleString("en-US")}</b><small>獎勵點</small></span>
            <span title="支線劇情">${icon("deck")}<b data-count="sideStories">${state.sideStories}</b><small>支線劇情</small></span>
          </div>
          <nav class="top-tools" aria-label="聲音與設定">${soundButton()}${toolButton("settings","設定","settings",true)}</nav>
        </header>
        ${squad(state,team,id)}
        ${identity(id,true)}
        ${menu()}
        <footer class="rift-foot">
          <nav class="rift-dock" aria-label="大廳捷徑">
            <button class="nav-tool" data-scene-swap aria-label="切換大廳背景" title="切換大廳背景" aria-pressed="${scene() === "city"}">${icon("landscape")}場景</button>
            ${toolButton("deck","牌組")}${toolButton("films","技能影片")}${toolButton("atlas","劇本圖鑑")}${state.practice ? toolButton("guide","指南") : toolButton("records","戰紀")}
          </nav>
          <button class="rift-shortcut" data-action="${state.practice?"formation-trial":"practice"}">${icon("battle")}${state.practice ? "四人實戰" : "演練場"}${icon("next")}</button>
        </footer>
      </section>`;
    }
    function gallery() {
      const state = getState();
      const dialog = document.createElement("dialog");
      dialog.className = "rift-gallery";
      dialog.setAttribute("aria-labelledby", "lead-heading");
      dialog.innerHTML = `<header><div><small>PORTRAITS　/　${order.length}</small><h2 id="lead-heading">大廳角色</h2></div>
        <button data-dismiss aria-label="關閉">${icon("close")}</button></header>
        <div class="rift-find"><input type="search" placeholder="搜尋角色、職能或陣營" aria-label="搜尋展示角色">
          <label><input type="checkbox"> 只看隊員</label></div>
        <p>選擇後固定於大廳，不會改動出戰名單。</p><section class="rift-wall"></section>`;
      const list = dialog.querySelector(".rift-wall");
      const query = dialog.querySelector("input[type=search]");
      const team = dialog.querySelector("input[type=checkbox]");
      const ids = new Set(state.party.map(m=>m.id));
      function show() {
        const key = query.value.trim().toLowerCase();
        const matches = order.filter(id=>{
          const hero = core.charactersById[id];
          return (!team.checked || ids.has(id)) && [nameOf(id),hero.name,hero.role,hero.faction || "中洲隊",id].join(" ").toLowerCase().includes(key);
        });
        list.innerHTML = matches.map(id=>`<button data-choice="${id}" aria-pressed="${id===selected()}">
          ${image(face(id),"","lead-tile",true)}<span>${esc(nameOf(id))}</span>
          ${id===pinned() ? '<b aria-label="已固定">♥</b>' : ""}</button>`).join("") || '<p role="status">沒有相符的角色</p>';
        list.scrollTop = 0;
      }
      show();
      dialog.querySelector("[data-dismiss]").onclick = () => dialog.close();
      dialog.onclose = () => dialog.remove();
      list.onclick = event => {
        const choice = event.target.closest("[data-choice]");
        if (!choice) return;
        dialog.close();
        changeLead(choice.dataset.choice,true,"[data-pick]");
      };
      query.oninput = team.onchange = show;
      document.body.append(dialog);
      dialog.showModal();
      if (global.matchMedia("(pointer:fine)").matches) query.focus();
    }
    function step(delta) {
      changeLead(order[(order.indexOf(selected()) + delta + order.length) % order.length], false, '[data-step="'+delta+'"]');
    }
    function release() {
      detachFilm?.();
      detachFilm = null;
    }
    function syncFilm(app) {
      release();
      const home = app.querySelector?.(".rift-home");
      if (home) detachFilm = global.MainGodLobbyFilm?.attach(home);
    }
    function bind(app) {
      const home = app.querySelector?.(".rift-home,.lead-profile");
      if (!home) return;
      syncFilm(app);
      home.querySelector("[data-pick]").onclick = gallery;
      const swap = home.querySelector("[data-scene-swap]");
      if (swap) swap.onclick = event => {
        const value = home.dataset.scene === "platform" ? "city" : "platform";
        home.dataset.scene = value;
        event.currentTarget.setAttribute("aria-pressed",String(value === "city"));
        if (scenePreview) scenePreview = value;
        else {
          try { localStorage.setItem(sceneKey(),value); } catch { /* Optional preference. */ }
        }
        syncFilm(app);
        audio?.play("story.decision");
      };
      home.querySelector("[data-favorite]").onclick = () => {
        if (selected() === pinned()) {
          try { localStorage.removeItem(pref()); } catch { /* Optional preference. */ }
          changeLead(selected(),false,"[data-favorite]");
        } else changeLead(selected(),true,"[data-favorite]");
      };
      home.querySelectorAll("[data-squad-lead]").forEach(tile=>tile.onclick = () => {
        const id = tile.dataset.squadLead;
        if (id === selected()) return home.querySelector(".rift-inspect")?.click();
        changeLead(id,false,'[data-squad-lead="' + id + '"]');
      });
      home.querySelectorAll("[data-step]").forEach(button=>button.onclick = () => step(Number(button.dataset.step)));
      home.querySelector("[data-line]").onclick = event => {
        const quotes = lines(selected());
        line = (line+1) % quotes.length;
        event.currentTarget.querySelector("span").textContent = quotes[line];
        audio?.play("ui.menu");
        global.BattleCast?.celebrate();
      };
      let start;
      home.onpointerdown = e => {
        if (!e.isPrimary || e.pointerType !== "touch") return;
        start = !e.target.closest("button:not(.rift-inspect)") ? e : null;
      };
      home.onpointercancel = () => { start = null; };
      home.onpointerup = e => {
        if (e.pointerId !== start?.pointerId) return;
        const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 58 && Math.abs(dy) < 42) {
          e.preventDefault();
          step(dx < 0 ? 1 : -1);
        }
      };
    }
    function previewChu(active, id="chu-xuan") {
      scenePreview = active ? "platform" : "";
      browsing = active && portraits.has(id) ? id : "";
      line = 0;
    }
    function reset() { browsing = ""; line = 0; }
    function pin(id) { if (order.includes(id)) { try { localStorage.setItem(pref(), id); } catch {} browsing = id; line = 0; } }
    return { home, bind, reset, release, syncFilm, previewChu, selected, pinned, step, portrait, face, pin, mark, identity, background };
  }

  global.MainGodLobby = { create };
})(globalThis);
