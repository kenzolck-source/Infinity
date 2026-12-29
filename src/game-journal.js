(function (global) {
  const core = global.MainGodCore;
  const data = global.MainGodData;
  const audio = global.MainGodAudio;
  const dialog = document.querySelector("#journal");
  const movies = global.MainGodMovies;
  const topics = { guide: "遊戲指南", films: "技能影片", atlas: "劇本圖鑑", deck: "永久牌組", records: "遠征戰紀", saves: "切換存檔", settings: "遊戲設定" };
  const piles = { hand: "手牌", drawPile: "抽牌堆", discardPile: "棄牌堆", exhaustedPile: "耗盡區" };

  function open(page, ui) {
    const { icon, state, escapeHtml } = ui;
    const combat = state.screen === "combat";
    const nav = combat ? { ...topics, ...piles } : { ...topics };
    if (ui.inPractice) {
      delete nav.saves;
      delete nav.records;
    }
    if (!Object.hasOwn(nav, page)) return;
    const dataForPage = () => {
      switch (page) {
        case "settings": return settings(ui);
        case "films": return movies.gallery(Boolean(ui.tryFilms));
        case "saves": return slots(ui);
        case "records": return records(ui);
        case "atlas": return atlas(ui);
        case "guide": return guide(ui);
        default: return deck(ui,page);
      }
    };
    dialog.innerHTML = `<header><h2 id="journal-title">${nav[page]}</h2><button class="nav-tool" data-close aria-label="關閉">${icon("close")}</button></header>
      <nav aria-label="選單分頁">${Object.entries(nav).map(([key,label]) => `<button data-tab="${key}" aria-pressed="${key === page}">${label}</button>`).join("")}</nav>
      <div class="journal-content">${dataForPage()}</div>`;
    dialog.querySelectorAll("[data-tab]").forEach(button => button.onclick = () => open(button.dataset.tab,ui));
    dialog.querySelector("[data-close]").onclick = () => dialog.close();
    dialog.querySelectorAll("[data-slot]").forEach(button => button.onclick = () => {
      dialog.close();
      ui.selectSlot(Number(button.dataset.slot));
    });
    if (page === "films" || page === "settings") {
      dialog.querySelectorAll("[name=cinematic]").forEach(input => input.onchange = () => {
        movies.setMode(input.value);
      });
      dialog.querySelectorAll("[data-replay-skill]").forEach(button => button.onclick = () => {
        audio?.unlock();
        movies.replay(button.dataset.replaySkill);
      });
      const practice = dialog.querySelector("[data-try-films]");
      if (practice) practice.onclick = () => { dialog.close(); ui.tryFilms(); };
    }
    if (page === "settings") {
      const mute = dialog.querySelector("[data-mute]");
      mute.onclick = () => {
        audio.setMuted(!audio.getState().muted);
        mute.textContent = audio.getState().muted ? "開啟聲音" : "靜音";
        ui.soundChanged();
      };
      dialog.querySelectorAll("[data-bus]").forEach(input => {
        input.oninput = () => {
          audio.setVolume(input.value, input.dataset.bus);
          audio.unlock();
          input.nextElementSibling.textContent = Math.round(input.value * 100) + "%";
        };
        if (input.dataset.bus === "effects") input.onchange = () => audio.play("card.turn");
      });
      dialog.querySelectorAll("[name=motion]").forEach(input => input.onchange = e => {
        ui.userMotion = e.target.value;
        ui.setMotion(ui.userMotion);
      });
      dialog.querySelectorAll("[name=head-ratio]").forEach(input => input.onchange = () => {
        global.BattleCast.setRatio(input.value);
      });
      const title = dialog.querySelector("[data-title]");
      if (title) title.onclick = () => { dialog.close(); ui.title(); };
    }
    const search = dialog.querySelector("input[type=search]");
    if (search) {
      search.oninput = () => {
        const query = search.value.trim().toLowerCase();
        let count = 0;
        for (const item of dialog.querySelectorAll("[data-search]")) {
          item.hidden = !item.dataset.search.toLowerCase().includes(query);
          if (!item.hidden) count++;
        }
        dialog.querySelector(".match-count").textContent = count ? `${count} 個結果` : "沒有相符項目";
      };
    }
    if (!ui.inPractice && (page === "saves" || page === "settings")) global.MainGodSave?.mount(dialog,ui);
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"});
    dialog.querySelector("[data-close]").focus({preventScroll:true});
  }

  function settings(ui) {
    const mix = audio.getState();
    const ratio = global.BattleCast?.getRatio();
    return `${ui.inPractice ? "" : global.MainGodSave?.markup() || ""}<div class="settings-list">
      ${global.MainGodInstall?.entry() || ""}
      <section class="mix-board"><h3>聲音設定</h3><button data-mute>${mix.muted ? "開啟聲音" : "靜音"}</button>
        ${[["volume","總音量"],["music","配樂"],["effects","音效"],["voice","大廳語音"]].map(([key,name])=>`
          <label>${name}<input data-bus="${key}" type="range" min="0" max="1" step="0.01" value="${mix[key]}" aria-label="${name}"><output>${Math.round(mix[key]*100)}%</output></label>`).join("")}
        <small>當前配樂　♪　${mix.title || "歸來的光"}</small>
      </section>
      ${ratio ? `<section><h3 id="head-ratio-heading">戰鬥角色比例</h3>
        <div class="motion-options" role="radiogroup" aria-labelledby="head-ratio-heading">
          <label><input type="radio" name="head-ratio" value="2.5" ${ratio === "2.5" ? "checked" : ""}> 2.5 頭身</label>
          <label><input type="radio" name="head-ratio" value="3.5" ${ratio === "3.5" ? "checked" : ""}> 3.5 頭身</label>
        </div>
        <p>戰鬥、整備大廳和「角色動作」共用這個比例。立繪和技能影片保留原貌。</p>
      </section>` : ""}
      <section><h3>專屬技演出</h3>
        ${movies.renderChoice()}
        <p>零點、楚軒及複製體楚軒有專屬影片。開啟減少動效後，可到「技能影片」手動重播。</p>
      </section>
      <section><h3 id="motion-heading">遊戲動效</h3>
        <div class="motion-options" role="radiogroup" aria-labelledby="motion-heading">
          <label><input type="radio" name="motion" value="system" ${ui.userMotion === "system" ? "checked" : ""}> 跟隨裝置</label>
          <label><input type="radio" name="motion" value="full" ${ui.userMotion === "full" ? "checked" : ""}> 完整動效</label>
          <label><input type="radio" name="motion" value="reduced" data-reduce ${ui.userMotion === "reduced" ? "checked" : ""}> 減少動效</label>
        </div>
        <p>裝置目前使用${ui.systemMotion ? "減少" : "完整"}動效。減少動效會關閉光粒、震動及飛牌，保留戰鬥數字。</p>
      </section>
      ${ui.inPractice ? '<section><h3>主神空間 · 模擬投放</h3><p>離開後清空演練進度，正式存檔不受影響。</p><button data-title>離開演練</button></section>' :
        `<section><h3>存檔 0${ui.slot}</h3><p>${ui.saveWarning || "每次操作後自動儲存在本瀏覽器。"}</p>
        ${ui.state.screen !== "onboarding" ? '<button data-title>返回標題</button>' : ""}</section>`}
    </div>`;
  }

  function slots(ui) {
    return `<p>${ui.saveWarning || "三個存檔獨立保存。切換後可繼續上次進度，空白欄位會從邀請開始。"}</p>
      <div class="slot-list">${[1,2,3].map(index=>{
        const raw = ui.readSetting(ui.saveKey(index));
        const current = ui.slot === index;
        let saved;
        try { saved = current && !ui.readFailed ? ui.state : raw && (global.MainGodSave ? global.MainGodSave.read(raw) : core.normalizeState(JSON.parse(raw))); } catch {}
        const name = saved?.playerProfile?.name || saved?.onboarding?.draft?.name || (saved?.campaign?.tutorialComplete ? saved.teamName : "");
        const scenario = core.scenariosById[saved?.run?.scenarioId];
        const label = !saved ? raw ? "讀取失敗" : "空白存檔" : name || "白光之前";
        return `<button data-slot="${index}" ${!ui.canSwitch || current || (raw !== null && !saved) ? "disabled" : ""}>
          <b>0${index}</b><strong>${ui.escapeHtml(label)}</strong>
          <span>${scenario?.name || (saved?.campaign?.tutorialComplete ? "主神空間" : saved ? "序章" : "")}
          ${saved?.screen === "combat" ? ` · 第 ${saved.turn} 回合` : saved?.campaign?.tutorialComplete ? ` · 已通關 ${saved.campaign.completedScenarios.length}` : ""}</span>
          <em>${current ? "使用中" : raw ? "切換" : "開始"}</em></button>`;
      }).join("")}</div>${global.MainGodSave?.markup() || ""}`;
  }

  function guide(ui) {
    return `<div class="manual">
      <article><h3>01　活過蜂巢</h3><p>從列車甦醒，選擇職業與性格組成起始牌組。你在後方支援，張杰負責出戰。連過三場戰鬥後，前往主神空間集結隊伍。</p></article>
      <article><h3>02　瞄準與出牌</h3><p>點選敵人，再點手牌，或把牌向上拖到敵人身上。牌左上角顯示能量消耗。把滑鼠移到手牌、共鳴指令或結束回合上可預覽結果。結束回合會棄掉手牌，敵人行動後重新抽牌。</p></article>
      <article><h3>03　戰術共鳴</h3><p>每回合第一張牌蓄一格，之後每次更換出牌類型再蓄一格。攻擊、支援、攻擊就能蓄滿。三格可選一個指令，不耗能量。每回合限用一次，使用後下回合再蓄力。未用的格數保留到本場戰鬥結束。</p>
      ${core.resonanceActions.map(a=>`<div>${ui.icon(a.id)}${a.name} · ${a.text}</div>`).join("")}</article>
      <article><h3>04　防線與異常</h3><p>護甲在下回合開始時清空。壓力達 100 會崩潰，失去 8 生命。燃燒及中毒在敵方行動前造成穿甲傷害，每次分別衰減 2 及 1。封鎖跳過敵人行動，虛弱削減下次攻擊。</p></article>
      <article><h3>05　遠征與回歸</h3><p>正式遠征需要 3 至 6 名出戰者，首次進入異形會從候選人補齊。第一層可以自由選路，之後只能直行或走相鄰路線。契約完全自選，第一步後鎖定。通關可保留戰利品，失敗則失去本次新增的一般牌和裝備，隊員亦可能需要救援。</p></article>
      <article><h3>06　鍵盤操作</h3><p>1 至 9 出牌，左右方向鍵換目標，Q／W／E 發動裂空、結界、超頻。R 結束回合，D 查看手牌，Esc 開啟或關閉選單。</p></article>
      <article><h3>07　整備與演練</h3><p>點商店插畫翻看詳情，按價錢才會購買。隊長強化可點六角圖切換屬性，每 100 點解鎖一階被動。在角色整備中，拖動道具到隊員或支援槽即可換裝。標題頁的「進入角色大廳」提供獨立試用點數，離開或重載後會清空進度。</p></article>
      <article><h3>08　主神空間</h3><p>點大廳角色查看檔案，按專屬牌放大原畫或比較強化效果。左右鍵和橫掃可以換人，愛心會固定你喜歡的角色。在主神平台將游標停在楚軒身上，或點對白旁的聲波，就能看他托起眼鏡說話。</p></article>
    </div>`;
  }

  function searchRow(placeholder, count) {
    return `<div class="filter-row"><input type="search" placeholder="${placeholder}" aria-label="${placeholder}"><span class="match-count" role="status">${count} 個結果</span></div>`;
  }

  function atlas(ui) {
    const {state,scenarioArt,escapeHtml} = ui;
    const worlds = data.scenarios.filter(s=>s.id !== "tutorial");
    return `${searchRow("搜尋劇本、難度或通關狀態",worlds.length)}<div class="worlds">${worlds.map(s=>{
      const status = state.campaign.completedScenarios.includes(s.id) ? "已通關" : state.campaign.unlockedScenarios.includes(s.id) ? "已開放" : "未解鎖";
      const difficulty = core.scenarioDifficultyLabel(s);
      return `<details data-search="${escapeHtml([s.name,s.subtitle,difficulty,status].join(" "))}"><summary>
        ${ui.image(scenarioArt(s.id),"","archive-art",true)}<span>${difficulty} · ${status}</span><strong>${escapeHtml(s.name)}</strong></summary>
        <p>${escapeHtml(s.intro)}</p></details>`;
    }).join("")}</div>`;
  }

  function records(ui) {
    const {state} = ui;
    const history = state.campaign.history || [];
    const entries = state.run ? [{...state.run.stats, scenarioId:state.run.scenarioId,contractId:state.run.contractId,active:true},...history] : history;
    return `<p>本次更新起記錄最近 12 次遠征。${state.run ? "目前的戰績會隨戰鬥更新。" : ""}</p>
      <div class="run-list">${entries.map(entry=>{
        const contract = core.contracts.find(c=>c.id===entry.contractId);
        const scenario = core.scenariosById[entry.scenarioId];
        return `<article>${ui.image(scenario.id === "tutorial" ? "./src/assets/generated/ui-recruit-chamber.webp" : ui.scenarioArt(scenario.id),"","archive-art",true)}
          <div><h3>${ui.escapeHtml(scenario.name)} <small>${entry.active ? state.screen === "defeat" ? "失敗" : "進行中" : entry.cleared ? "通關" : "失敗"}</small></h3>
          <p>勝出 ${entry.battles || 0} 戰 · ${entry.turns || 0} 回合 · 出牌 ${entry.cards || 0} 張 · 傷害 ${entry.damage || 0} · 共鳴 ${entry.bursts || 0} 次</p>
          ${contract ? `<p>契約「${contract.name}」${entry.cleared ? ` · 取得 ${contract.prize}` : ""}</p>` : ""}</div>
        </article>`;
      }).join("") || `<p class="empty-state">進入第一場戰鬥後，這裡會留下你的戰績。</p>`}</div>`;
  }

  function deck(ui,page) {
    const {state,escapeHtml,skillArt,cardTypeLabel} = ui;
    const cards = [...state[page]];
    if (page === "drawPile") cards.sort((a,b)=>a.cardId.localeCompare(b.cardId));
    if (page === "hand") {
      return `<div class="hand-details">${cards.map((entry,i)=>ui.handCard(entry,i,true)).join("") || "<p>沒有手牌。</p>"}</div>`;
    }
    return `${page === "drawPile" ? "<p>依卡牌分組顯示，不代表抽牌次序。</p>" : ""}
      ${searchRow("搜尋牌名、效果或類型",cards.length)}
      <div class="pile-list">${cards.map(entry=>{
        const c = core.effectiveCard(entry);
        return `<article data-search="${escapeHtml([c.name,c.text,cardTypeLabel(c)].join(" "))}">
          ${ui.image(skillArt(c.id),"","archive-art",true)}<div><small>${cardTypeLabel(c)} · ${c.unplayable ? "不可使用" : `基礎費用 ${c.cost}`}</small>
          <h3>${escapeHtml(c.name)}</h3><p>${escapeHtml(c.text)}</p></div></article>`;
      }).join("")}</div>`;
  }

  global.MainGodJournal = { open };
})(globalThis);
