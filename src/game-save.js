(function (global) {
  "use strict";
  const core = global.MainGodCore;
  const version = core.createInitialState().version;
  const format = "main-god-card-mvp";
  const slots = [1, 2, 3];
  const screens = ["onboarding", "hub", "story", "recruit", "scenario-intro", "map", "combat", "reward",
    "boss-reward", "treasure", "event", "event-result", "camp", "defeat"];
  const piles = ["hand", "drawPile", "discardPile", "exhaustedPile"];
  const maxBytes = 16 * 1024 * 1024;
  const object = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
  const integer = value => Number.isSafeInteger(value) && value >= 0;
  const known = (dictionary, id) => typeof id === "string" && Object.hasOwn(dictionary, id);
  const list = (items, isValid) => Array.isArray(items) && items.every(isValid);
  const filenameDate = () => new Date().toISOString().slice(0, 10);
  const label = slot => "存檔 0" + slot;

  class SaveError extends Error {}
  function requireSave(ok, message = "進度資料不完整，請選擇其他備份。") {
    if (!ok) throw new SaveError(message);
  }

  function key(slot) {
    requireSave(slots.includes(slot), "請選擇存檔欄位。");
    return slot === 1 ? format : format + "-" + slot;
  }

  function parse(text) {
    requireSave(typeof text === "string" && text.length <= maxBytes, "備份檔過大。");
    try { return JSON.parse(text.replace(/^\uFEFF/, "")); }
    catch { throw new SaveError("檔案不是有效的 JSON，請重新選擇。"); }
  }

  // Check the original tree before the engine clones, merges or looks up any keys.
  function inspectTree(value) {
    let count = 0;
    function visit(node, depth) {
      requireSave(++count <= 240000 && depth <= 40, "備份檔結構過大。");
      if (typeof node === "string") {
        requireSave(node.length <= 32000 && !/[<>"\x00]|(?:javascript|vbscript|data|https?|file|blob)\s*:|url\s*\(|(?:^|\s)\/\//i.test(node),
          "檔案包含不支援的文字、標記或外部連結。");
      } else if (typeof node === "number") {
        requireSave(Number.isFinite(node) && Math.abs(node) <= Number.MAX_SAFE_INTEGER);
      } else if (node && typeof node === "object") {
        if (Array.isArray(node)) {
          requireSave(node.length <= 32000);
          for (const item of node) visit(item, depth + 1);
        } else {
          for (const [name, child] of Object.entries(node)) {
            requireSave(name.length <= 160 && !Object.hasOwn(Object.prototype, name) && name !== "prototype"
              && !/[<>"'\x00]/.test(name), "備份檔含有不安全的欄位。");
            visit(child, depth + 1);
          }
        }
      }
    }
    visit(value, 0);
  }

  function checkState(state, external) {
    requireSave(object(state) && !state.practice, "請使用正式遊戲的存檔。");
    const v = state.version;
    requireSave(v === undefined || integer(v) && v >= 1 && v <= version, "不支援此存檔版本，請先更新遊戲。");
    for (const field of ["rewardPoints", "sideStories", "upgradeTokens", "turn", "energy", "maxEnergy", "nextId"]) {
      if (Object.hasOwn(state, field)) requireSave(integer(state[field]));
    }
    const legacy = v === undefined || v < 3;
    if (legacy) {
      requireSave(!state.campaign && !state.playerProfile && !state.run && integer(state.clears)
        && Array.isArray(state.party) && Array.isArray(state.deck), "無法辨認這份舊存檔。");
    } else {
      requireSave(screens.includes(state.screen) && object(state.campaign) && integer(state.rewardPoints)
        && integer(state.sideStories) && typeof state.campaign.tutorialComplete === "boolean");
      if (v === version) {
        requireSave(integer(state.nextId) && state.nextId > 0 && integer(state.turn)
          && list(state.log, item => typeof item === "string")
          && Array.isArray(state.equipmentInventory) && Array.isArray(state.activeEnemies)
          && piles.every(name => Array.isArray(state[name])));
      }
      for (const field of ["unlockedScenarios", "completedScenarios"]) {
        const entries = state.campaign[field];
        if (v === version || entries !== undefined) requireSave(list(entries, id => known(core.scenariosById, id)));
      }
      if (state.campaign.history !== undefined) requireSave(list(state.campaign.history, row => known(core.scenariosById, row?.scenarioId)));
      for (const field of ["playerGrowth", "playerProfile", "equipped", "permanentUpgrades", "turnStats", "combatFlags", "onboarding"]) {
        if (state[field] != null) requireSave(object(state[field]));
      }
      const run = state.run;
      const {screen, pending} = state;
      if (external && !["onboarding", "story", "recruit", "hub"].includes(screen)) requireSave(object(run));
      if (["scenario-intro", "map", "combat"].includes(screen)) requireSave(object(run));
      if (run != null) {
        requireSave(known(core.scenariosById, run.scenarioId));
        if (run.scenarioId !== "tutorial" && (external || run.map?.layers?.length || screen === "map")) {
          requireSave(run.map?.layers?.length && integer(run.currentLayer)
            && list(run.map.layers, layer => layer?.length && list(layer, node => object(node)
              && integer(node.layer) && integer(node.lane) && typeof node.id === "string"
              && (!node.encounterId || known(core.encountersById, node.encounterId)))));
        }
      }
      if (["story", "recruit", "event", "event-result", "treasure"].includes(screen)) requireSave(object(pending));
      if (screen === "story") requireSave(["tutorial-intro", "tutorial-choice-1", "tutorial-choice-2"].includes(pending.kind)
        && (run || pending.kind === "tutorial-intro"));
      if (screen === "recruit") requireSave(known(core.scenariosById, pending.scenarioId) && pending.candidates?.length
        && list(pending.candidates, id => known(core.charactersById, id)));
      if (screen === "treasure") requireSave(list(pending.choices, item => known(core.equipmentById,item?.id)));
      if (screen === "reward") requireSave(list(state.rewardChoices, item => known(core.cardsById,item?.id)));
      if (screen === "boss-reward") requireSave(list(state.rewardChoices, item =>
        item?.kind === "upgrade" || item?.kind === "card" && known(core.cardsById,item.itemId)
        || item?.kind === "equipment" && known(core.equipmentById,item.itemId)));
      if (screen === "event") requireSave(pending.choices?.length && list(pending.choices, choice => typeof choice?.id === "string"));
      if (screen === "event-result") requireSave(object(pending.result));
      if (screen === "combat") {
        requireSave(known(core.encountersById, state.activeEncounterId) && state.activeEnemies?.length
          && integer(state.turn) && integer(state.energy) && integer(state.maxEnergy)
          && list(state.activeEnemies, foe => known(core.enemiesById, foe?.enemyId)
            && integer(foe.hp) && integer(foe.maxHp) && typeof foe.uid === "string"
            && integer(foe.intentIndex) && foe.intents?.length && list(foe.intents, intent => typeof intent?.kind === "string")));
      }
      for (const field of piles) {
        if (state[field] !== undefined) requireSave(list(state[field], entry => known(core.cardsById, entry?.cardId)
          && typeof entry.uid === "string"));
      }
      if (state.equipmentInventory !== undefined) requireSave(list(state.equipmentInventory, entry =>
        known(core.equipmentById, entry?.equipmentId) && typeof entry.instanceId === "string"));
    }
    requireSave(list(state.party, item => known(core.charactersById, item?.id))
      && list(state.deck, item => known(core.cardsById, typeof item === "string" ? item : item?.cardId)));
    if (external && !legacy) checkProgress(state);
  }

  function checkProgress(state) {
    // A bad inventory or unlock list must not silently shrink during migration.
    const character = id => known(core.charactersById, id);
    const mutation = id => known(core.customMutationsById, id);
    const tag = id => known(core.customTagsById, id);
    const optionalList = (value, test) => value === undefined || list(value,test);
    const gear = new Set((state.equipmentInventory || []).map(entry => entry.instanceId));
    requireSave(new Set(state.party.map(member => member.id)).size === state.party.length
      && gear.size === (state.equipmentInventory || []).length);
    requireSave(Object.entries(state.equipped || {}).every(([key,id]) => character(key) && (!id || gear.has(id))));
    for (const member of state.party) {
      for (const key of ["hp", "maxHp", "block", "stress"]) {
        if (member[key] != null) requireSave(integer(member[key]));
      }
    }
    const upgrades = state.permanentUpgrades || {};
    requireSave(optionalList(upgrades.bloodlines,character) && optionalList(upgrades.signatures,character)
      && optionalList(upgrades.team,id => typeof id === "string")
      && Object.entries(upgrades.characters || {}).every(([key,n])=>character(key) && integer(n)));
    const growth = state.playerGrowth || {};
    requireSave(optionalList(growth.purchasedTags,tag) && optionalList(growth.tagOffers,tag)
      && optionalList(growth.activeTagIds,id => !id || tag(id))
      && optionalList(growth.mutations,mutation) && (!growth.activeMutationId || mutation(growth.activeMutationId))
      && optionalList(growth.supportEquipmentIds,id => !id || gear.has(id))
      && (!growth.stats || object(growth.stats) && Object.values(growth.stats).every(integer)));
    const captain = growth.captain;
    if (captain != null) {
      requireSave(object(captain) && (!captain.mentorId || character(captain.mentorId))
        && optionalList(captain.lessons, character)
        && optionalList(captain.discovered, id => typeof id === "string" && /^\d{3}$/.test(id) && +id>=1 && +id<=100));
    }
    const trigger = state.combatFlags?.fusion;
    if (trigger != null) {
      requireSave(object(trigger) && global.MainGodFusion?.byId(trigger.id)
        && object(trigger.m) && object(trigger.once) && integer(trigger.count)
        && integer(trigger.turn) && integer(trigger.serial) && list(trigger.keep,uid=>typeof uid === "string"));
    }
  }

  // Keep automatic reads compatible with names previously entered on this device.
  // Externally supplied files always receive the stricter tree and reference checks.
  function normalize(state, external) {
    if (external) inspectTree(state);
    checkState(state, external);
    let next;
    try { next = core.normalizeState(state); }
    catch { throw new SaveError("這份存檔無法升級，請保留原檔。"); }
    requireSave(!state.playerProfile || next.playerProfile, "無法辨認隊長職業或性格。");
    if (external) checkState(next, true);
    return next;
  }

  function read(text) {
    return text === null ? core.createInitialState() : normalize(parse(text), false);
  }

  function unpack(text) {
    const payload = parse(text);
    requireSave(object(payload), "無法辨認這份存檔。");
    if (!Object.hasOwn(payload, "format")) return [{slot:null, state:normalize(payload, true)}];
    requireSave(payload.format === format && payload.schema === 1, "備份格式或版本不符。");
    requireSave(Array.isArray(payload.slots) && payload.slots.length > 0 && payload.slots.length <= slots.length);
    const seen = new Set();
    return payload.slots.map(entry => {
      requireSave(object(entry) && slots.includes(entry.slot) && !seen.has(entry.slot), "備份欄位重複或無效。");
      seen.add(entry.slot);
      return {slot:entry.slot, state:normalize(entry.state, true)};
    });
  }

  function pack(entries) {
    requireSave(entries.length, "尚未有可匯出的進度。");
    const text = JSON.stringify({format, schema:1, savedAt:new Date().toISOString(), slots:entries});
    unpack(text);
    return text;
  }

  // Never erase the existing key to make space. A single setItem is atomic on failure.
  function write(storage, slot, expected, state) {
    const raw = JSON.stringify(state);
    const next = normalize(parse(raw), true);
    const value = JSON.stringify(next);
    const destination = key(slot);
    requireSave(expected === null || typeof expected === "string");
    if (expected !== null) read(expected);
    requireSave(storage.getItem(destination) === expected, "這個欄位剛有變動，請重新選檔確認。");
    try { storage.setItem(destination, value); }
    catch { throw new SaveError("無法寫入，請檢查瀏覽器儲存權限與剩餘空間。原存檔仍保留。"); }
    return {state:next, raw:value};
  }

  function markup() {
    return `${global.MainGodCloudView?.entry() || ""}<section class="save-transfer" aria-labelledby="save-transfer-title">
      <h3 id="save-transfer-title">存檔備份 <small>JSON</small></h3>
      <div class="save-tools">
        <label>匯出範圍<select data-save-range></select></label>
        <button type="button" data-save-export>下載備份</button>
        <button type="button" data-save-pick>選檔匯入</button>
        <input type="file" data-save-import hidden accept=".json,application/json" aria-label="選擇 JSON 備份">
      </div>
      <p>備份只含遊戲進度，不含雲端連接資料。還原時每次匯入一個欄位。</p>
      <div class="save-check" hidden>
        <div class="save-pair">
          <label>備份來源<select data-save-source></select><span data-save-preview></span></label>
          <label>寫入本機<select data-save-target></select><span data-save-existing></span></label>
        </div>
        <label class="save-consent"><input type="checkbox" data-save-replace><span></span></label>
        <div class="save-actions">
          <button type="button" data-save-cancel>取消</button>
          <button type="button" data-save-confirm disabled>確認匯入</button>
        </div>
      </div>
      <p role="status" aria-live="polite" tabindex="-1" data-save-notice></p>
    </section>`;
  }

  function describe(state) {
    const name = state.playerProfile?.name || state.onboarding?.draft?.name || state.teamName;
    const place = core.scenariosById[state.run?.scenarioId]?.name ||
      (state.campaign.tutorialComplete ? "主神空間" : "序章");
    return name + " · " + place + (state.screen === "combat" ? " 第 " + state.turn + " 回合" : "")
      + " · " + state.rewardPoints + " 點";
  }

  function download(text, name) {
    const url = URL.createObjectURL(new Blob([text], {type:"application/json"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = name + "-" + filenameDate() + ".json";
    document.body.append(link);
    try { link.click(); }
    finally {
      link.remove();
      global.setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }

  function mount(dialog, ui) {
    const root = dialog.querySelector(".save-transfer");
    if (!root || ui.inPractice) return;
    const control = name => root.querySelector("[data-save-" + name + "]");
    const status = control("notice");
    const check = root.querySelector(".save-check");
    const source = control("source");
    const target = control("target");
    const range = control("range");
    const pick = control("pick");
    const input = control("import");
    const replace = control("replace");
    const confirm = control("confirm");
    let choices = [];
    let expected;
    let reading = 0;
    function message(text, error = false) {
      status.classList.toggle("save-error", error);
      status.textContent = text;
      if (text) status.scrollIntoView({block:"nearest"});
    }
    function report(error) {
      message(error instanceof SaveError ? error.message : "無法讀寫檔案，請檢查儲存空間與瀏覽器權限。", true);
    }
    function reset() {
      reading++;
      choices = [];
      expected = undefined;
      check.hidden = true;
      root.classList.remove("is-review");
      replace.checked = false;
      confirm.disabled = true;
      message("");
    }
    function load(index) {
      const raw = global.localStorage.getItem(key(index));
      const state = raw === null ? null : read(raw);
      return {slot:index, raw, state};
    }
    function option(select, value, text, disabled = false) {
      const node = document.createElement("option");
      node.value = value;
      node.textContent = text;
      node.disabled = disabled;
      select.append(node);
    }
    for (const index of slots) {
      let entry;
      try { entry = load(index); } catch {}
      const current = index === ui.slot;
      const usable = current ? !ui.readFailed || ui.unsaved : Boolean(entry?.state);
      const suffix = current ? " · " + (ui.unsaved ? "未儲存進度" : "使用中") :
        entry?.state ? " · " + (entry.state.playerProfile?.name || entry.state.teamName) : entry ? " · 空白" : " · 無法讀取";
      option(range, index, label(index) + suffix, !usable);
      if (current && usable) range.value = index;
    }
    option(range, "all", "全部有進度的欄位");
    control("export").onclick = () => {
      try {
        const all = range.value === "all";
        const selected = all ? slots : [Number(range.value)];
        const entries = [];
        for (const index of selected) {
          const current = index === ui.slot;
          if (current && ui.unsaved) entries.push({slot:index, state:ui.state});
          else {
            const entry = load(index);
            if (entry.state || current && !all && !ui.readFailed) entries.push({slot:index, state:entry.raw === null ? ui.state : parse(entry.raw)});
          }
        }
        download(pack(entries), "main-god-" + (all ? "all" : "slot-0" + selected[0]));
        message("已要求下載 " + entries.map(x => label(x.slot)).join("、") + "。請在「下載項目」確認檔案。");
      } catch (error) { report(error); }
    };

    function preview() {
      replace.checked = false;
      confirm.disabled = true;
      expected = undefined;
      const index = Number(target.value);
      const entry = choices[Number(source.value)];
      control("preview").textContent = describe(entry.state);
      control("existing").textContent = "";
      replace.parentElement.hidden = true;
      confirm.textContent = "確認匯入";
      try {
        const info = load(index);
        const current = ui.slot === index;
        requireSave(!current || !ui.saveWarning && ui.original === info.raw, "目前存檔未同步，請匯入其他欄位。");
        expected = info.raw;
        control("existing").textContent = info.state ? describe(info.state) : "空白欄位";
        const occupied = expected !== null;
        replace.parentElement.hidden = !occupied;
        replace.nextElementSibling.textContent = "我已備份，確認覆寫" + label(index) + (current ? "（使用中）" : "") + "。此操作無法復原。";
        confirm.textContent = (occupied ? "覆寫" : "匯入") + label(index);
        confirm.disabled = occupied;
        message("");
        check.scrollIntoView({block:"nearest"});
      } catch (error) { report(error); }
    }
    replace.onchange = () => { confirm.disabled = expected === undefined || !replace.checked; };
    source.onchange = target.onchange = preview;
    control("cancel").onclick = () => { reset(); pick.focus(); };
    pick.onclick = () => input.click();
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      input.value = "";
      reset();
      const request = reading;
      message("正在檢查備份…");
      try {
        requireSave(file.size <= maxBytes, "檔案超過 16 MB，請改用單欄備份。");
        const text = await file.text();
        if (request !== reading || !root.isConnected || !dialog.open) return;
        choices = unpack(text);
        source.replaceChildren();
        target.replaceChildren();
        choices.forEach((entry, i) => option(source, i, entry.slot ? label(entry.slot) : "單一存檔"));
        const open = [];
        for (const index of slots) {
          let info;
          try { info = load(index); } catch {}
          const current = index === ui.slot;
          const disabled = !info || current && (ui.saveWarning || ui.original !== info.raw);
          const tag = !info ? "無法讀取" : current ? "使用中" : info.state ? "已有進度" : "空白";
          option(target, index, label(index) + " · " + tag, disabled);
          if (!disabled && !info.state) open.push(index);
        }
        const preferred = choices[0].slot || ui.slot;
        if (open.length) target.value = open.includes(preferred) ? preferred : open[0];
        else if (!target.options[preferred-1].disabled) target.value = preferred;
        requireSave(target.value, "沒有安全可寫入的欄位，原存檔仍保留。");
        check.hidden = false;
        root.classList.add("is-review");
        preview();
        root.scrollIntoView({block:"nearest"});
        source.focus({preventScroll:true});
      } catch (error) {
        if (request === reading && root.isConnected && dialog.open) { reset(); report(error); }
      }
    };
    confirm.onclick = () => {
      if (!dialog.open || !root.isConnected || check.hidden || confirm.disabled || expected === undefined) return;
      if (expected !== null && !replace.checked) return;
      const index = Number(target.value);
      const entry = choices[Number(source.value)];
      let saved;
      try {
        requireSave(ui.validate(entry.state), "進度內容有誤，無法重建原本畫面。");
        saved = write(global.localStorage, index, expected, entry.state);
      } catch (error) { reset(); report(error); return; }
      reset();
      ui.imported(index, saved);
      const notice = dialog.querySelector("[data-save-notice]");
      if (notice) {
        notice.textContent = "已匯入" + label(index) + "。" + (index === ui.slot ? "關閉選單即可繼續。" :
          ui.canSwitch ? "選擇上方對應欄位即可繼續。原進度不變。" : "請先下載目前未儲存進度。");
        notice.focus();
      }
    };
  }

  global.MainGodSave = {key, read, pack, unpack, write, markup, mount, download};
})(typeof window !== "undefined" ? window : globalThis);
