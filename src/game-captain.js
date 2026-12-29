(function (global) {
  "use strict";
  const core = global.MainGodCore;
  const data = global.MainGodData;
  const fusion = global.MainGodFusion;
  const teacher = "zhang-jie";
  const copy = value => typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value));
  const personality = new Map(data.playerPersonalities.map(item => [item.id, item]));
  const getTraining = state => state.playerGrowth?.captain || {};
  const mentors = new Map(data.characters.filter(member => member.id !== "player-avatar" &&
    core.cardsById[member.signatureCardId]?.category === "signature").map(member => [member.id, member]));
  const portraits = ["zheng-zha","zero","zhan-lan","chu-xuan","zhang-heng","zhao-yingkong"];
  const mutations = {
    assault:{ name:"侵蝕", trigger:"先出攻擊牌", bonus:{captainStrike:8,healLowest:5}, text:"穿甲 8，治療最低生命 5" },
    relay:{ name:"連攜", trigger:"同回合先出兩張牌", bonus:{gainEnergy:1,draw:1}, text:"能量 +1，抽 1 張" },
    ward:{ name:"返震", trigger:"先出防護、支援或戰術牌", bonus:{counterDamage:12}, text:"下次受擊反擊 12" }
  };
  // Derive a trigger for every recipe and a trade-off for every piece of gear.
  // Existing effects still apply in their normal places, including for the second slot.
  function triggerKind(mutation) {
    const fx = mutation.effects || {};
    if (fx.turnHealAll || fx.turnBlockAll || fx.turnReduceStressAll || fx.turnHealOwner || fx.openingBlockAll || fx.openingEvade) return "ward";
    if (fx.openingDraw || fx.openingEnergy || fx.firstTacticDraw || fx.firstTacticEnergy || fx.thirdCardDraw ||
        fx.openingFreePlays || fx.fifthCardDraw || fx.fifthCardDamageAll || fx.secondCardDamage) return "relay";
    return "assault";
  }

  function gearKind(item) {
    if (item.weaponClass === "firearm" || item.effect === "firstAttackPierce") return "shot";
    return ["firstAttackBurn","attackBonus","firstAttackBonus"].includes(item.effect) ? "fire" : "aegis";
  }

  function gearEffect(kind, upgraded, exhausted) {
    if (kind === "shot") {
      const value = upgraded ? 22 : 18;
      return { name:"狙擊", bonus:{captainStrike:value,cost:1}, text:"穿甲 " + value, price:"費用 +1" };
    }
    if (kind === "fire") {
      const value = upgraded ? 8 : 6;
      return { name:"熾焰", bonus:{captainVolley:value,burnAll:3,addStress:7}, text:"全體傷害 " + value + "，燃燒 3", price:"全隊壓力 +7" };
    }
    const value = upgraded ? 10 : 8;
    return { name:"守護", bonus:{blockAll:value,healLowest:6,...(exhausted ? {addStress:4} : {exhaust:true})},
      text:"全隊護甲 " + value + "，治療最低生命 6", price:exhausted ? "全隊壓力 +4" : "本戰耗盡此牌" };
  }

  function technique(id, mastered) {
    const special = {
      "zhang-jie":["cover","掩護"], "zheng-zha":["burst","爆炸"], "zero":["snipe","點線魔眼"],
      "zhan-lan":["link","心靈鎖鏈"], "chu-xuan":["plan","佈局"],
      "zhang-heng":["volley","爆裂箭"], "zhao-yingkong":["counter","雙影"]
    };
    const card = core.cardsById[mentors.get(id).signatureCardId];
    const name = special[id]?.[1] || card.name.split(/[·・]/).at(-1);
    const kind = special[id]?.[0] || (card.pierce || card.executeDamage ? "snipe" : card.damageAll ? "volley" :
      card.counterDamage || card.evadeOwner ? "counter" : card.type === "guard" ? "cover" :
      card.type === "support" ? "link" : card.type === "tactic" ? "plan" : "burst");
    const labels = {cover:"掩護",burst:"爆發",snipe:"狙擊",link:"連結",plan:"謀略",volley:"齊射",counter:"反擊"};
    const category = labels[kind];
    const extra = mastered ? 2 : 0;
    switch (kind) {
      case "burst": return { name,kind,category,
        bonus:{captainStrike:10+extra,addStress:3}, text:"穿甲 " + (10+extra) + "，全隊壓力 +3" };
      case "snipe": return { name,kind,category,
        bonus:{captainStrike:7+extra,weakTarget:2}, text:"穿甲 " + (7+extra) + "，虛弱 2" };
      case "link": return { name,kind,category,
        bonus:{reduceStress:4+extra,draw:1}, text:"全隊減壓 " + (4+extra) + "，抽 1 張" };
      case "plan": return { name,kind,category,
        bonus:{gainEnergy:1,addStress:3-extra}, text:"能量 +1，全隊壓力 +" + (3-extra) };
      case "volley": return { name,kind,category,
        bonus:{captainVolley:4+extra}, text:"全體傷害 " + (4+extra) };
      case "counter": return { name,kind,category,
        bonus:{counterDamage:10+extra,weakTarget:1}, text:"下次受擊反擊 " + (10+extra) + "，虛弱 1" };
      default: return { name,kind,category,bonus:{blockAll:4+extra}, text:"全隊護甲 +" + (4+extra) };
    }
  }

  function known(state, id) {
    if (!mentors.has(id)) return false;
    if (id === teacher) return !!state.campaign?.tutorialComplete;
    return !!(state.permanentUpgrades?.bloodlines?.includes(id) || getTraining(state).lessons?.includes?.(id));
  }

  function origin(state) {
    const legacy = getTraining(state).legacyPersonalityId;
    return personality.get(state.playerProfile?.personalityId) || personality.get(legacy) ||
      data.playerPersonalities.find(p => state.deck.some(entry => entry.cardId === p.cardId));
  }

  function equipped(state) {
    return (state.playerGrowth?.supportEquipmentIds || []).map(id =>
      state.equipmentInventory.find(item => item.instanceId === id)).filter(Boolean);
  }

  function selected(state) {
    const trained = getTraining(state);
    const items = equipped(state);
    const item = items.find(t => t.instanceId === trained.gearId) || items[0];
    const mutationId = state.playerGrowth.activeMutationId;
    const mentorId = known(state, trained.mentorId) ? trained.mentorId : teacher;
    return {
      mentorId, mutationId:state.playerGrowth.mutations?.includes(mutationId) ? mutationId : "",
      gearId:item?.instanceId || "", gearType:item?.equipmentId || "", upgraded:!!item?.upgraded,
      personalityId:origin(state)?.id || ""
    };
  }

  function describe(state, pick = selected(state)) {
    const student = personality.get(pick.personalityId);
    const entry = student && state.deck.find(t => t.cardId === student.cardId);
    const base = student && core.effectiveCard(entry || {cardId:student.cardId});
    const mentor = mentors.get(pick.mentorId) || mentors.get(teacher);
    const mastered = !!state.permanentUpgrades?.bloodlines?.includes(mentor.id);
    const skill = technique(mentor.id, mastered);
    const mutation = core.customMutationsById[pick.mutationId];
    const gear = core.equipmentById[pick.gearType];
    const recipe = mutation && mutations[triggerKind(mutation)];
    const modifier = gear && gearEffect(gearKind(gear), pick.upgraded, base?.exhaust);
    const star = fusion?.match(pick);
    const learned = known(state, mentor.id);
    const prepared = learned && !!entry;
    const ready = prepared && !!mutation && !!gear &&
      mutation.requiredTags.every(id => state.playerGrowth.purchasedTags.includes(id)) &&
      state.playerGrowth.activeMutationId === mutation.id &&
      equipped(state).some(t => t.instanceId === pick.gearId && t.equipmentId === pick.gearType);
    return {
      mentor, mentorName:mentor.name, skill, technique:skill.name, mastered, student, base, entry,
      recipe, mutation, mutationName:mutation?.name || "", modifier, gear, gearName:gear?.name || "",
      learned, prepared, ready, trigger:recipe?.trigger || "",
      star,legendName:star?.name || (modifier && recipe ? modifier.name + "・" + skill.name : skill.name)
    };
  }

  // One marker on the actual personality card. Keep saves, hand UIDs, upgrades,
  // removal and deck size intact. The marker disappears on first use.
  function prepare(state) {
    if (!state.campaign?.tutorialComplete) return;
    const pick = selected(state);
    const d = describe(state,pick);
    if (!d.prepared) return;
    const instance = state.drawPile.find(item => item.cardId === d.base.id && !item.ownerId);
    if (!instance) return;
    instance.captain = { mentorId:pick.mentorId, mastered:d.mastered };
    if (d.ready) Object.assign(instance.captain, {
      mutationId:pick.mutationId, gearType:pick.gearType, upgraded:pick.upgraded
    });
    state.combatFlags.captain = { uid:instance.uid, spent:false, charged:false };
  }

  function evolve(base, mark) {
    if (!base || !mentors.has(mark?.mentorId) || !base.id.startsWith("player-personality-")) return base;
    const skill = technique(mark.mentorId, mark.mastered);
    const mutation = mark.legend && core.customMutationsById[mark.mutationId];
    const gear = mark.legend && core.equipmentById[mark.gearType];
    const legend = !!(mutation && gear);
    const card = { ...base, captain:true, legend, mentorId:mark.mentorId, tags:[...base.tags,"隊長"] };
    function add(effect) {
      for (const [key,value] of Object.entries(effect.bonus)) {
        card[key] = value === true ? true : Number(card[key] || 0) + value;
      }
    }
    add(skill);
    if (legend) {
      const recipe = mutations[triggerKind(mutation)];
      const modifier = gearEffect(gearKind(gear), mark.upgraded, base.exhaust);
      add(recipe);
      add(modifier);
      const star = fusion?.match(mark);
      card.name = (star?.name || modifier.name + "・" + skill.name) + (base.name.endsWith("+") ? "+" : "");
      if (star) {
        card.fusionId = star.id;
        card.tags.push(star.family);
      }
      card.tags.push("傳奇異化",base.name,mutation.name,gear.name);
      card.captainPrice = modifier.price;
    }
    card.text = core.cardEffectText(card);
    if (card.fusionId) card.text += " " + fusion.byId(card.fusionId).text;
    return card;
  }

  function learn(state, instance, card, appendLog) {
    if (card.category === "signature" && state.campaign?.tutorialComplete &&
        mentors.get(instance.ownerId)?.signatureCardId === card.id && !known(state,instance.ownerId)) {
      const before = getTraining(state);
      const lessons = Array.isArray(before.lessons) ? before.lessons.filter(id => mentors.has(id)) : [];
      const mentor = mentors.get(instance.ownerId);
      state.playerGrowth.captain = {...before,lessons:[...new Set([...lessons,mentor.id])]};
      state.log = appendLog(state.log, "隊長習得" + mentor.name + "的「" + technique(mentor.id).name + "」，返回主神空間即可選用。");
    }
  }

  function afterPlay(state, instance, card, appendLog) {
    const flags = state.combatFlags.captain;
    if (!flags || flags.spent) return;
    if (instance.uid === flags.uid) {
      flags.spent = true;
      delete instance.captain;
      state.log = appendLog(state.log, (card.legend ? "傳奇異化" : "隊長支援") + "「" + card.name + "」已使用。");
      return;
    }
    if (flags.charged || !core.getLivingEnemies(state).length) return;
    for (const pile of [state.hand,state.drawPile,state.discardPile]) {
      const i = pile.findIndex(entry => entry.uid === flags.uid);
      if (i < 0) continue;
      const target = pile[i];
      const mutation = core.customMutationsById[target.captain?.mutationId];
      if (!mutation || !core.equipmentById[target.captain.gearType]) return;
      const kind = triggerKind(mutation);
      if (kind === "assault" && card.type !== "attack") return;
      if (kind === "ward" && !["tactic","guard","support"].includes(card.type)) return;
      if (kind === "relay" && state.turnStats.cardsPlayed < 2) return;
      flags.charged = true;
      target.captain.legend = true;
      if (pile !== state.hand) state.hand.push(...pile.splice(i,1));
      state.log = appendLog(state.log, mutation.name + "啟動，隊長牌異化為「" + core.effectiveCard(target).name + "」。");
      return;
    }
  }

  function equip(state, pick) {
    if (state.screen !== "hub" || !state.campaign?.tutorialComplete || !known(state,pick?.mentorId)) return state;
    if (pick.gearId && !equipped(state).some(t => t.instanceId === pick.gearId && t.equipmentId === pick.gearType)) return state;
    if (pick.mutationId && !state.playerGrowth.mutations.includes(pick.mutationId)) return state;
    const next = pick.mutationId !== (state.playerGrowth.activeMutationId || "") ?
      core.setCustomActiveMutation(state,pick.mutationId || null) : copy(state);
    next.playerGrowth.captain = { ...getTraining(next),mentorId:pick.mentorId,gearId:pick.gearId || "" };
    return next;
  }

  // Apply a complete, already owned build in one transaction. Always require
  // a specific free/replacement slot, even when the inventory item is idle.
  function installable(state,pick) {
    if (state.screen!=="hub" || !state.campaign?.tutorialComplete || !pick?.mutationId ||
        pick.gearId || !state.playerGrowth.mutations.includes(pick.mutationId) ||
        !known(state,pick.mentorId) || !describe(state,{...pick,personalityId:origin(state)?.id}).prepared ||
        equipped(state).some(t=>t.equipmentId===pick.gearType)) return null;
    return state.equipmentInventory.find(t=>t.equipmentId===pick.gearType);
  }
  function install(state,pick,slot) {
    const entry = installable(state,pick);
    if (!entry || ![0,1].includes(slot)) return state;
    const configured = core.setCustomSupportEquipment(state,slot,entry.instanceId);
    const next = equip(configured,{...pick,gearId:entry.instanceId});
    return describe(next).ready ? next : state;
  }

  // A deck may predate the profile system, or a player may have paid to
  // remove their personality card. Only an explicit hub action brings it back.
  function recover(state, personalityId) {
    const chosen = personality.get(personalityId);
    if (state.screen !== "hub" || !state.campaign?.tutorialComplete || !chosen ||
        (origin(state) && origin(state).id !== personalityId) || state.deck.some(t => t.cardId === chosen.cardId)) return state;
    const next = copy(state);
    if (!next.playerProfile) next.playerGrowth.captain = {...getTraining(next),legacyPersonalityId:personalityId};
    core.grantOrUpgradeCard(next, chosen.cardId, null);
    return next;
  }

  function tracking(state) {
    const mutation = core.customMutationsById[getTraining(state).trackingId];
    if (!mutation?.requiredTags) return null;
    const missing = mutation.requiredTags.filter(id=>!state.playerGrowth.purchasedTags.includes(id));
    if (!missing.length) return null;
    const offered = missing.every(id=>state.playerGrowth.tagOffers.includes(id));
    return {mutation,missing,offered,cost:Number(data.economy?.customTagRefreshCost || 300)};
  }

  // Pinning is free and never advances the random stream. The ordinary
  // refresh stays unchanged. Only an explicit targeted refresh spends points.
  function track(state,id,starId) {
    if (state.screen !== "hub") return state;
    const next = copy(state);
    const star = starId && fusion?.byId(starId);
    next.playerGrowth.captain = {...getTraining(next),trackingId:id || "",trackingStar:star && star.mutationId===id ? starId : ""};
    return id && !tracking(next) ? state : next;
  }

  function refreshTracked(state) {
    const watch = tracking(state);
    if (state.screen !== "hub" || !watch || watch.offered || state.rewardPoints<watch.cost) return state;
    const next = core.rerollCustomTagOffers(state);
    if (next.rewardPoints !== state.rewardPoints-watch.cost) return state;
    const pool = next.playerGrowth.tagOffers;
    const rest = pool.filter(id=>!watch.missing.includes(id));
    next.playerGrowth.tagOffers = [...watch.missing,...rest].slice(0,pool.length);
    return next;
  }

  function trackingPanel(state,h) {
    const watch = tracking(state);
    const star = fusion?.byId(getTraining(state).trackingStar);
    if (!watch) {
      const last = core.customMutationsById[getTraining(state).trackingId];
      const done = last && state.playerGrowth.mutations.includes(last.id);
      return `<button class="cap-track-back" data-cap-track="view">${done ? h(last.name)+"已解鎖，返回星盤試配" : "返回技法星盤，選擇變異配方"}　›</button>`;
    }
    const {mutation,missing,cost,offered} = watch;
    const prices = missing.map(id=>core.customTagCost(core.customTagsById[id]));
    const labels = mutation.requiredTags.map(id=>{
      const tag = core.customTagsById[id];
      if (!missing.includes(id)) return h(tag.name)+"（已持有）";
      const fee = core.customTagCost(tag);
      const resources = fee.rewardPointCost+" 點"+(fee.sideStoryCost ? " ＋ "+fee.sideStoryCost+" 支線" : "");
      return h(tag.name)+"（"+resources+"，"+(state.playerGrowth.tagOffers.includes(id)?"本輪可買":"待刷新")+"）";
    });
    const balance = state.rewardPoints - cost;
    const affordable = prices.some(f=>balance>=f.rewardPointCost && state.sideStories>=f.sideStoryCost);
    const notice = balance<0 ? "尚欠 "+(-balance)+" 點才可刷新。" :
      "刷新後餘 "+balance+" 點。"+(affordable ? "" : "目前資源不足，刷新後仍買不到所需標籤。");
    const label = offered ? "本輪已齊，無需刷新" : "指定刷新　"+cost+" 點";
    return `<div class="cap-track">
      <div><b>追蹤　${star?h(star.name)+" ／ ":""}${h(mutation.name)}</b><span>${labels.join(" ＋ ")}</span>
        <small>指定刷新會列出尚未持有的 ${missing.length} 個配方標籤，其餘隨機。標籤另購，普通刷新仍為隨機。</small>
        ${offered?"":`<small class="cap-balance">${notice}</small>`}</div>
      <div><button data-cap-track="view">返回星盤</button><button data-cap-track="stop">取消追蹤</button><button data-cap-track="refresh" ${offered||state.rewardPoints<cost?"disabled":""}>${label}</button></div>
    </div>`;
  }
  const examples = [
    { mentorId:"zheng-zha", mutationId:"blood-virus-core", gearType:"flame-alchemy-gloves" },
    { mentorId:"zero", mutationId:"predator-war-rig", gearType:"anti-materiel-rifle" },
    { mentorId:"zhan-lan", mutationId:"dragon-vein-alchemy", gearType:"jade-amulet" }
  ];

  // Play the real rules against a fresh practice encounter in memory. Nothing
  // in this branch is dispatched to the campaign, including learned techniques.
  function trial(source, choice, {demo:showDemo=true,pack=false}={}) {
    const sourceCard = describe(source,choice);
    const student = sourceCard.student || personality.get("calm");
    const mentorId = sourceCard.mentor.id;
    const example = examples.find(entry => entry.mentorId === mentorId) || examples[0];
    const mutation = sourceCard.mutation || core.customMutationsById[example.mutationId];
    const gear = sourceCard.gear || core.equipmentById[example.gearType];
    const demo = core.createPracticeState();
    const profession = data.playerProfessions.find(p=>p.id===source.playerProfile?.professionId);
    if (profession) {
      demo.playerProfile.professionId = profession.id;
      demo.playerGrowth.stats = {...demo.playerGrowth.stats,...data.playerProfessionStats?.[profession.id]};
      profession.cardIds.forEach((id,i)=>{
        demo.playerProfile.cardIds[i] = id;
        demo.deck[i].cardId = id;
        demo.deck[i].upgraded = !!source.deck.find(t=>t.cardId===id)?.upgraded;
      });
    }
    demo.playerProfile.personalityId = student.id;
    demo.playerProfile.cardIds[3] = student.cardId;
    demo.party[0].signatureCardId = student.cardId;
    demo.party[0].playerProfile = copy(demo.playerProfile);
    demo.deck[3].cardId = student.cardId;
    demo.deck[3].upgraded = !!sourceCard.entry?.upgraded;
    demo.playerGrowth.captain = {mentorId,lessons:[mentorId]};
    if (sourceCard.mastered) demo.permanentUpgrades.bloodlines.push(mentorId);
    demo.playerGrowth.purchasedTags = [...mutation.requiredTags];
    demo.playerGrowth.activeMutationId = mutation.id;
    demo.playerGrowth.manualTagSlots = true;
    demo.playerGrowth.activeTagIds = source.playerGrowth.activeTagIds.filter(id => mutation.requiredTags.includes(id));
    core.syncCustomMutations(demo);
    demo.equipmentInventory[0].equipmentId = gear.id;
    demo.equipmentInventory[0].upgraded = !!choice.upgraded;
    // Reserve enough opening energy to pay even a 2-cost personality + rifle.
    if (gear.id === "tactical-battery") demo.equipmentInventory[1].equipmentId = "arc-reactor-core";
    demo.equipmentInventory[1].upgraded = true;
    demo.equipped.zero = demo.equipmentInventory[1].instanceId;
    const battle = core.startPractice(demo,"alien-queen");
    const attack = demo.deck.slice(0,3).find(t=>core.cardsById[t.cardId].type==="attack");
    const setup = demo.deck.slice(0,3).find(t=>core.cardsById[t.cardId].type!=="attack");
    const sequence = { assault:[attack],relay:[attack,setup],ward:[setup] }[triggerKind(mutation)].map(t=>t.cardId);
    sequence.push(student.cardId);
    // The isolated exercise always starts with a wound to treat. Draw a legal
    // opening hand so every step uses an existing instance and its live cost.
    battle.party.find(m => m.id === "zero").hp -= 25;
    for (const id of sequence) {
      const i = battle.drawPile.findIndex(t => t.cardId === id);
      if (i >= 0) battle.hand.push(...battle.drawPile.splice(i,1));
    }
    if (pack) {
      const swarm = core.startPractice(demo,"alien-eggs");
      const sides = swarm.activeEnemies.slice(0,2).map((enemy,i)=>({...enemy,uid:"sparring-"+i}));
      battle.activeEnemies = [sides[0],...battle.activeEnemies,sides[1]];
    }
    if (showDemo && sourceCard.star) {
      // Lend the missing card types in hand and a short draw pile so that
      // peek, bid and sacrifice skills have real choices after the combo.
      let serial = 0;
      const lend = (pile,cardId,ownerId=null)=>pile.push({
        uid:"sparring-card-"+(++serial),cardId,ownerId,upgraded:false,sourceDeckInstanceId:null
      });
      for (const id of ["guard-stance","adrenaline-rush"]) lend(battle.hand,id);
      for (const id of ["combat-knife","guard-stance","field-medicine","adrenaline-rush",
        "player-engineer-battle-model","combat-knife","guard-stance","field-medicine","team-tactics"]) lend(battle.drawPile,id);
      lend(battle.drawPile,core.charactersById.zero.signatureCardId,"zero");
      fusion.demo(battle,sourceCard.star,sequence);
    }
    return { battle,sequence,build:describe(demo) };
  }
  // The star chart is mounted only when opened. Its draft and the rehearsal
  // live in this closure, never on the campaign or in browser storage.
  const count = (length, draw) => Array.from({length}, (_,i) => draw(i)).join("");
  const diagram = `<svg class="cap-sky" viewBox="0 0 520 520" fill="none" stroke="currentColor" aria-hidden="true">
    <defs>
      <linearGradient id="cap-gilt" x2=".8" y2="1"><stop stop-color="#ae8654"/><stop offset=".42" stop-color="#ffe4a9"/><stop offset="1" stop-color="#8a6745"/></linearGradient>
      <path id="cap-spoke" d="M260 75V206M240 200Q240 164 202 147T177 114Q150 131 167 163Q186 193 224 217M280 200Q280 164 318 147T343 114Q370 131 353 163Q334 193 296 217"/>
      <path id="cap-star" d="M0-8 1.8-2 6 0 1.8 2 0 8-1.8 2-6 0-1.8-2Z"/>
    </defs>
    <circle cx="260" cy="260" r="221" stroke-width=".6"/>
    <circle cx="260" cy="260" r="235" stroke-dasharray="2 8" opacity=".54"/>
    <circle cx="260" cy="260" r="213" stroke-width="1.8"/>
    <g class="cap-dial">${count(90,i=>`<path transform="rotate(${4*i} 260 260)" d="M260 44v${i%5?5:13}"/>`)}</g>
    <g stroke-width=".8" opacity=".6">
      ${count(6,i=>`<g transform="rotate(${60*i} 260 260)">
        <ellipse cx="260" cy="174" rx="67" ry="112" />
        <path d="M260 57 362 260 260 463 158 260Z" opacity=".45"/>
        <path d="M260 37 266 49 260 61 254 49Z" fill="#302221" stroke-width="1.5"/>
      </g>`)}
    </g>
    <g stroke="url(#cap-gilt)" stroke-width="1.1">
      ${count(3,i=>`<g transform="rotate(${120*i} 260 260)"><use href="#cap-spoke"/>
        <path d="M260 76A184 184 0 0 1 419.35 352" stroke-width="1.6"/>
        <path d="M260 88A172 172 0 0 1 408.96 346" stroke-dasharray="5 8"/>
        ${[127,153,181].map(y=>`<circle cx="260" cy="${y}" r="5.5" fill="#1b2532" stroke-width="2"/><circle cx="260" cy="${y}" r="2" fill="#fff8db"/>`).join("")}
      </g>`)}
    </g>
    <g class="cap-orbit">
      ${count(15,i=>`<g transform="rotate(${24*i} 260 260) translate(260 76)"><circle r="${i%5?6:8}" fill="#110f18" stroke-width="2"/><use href="#cap-star" transform="scale(.68)" fill="#fff4bb" stroke="none"/></g>`)}
      ${count(6,i=>`<g transform="rotate(${60*i+30} 260 260) translate(260 25)"><use href="#cap-star" fill="#dec47e" stroke="none"/></g>`)}
    </g>
    <circle cx="260" cy="260" r="72" stroke-width="1.2" stroke-dasharray="16 5 8 5"/>
    <circle cx="260" cy="260" r="66" stroke-width=".6"/>
  </svg>`;

  function mentorArt(id,art) {
    return id === teacher ? "./src/assets/lobby/zhang-jie-train.webp" :
      portraits.includes(id) ? "./src/assets/lobby/" + id + ".webp" : art.characterArt(id);
  }

  function skillImage(id,art) {
    return art.signatureArt(mentors.get(id).signatureCardId);
  }

  function itemArt(path, fallback) {
    const key = path?.match(/generated\/(.+)\.(?:webp|png)$/)?.[1];
    return (key && global.MainGodArt?.path(key)) || path || fallback;
  }

  function mount(root, state, {art,escapeHtml:h,audio,commit,page,previewMutation}) {
    if (!root) return;
    const legendArt=global.MainGodLegend;
    legendArt.bind(root);
    const now = selected(state);
    const active = describe(state,now);
    const org = origin(state);
    const items = equipped(state);
    const party = new Set(state.party.map(x => x.id));
    const owned = new Set(state.playerGrowth.mutations);
    const tags = new Set(state.playerGrowth.purchasedTags);
    const portrait = id => mentorArt(id,art);
    const sigil = id => skillImage(id,art);
    const knownMentors = [...mentors.values()].filter(member=>known(state,member.id));
    let pick = {...now,personalityId:now.personalityId || "calm"};
    let layer = active.ready ? 2 : 1;
    let exampleIndex = -1;
    if (previewMutation && core.customMutationsById[previewMutation]) {
      const saved = fusion?.byId(getTraining(state).trackingStar);
      if (saved?.mutationId===previewMutation) selectStar(saved);
      else {
        pick.mutationId = previewMutation;
        exampleIndex = now.mutationId === previewMutation ? -1 : null;
        layer = 2;
      }
    }
    let lesson, dialog, returnFocus;
    const sound = (key = "card.turn") => audio?.play(key,{gain:.73});

    function recommend() {
      const sample = examples.find(entry => entry.mentorId === pick.mentorId) || examples[0];
      return {...pick, mutationId:pick.mutationId || tracking(state)?.mutation.id || sample.mutationId, gearType:pick.gearType || sample.gearType};
    }

    function setGear(entry) {
      pick.gearId = entry?.instanceId || "";
      pick.gearType = entry?.equipmentId || "";
      pick.upgraded = !!entry?.upgraded;
    }

    function selectStar(star) {
      pick.mentorId = star.mentorId;
      pick.mutationId = star.mutationId;
      const item = state.equipmentInventory.find(t=>t.equipmentId===star.gearType);
      setGear(items.find(t=>t.equipmentId===star.gearType) || {equipmentId:star.gearType,upgraded:item?.upgraded});
      exampleIndex = null;
      layer = 2;
    }

    function starNote(d) {
      const star = d.star;
      if (!star) return "";
      const found = getTraining(state).discovered?.includes(star.id);
      return `<div class="cap-star-note">
        <b>${h(star.name)}　<small>№ ${star.id}　${h(star.family)} ・ ${found?"已收藏":"實戰打出即可收藏"}</small></b>
        <span>${h(star.text)}</span>
      </div>`;
    }

    function propose(index) {
      exampleIndex = index;
      if (index < 0) {
        pick = {...now,personalityId:now.personalityId || "calm"};
        layer = active.ready ? 2 : 1;
      } else {
        const sample = examples[index];
        Object.assign(pick,sample);
        const ownedItem = state.equipmentInventory.find(t=>t.equipmentId===sample.gearType);
        setGear(items.find(t => t.equipmentId === sample.gearType) || {equipmentId:sample.gearType,upgraded:ownedItem?.upgraded});
        layer = 2;
      }
      paint(`[data-cap-example="${index}"]`);
      revealPreview();
    }

    function revealPreview() {
      if (!global.matchMedia("(max-width:640px)").matches) return;
      root.querySelector(".cap-preview")?.scrollIntoView({block:"start",behavior:"instant"});
    }

    function restrictions() {
      const view = describe(state,pick);
      const missing = [];
      if (!view.entry) missing.push(!org ? "選擇隊長性格" : "補回性格牌");
      if (!view.learned) missing.push((party.has(view.mentor.id) ? "打出一次" : "招募並打出") + view.mentorName + "的專屬牌");
      if (view.mutation && !owned.has(view.mutation.id)) {
        missing.push("植入" + view.mutation.requiredTags.filter(id=>!tags.has(id)).map(id=>core.customTagsById[id].name).join("和"));
      }
      if (view.gear && !pick.gearId) missing.push("裝上" + view.gear.name);
      return missing;
    }

    function chart(d) {
      const chartNode = (key,label,src,name,lit) => `<button class="cap-node cap-${key}${lit?" is-lit":""}" data-cap-open="${key}" aria-label="${label}，${h(name)}">
        <span class="cap-stone"><img src="${src}" alt=""></span><span class="cap-plate"><small>${label}</small><b>${h(name)}</b></span>
      </button>`;
      return `<div class="cap-chart">
        ${diagram}
        <button data-cap-open="origin" class="cap-core" aria-label="隊長性格，${h(d.student.name)}"><span></span><b>${h(d.student.name)}</b></button>
        ${chartNode("mentor",d.learned?"傳授技法":"技法預覽",sigil(d.mentor.id),d.skill.name,d.learned)}
        ${chartNode("blood",owned.has(d.mutation.id)?"雙標籤變異":"變異預覽",itemArt(d.mutation.art),d.mutation.name,owned.has(d.mutation.id))}
        ${chartNode("gear",pick.gearId?"支援裝備":"裝備預覽",art.equipmentArt(d.gear.id),d.gear.name,!!pick.gearId)}
        ${d.mutation.requiredTags.map((id,i)=>{
          const tag = core.customTagsById[id];
          return `<button class="cap-tag tag-${i}${tags.has(id)?" is-lit":""}" data-cap-open="blood" title="${h(tag.name)}" aria-label="${h(tag.name)}，${tags.has(id)?"已植入":"未植入"}">
            <span class="cap-stone"><img src="${itemArt(tag.art)}" alt=""></span></button>`;
        }).join("")}
      </div>`;
    }

    function preview(d) {
      const legend = layer === 2;
      const shown = layer === 0 ? d.base : evolve(d.base,{mentorId:d.mentor.id,mastered:d.mastered,legend,
        mutationId:d.mutation.id,gearType:d.gear.id,upgraded:pick.upgraded});
      const effects = layer === 0 ? core.cardEffectText(shown) : layer === 1 ? d.skill.text : d.star?.hint || d.recipe.text + "，" + d.modifier.text;
      return `<section class="cap-preview" aria-label="比較卡牌效果">
        <div class="cap-tabs">${["原牌","隊長技","傳奇"].map((title,i)=>`<button data-cap-layer="${i}" aria-pressed="${layer===i}">${title}</button>`).join("")}</div>
        <button class="cap-face cap-tier-${layer}" data-cap-open="origin" aria-label="查看完整牌面，${h(layer===1?d.skill.name:shown.name)}，${shown.cost} 能量">
          ${legendArt.print(d,art,{tier:layer,card:shown})}
        </button>
        <div class="cap-face-note">${h(effects)}${legend?`<em>代價　${h(d.modifier.price)}</em>`:""}</div>
        <button class="cap-more" data-cap-open="origin">完整牌面 <span>＋</span></button>
      </section>`;
    }

    function paint(refocus) {
      const d = describe(state,recommend());
      const draft = describe(state,pick);
      const same = pick.mentorId===now.mentorId && pick.gearId===now.gearId && pick.gearType===now.gearType && pick.mutationId===now.mutationId;
      const missing = restrictions();
      const installItem = installable(state,pick);
      const save = !same && (!missing.length || installItem);
      const outlook = !pick.mutationId || !pick.gearType || !!missing.length;
      const title = !draft.entry ? "補領性格牌" : installItem ? "裝備並套用" : save ? "套用配置" : outlook ? "解鎖條件" : "查看配方";
      const caption = [d.mutation.requiredTags.map(id=>core.customTagsById[id].name).join(" ＋ "),d.recipe.trigger];
      const support = d.learned && draft.entry && layer===1;
      const intro = support ? "每戰首次打出「"+d.base.name+"」，發動"+d.mentorName+"的「"+d.technique+"」。" :
        installItem ? "材料已齊。選擇支援槽並確認即可啟用。" :
        outlook ? (missing[0] || (!pick.mutationId ? "尚未啟用變異" : "尚未裝備支援裝備"))+"。試打時可借用。" :
        "每戰限一次。提早打出性格牌，只發動隊長技。";
      root.innerHTML = `<section class="captain-lab" data-route="${gearKind(d.gear)}" data-star="${d.star?.id || ""}">
        <div class="cap-stage">
          <section class="cap-mentor-art ${portraits.includes(d.mentor.id)?"cutout":""}">
            <img src="${portrait(d.mentor.id)}" alt="">
            <span class="cap-kicker"><i></i> 隊長　${h(state.playerProfile?.name || "輪迴者")} <small>不佔出戰位</small></span>
            <div class="cap-mentor-copy">
              <small>${d.mastered?"血統精通":d.learned?"已習得":party.has(d.mentor.id)?"尚未習得":"尚未招募"}　／　${h(d.mentor.role)}</small>
              <h2>${h(d.mentorName)}</h2>
              <p><b>${h(d.technique)}</b>${h(d.skill.text)}</p>
              <button class="cap-change" data-cap-open="mentor">更換傳授者 <span>${knownMentors.length} 人可用　›</span></button>
            </div>
          </section>
          <div class="cap-mid">
            ${chart(d)}
            <div class="cap-reading" aria-live="polite">
              <small>${outlook?"傳奇預覽":same?"已啟用":"試配中"}　／　${h(caption[0])}</small>
              <button class="cap-open-face" data-cap-open="origin"><strong>${h(caption[1])} <span>→</span> ${h(d.legendName)} <i>›</i></strong></button>
              <p>${h(intro)}</p>
            </div>
          </div>
          ${preview(d)}
        </div>
        <footer class="cap-actionbar">
          <div class="cap-examples" aria-label="快速試配">
            ${[-1,0,1,2].map((i)=>`<button data-cap-example="${i}" aria-pressed="${exampleIndex===i}">${i<0?"現用配置":h(mentors.get(examples[i].mentorId).name)}</button>`).join("")}
            ${global.MainGodAtlas?.open && fusion?.list.length ? `<button data-cap-open="atlas"><span aria-hidden="true">✦</span> 融合星圖</button>` : ""}
          </div>
          <div class="cap-actions">
            <button data-cap-open="${!draft.entry?"origin":save?"apply":"recipe"}">${title}</button>
            <button class="cap-primary" data-cap-open="trial"><span>試打連招</span> <b>›</b></button>
          </div>
        </footer>
      </section>`;
      if (refocus) root.querySelector(refocus)?.focus({preventScroll:true});
    }

    function choiceList(kind,d) {
      const card = (id,title,src,badge,info,chosen,extra="") => `<button class="cap-choice" data-cap-value="${h(id)}" aria-pressed="${chosen}">
        <img src="${src}" loading="lazy" alt=""><span><b>${h(title)}</b><small>${h(badge)}</small><span>${h(info)}</span>
        ${extra?`<span class="cap-note">${h(extra)}</span>`:""}</span></button>`;
      const list = [];
      if (kind === "mentor") {
        const featured = new Set([teacher,...portraits,...knownMentors.map(t=>t.id),...party]);
        const rank = id => known(state,id) ? 0 : party.has(id) ? 1 : featured.has(id) ? 2 : 3;
        for (const m of [...mentors.values()].sort((a,b)=>rank(a.id)-rank(b.id))) {
          const mastered = state.permanentUpgrades.bloodlines.includes(m.id);
          const skill = technique(m.id,mastered);
          const status = mastered ? "血統精通" : known(state,m.id) ? "已習得" : party.has(m.id) ? "使用一次專屬牌" : "未招募";
          list.push(card(m.id,m.name,portrait(m.id),skill.category+"型 ・ "+status,skill.name+"　"+skill.text,pick.mentorId===m.id,(m.faction || m.role)+" ・ "+core.cardsById[m.signatureCardId].name));
        }
      } else if (kind === "blood") {
        const rank = m => owned.has(m.id) ? -3 : -m.requiredTags.filter(id=>tags.has(id)).length;
        for (const m of [...data.customMutations].sort((a,b)=>rank(a)-rank(b))) {
          const recipe = mutations[triggerKind(m)];
          const names = m.requiredTags.map(id=>(tags.has(id)?"✓ ":"")+core.customTagsById[id].name).join(" ＋ ");
          list.push(card(m.id,m.name,itemArt(m.art),recipe.name+"型 ・ "+(owned.has(m.id)?"已解鎖":"預覽"),names,pick.mutationId===m.id,recipe.trigger+" ・ "+recipe.text));
        }
      } else {
        const candidates = new Set([...items.map(t=>t.equipmentId),...state.equipmentInventory.map(t=>t.equipmentId),...examples.map(t=>t.gearType)]);
        for (const type of candidates) {
          const item = items.find(entry=>entry.equipmentId===type);
          const inventory = state.equipmentInventory.find(entry=>entry.equipmentId===type);
          const info = core.equipmentById[type];
          const modifier = gearEffect(gearKind(info),inventory?.upgraded,d.base.exhaust);
          list.push(card(type,info.name+(inventory?.upgraded ? "+" : ""),art.equipmentArt(type),item?"已支援":inventory?"未配置":"預覽",
            modifier.name+" ・ "+modifier.text,pick.gearType===type,"代價　"+modifier.price));
        }
      }
      const help = {
        mentor:"打出某隊員的專屬牌一次即可學會技法。解鎖該隊員的血統，也會直接習得並精通。每次只能帶一門技法。",
        blood:"植入指定兩個標籤即可解鎖變異。只需選中變異，兩個普通血統槽仍可自由配置。",
        gear:"從兩件支援裝備中選一件決定傳奇效果和代價。另一件仍保留原有能力。"
      };
      return `<p class="cap-help">${help[kind]}</p>
        ${list.length>6 ? `<input class="cap-search" type="search" placeholder="搜尋名稱或效果" aria-label="搜尋名稱或效果">` : ""}
        <div class="cap-options" data-cap-picker="${kind}">${list.join("")}</div>
        ${kind!=="mentor"?`<button class="cap-link" data-cap-page="${kind==="blood"?"tags":"support"}">前往${kind==="blood"?"血統植入":"支援配置"}　›</button>`:""}`;
    }

    function originInfo(d) {
      const originBase = d.base;
      const normal = evolve(originBase,{mentorId:d.mentor.id,mastered:d.mastered});
      const final = evolve(originBase,{mentorId:d.mentor.id,mastered:d.mastered,legend:true,mutationId:d.mutation.id,gearType:d.gear.id,upgraded:pick.upgraded});
      const equippedSkill = active.prepared && d.mentor.id===now.mentorId;
      const equippedLegend = equippedSkill && active.ready && d.mutation.id===now.mutationId && d.gear.id===now.gearType;
      const levels = ["性格原牌",equippedSkill?"隊長支援・已啟用":"隊長支援・預覽",equippedLegend?"傳奇異化・已啟用":"傳奇異化・預覽"];
      return `<p class="cap-help">每戰首次打出「${h(originBase.name)}」會發動已配置的隊長技。${equippedLegend?"":"傳奇需套用「"+h(d.mutation.name)+"」與「"+h(d.gear.name)+"」。"}${d.trigger}，性格牌會翻成傳奇並留在手上，直到打出。升級保留。</p>
        <div class="cap-compare">${[originBase,normal,final].map((card,i)=>`<article>
          <button data-cap-inspect="${i}" aria-label="放大牌面，${h(i===1?d.skill.name:card.name)}">
            ${legendArt.print(d,art,{tier:i,card})}
          </button>
          <div><small>${levels[i]}　／　${card.cost} 能量</small><b>${h(i===1?d.skill.name:card.name)}</b>
          ${h(core.cardEffectText(card))}</div>
        </article>`).join("")}</div>
        ${!org ? `<label class="cap-select">此存檔尚未建立性格，選定後固定。
          <select data-cap-legacy>${data.playerPersonalities.map(p=>`<option value="${p.id}" ${p.id===pick.personalityId?"selected":""}>${h(p.name)} ・ ${h(core.cardsById[p.cardId].name)}</option>`).join("")}</select>
        </label>` : ""}
        ${!d.entry ? `<button class="cap-primary" data-cap-do="restore">免費補領「${h(originBase.name)}」</button>` : ""}
        ${starNote(d)}
        <p class="cap-help">傳奇追加　${h(d.recipe.text)}、${h(d.modifier.text)}。代價　${h(d.modifier.price)}。</p>`;
    }

    function recipeInfo(d,apply) {
      const requirement = restrictions();
      const watch = tracking(state);
      const pin = watch?.mutation.id === d.mutation.id && (!d.star || d.star.id===getTraining(state).trackingStar);
      const ownedGear = state.equipmentInventory.some(t=>t.equipmentId===d.gear.id);
      const sale = Object.values(core.shopById).find(t=>t.kind==="equipment" && t.itemId===d.gear.id);
      const gearSource = pick.gearId ? "已在支援槽" : ownedGear ? "已持有，請放入支援槽" :
        sale ? "強化商店 "+core.discountedShopRewardPointCost(state,sale.rewardPointCost)+" 點"+(sale.sideStoryCost?" ＋ "+sale.sideStoryCost+" 支線":"") : "從副本裝備獎勵取得";
      const installItem = apply && installable(state,pick);
      const owner = installItem && Object.keys(state.equipped).find(id=>state.equipped[id]===installItem.instanceId);
      const transfer = owner ? "確認時會從"+(core.charactersById[owner]?.name || "隊員")+"卸下「"+d.gear.name+"」。" : "";
      const chooseSlot = installItem ? `<label class="cap-select">${h(transfer)}被替換的裝備會退回庫存。
        <select data-cap-slot required aria-label="選擇支援裝備槽">
          <option value="" disabled selected>請選擇支援槽</option>
          ${[0,1].map(i=>{
            const id = state.playerGrowth.supportEquipmentIds[i];
            const current = state.equipmentInventory.find(t=>t.instanceId===id);
            const text = current ? "替換「"+core.equipmentById[current.equipmentId].name+(current.upgraded?"+":"")+"」" : "空槽";
            return `<option value="${i}">支援 ${i+1}　${h(text)}</option>`;
          }).join("")}
        </select>
      </label>` : "";
      const lines = [
        [portrait(d.mentor.id), d.mentor.name+" ・ "+d.skill.name, d.learned ? d.skill.text : "打出一次「"+core.cardsById[d.mentor.signatureCardId].name+"」，或解鎖該隊員血統。"],
        ...(apply && owned.has(d.mutation.id) ? [] : d.mutation.requiredTags).map(id=>{
          const t = core.customTagsById[id];
          const cost = core.customTagCost(t);
          const price = cost.rewardPointCost+" 點"+(cost.sideStoryCost ? " ＋ "+cost.sideStoryCost+" 支線劇情" : "");
          return [itemArt(t.art),t.name+" ・ "+(tags.has(id)?"已植入":price),t.text];
        }),
        [itemArt(d.mutation.art),d.mutation.name+" ・ "+(owned.has(d.mutation.id)?"已解鎖":"尚未解鎖"),d.mutation.text],
        [art.equipmentArt(d.gear.id),d.gear.name+" ・ "+gearSource,d.modifier.text+"，"+d.modifier.price+"。"]
      ];
      return `<p class="cap-help">${h(d.trigger)}，再打出異化後的「${h(d.legendName)}」。每場限一次，提早使用性格牌會消耗這次機會。</p>
        ${starNote(d)}
        <div class="cap-compare">${lines.map(([img,name,text])=>`<div><img src="${img}" alt=""><span><b>${h(name)}</b>${h(text)}</span></div>`).join("")}</div>
        ${requirement.length && !installItem ? `<p class="cap-help">尚需${h(requirement.join("、"))}。</p>` : ""}
        ${apply ? `${installItem ? "" : `<p class="cap-help">套用後會使用${h(d.mentor.name)}的技法${pick.mutationId?"、"+h(d.mutation.name):""}${pick.gearId?"和"+h(d.gear.name):""}。${!pick.mutationId||!pick.gearId?"傳奇仍是預覽，需啟用變異和支援裝備。":""}</p>`}
          ${chooseSlot}
          <button class="cap-primary" data-cap-do="apply" ${installItem?"disabled":""}>確認套用</button>` :
          `${owned.has(d.mutation.id) ? "" : `<p class="cap-help">追蹤不扣點。手動指定刷新每次 ${Number(data.economy?.customTagRefreshCost || 300)} 點，優先列出這兩個標籤，已持有的會略過，其餘隨機。</p>`}
          <div class="cap-actions">
            <button data-cap-page="support">支援配置</button>
            <button data-cap-page="tags">血統植入</button>
            ${!owned.has(d.mutation.id)&&!pin ? `<button class="cap-primary" data-cap-do="track">${watch?"更換追蹤":"追蹤配方"}</button>` : ""}
          </div>`}
        `;
    }

    function trialTarget(s) {
      const foes = core.getLivingEnemies(s);
      const selected = foes.find(t=>t.uid===s.selectedTargetId) || foes[0];
      const {impact} = lesson;
      if (!selected) return "";
      const status = [["block","護甲"],["burn","燃燒"],["poison","中毒"],["weak","虛弱"],["stun","封鎖"]]
        .filter(([key])=>selected[key]>0).map(([key,label])=>label+" "+selected[key]).join("　");
      const intent = core.getEnemyIntent(selected);
      return `<div class="cap-target ${impact?.damage?"hit":""}">
        <img src="${art.enemyArt(selected.enemyId)}" alt="">
        ${impact?.damage ? `<i class="cap-damage" aria-hidden="true">−${impact.damage}</i>` : ""}
        <div><b>${h(selected.name)}　${selected.hp} / ${selected.maxHp}</b>
        <div class="cap-health"><i style="width:${selected.hp/selected.maxHp*100}%"></i></div>
        <span>意圖　${h(intent.label)}${intent.amount?" "+intent.amount:""}${status?"　"+status:""}</span></div>
        <strong><small>回合 ${s.turn}</small>能量 ${s.energy}</strong>
      </div>
      ${lesson.pack?`<div class="cap-foes" aria-label="選擇目標">${s.activeEnemies.map((t,i)=>`<button data-cap-target="${h(t.uid)}" aria-pressed="${selected.uid===t.uid}" ${t.hp<=0?"disabled":""}><span>${["左","中","右"][i]}</span> ${h(t.name)}　${t.hp}</button>`).join("")}</div>`:""}
      <div class="cap-allies">${core.getActiveParty(s).map(a=>`<div>
        <b>${h(a.name)}　${a.hp>0?a.hp+" / "+a.maxHp:"倒下"}</b>
        <span>甲 ${a.block}　壓 ${a.stress}${a.evade?"　閃 "+a.evade:""}</span>
      </div>`).join("")}</div>`;
    }

    function freeHand(s) {
      const alive = core.getAliveActiveParty(s);
      const kinds = {attack:"攻擊",support:"支援",guard:"防護",tactic:"戰術"};
      const cards = s.hand.map(item=>{
        const card = core.effectiveCard(item);
        const owner = item.ownerId && alive.find(a=>a.id===item.ownerId);
        const cost = core.getCardCost(s,item);
        const locked = card.unplayable || (item.ownerId && !owner) || cost>s.energy;
        const kept = s.combatFlags.fusion?.keep.includes(item.uid);
        return `<button data-cap-play="${h(item.uid)}" ${locked?"disabled":""} title="${h(card.text)}">
          <img src="${owner?sigil(owner.id):art.skillArt(card.id)}" alt="">
          <span><small>${cost} 能量 ・ ${h(kinds[card.type] || card.type)}${kept?" ・ 保留":""}</small>
          <b>${h(card.name)}</b></span>
        </button>`;
      });
      const flags = s.combatFlags;
      const open = flags.resonance>=core.resonanceLimit && !s.turnStats.burstUsed;
      return `<div class="cap-after">
        <div class="cap-counters"><b>自由出牌</b>手牌 ${s.hand.length}　抽牌堆 ${s.drawPile.length}　棄牌 ${s.discardPile.length}　耗盡 ${s.exhaustedPile.length}　反擊 ${flags.counter || 0}　共鳴 ${flags.resonance || 0}/${core.resonanceLimit}</div>
        <div class="cap-free-hand">${cards.join("") || "手牌已用完，結束回合再抽。"} </div>
        ${open ? `<div class="cap-foes">${core.resonanceActions.map(r=>`<button data-cap-burst="${r.id}" title="${h(r.text)}">${h(r.name)}</button>`).join("")}</div>` : ""}
      </div>`;
    }

    function trialView() {
      const {battle:s,build:d,sequence,impact,pack} = lesson;
      const done = s.screen!=="combat";
      const free = lesson.step===sequence.length;
      const rows = sequence.map(id=>s.hand.find(t=>t.cardId===id));
      const next = rows[lesson.step] && core.effectiveCard(rows[lesson.step]);
      const intro = done ? (s.practice.last?.won?"演練勝利":"演練結束") : free ? "已完成連招" : next?.legend ? "傳奇已入手" : d.trigger;
      const current = s.combatFlags.fusion;
      const status = current && fusion.status(s);
      const sign = n=>n>0?"+"+n:n;
      const report = impact ? [
        impact.damage && "傷害 "+impact.damage, impact.hp && "全隊生命 "+sign(impact.hp),
        impact.block && "總護甲 "+sign(impact.block), impact.counter && "反擊 "+sign(impact.counter),
        impact.stress && "全隊壓力 "+sign(impact.stress), impact.energy && "能量 "+sign(impact.energy)
      ].filter(Boolean).join("　") : "";
      const event = impact?.message;
      const charge = !free && !done;
      return `${charge?`<p class="cap-help">獨立演練　／　借用${h(d.mentorName)}的技法、${h(d.mutationName)}及${h(d.gearName)}。${d.star?"另借兩張手牌和一組演練牌堆。":""}固定起手，退出不影響存檔。</p>`:""}
        ${!done?trialTarget(s):""}
        <p class="cap-guide" aria-live="polite">${h(intro)}${charge?`　·　打出「${h(next.name)}」`:status&&status!=="已發動"&&!done?"　·　"+h(status):""}</p>
        ${charge?`<div class="cap-sequence">${sequence.map((id,i)=>{
          const instance = rows[i];
          const card = i<lesson.step ? lesson.used[i] : core.effectiveCard(instance);
          const cost = i<lesson.step ? lesson.costs[i] : core.getCardCost(s,instance);
          return `<button data-cap-step="${i}" ${i!==lesson.step?"disabled":""} class="${card.legend?"flipped ":""}${i<lesson.step?"done":""}" aria-label="${h(card.name)}，${i<lesson.step?"已打出":cost+" 能量"}">
            ${legendArt.print(d,art,{tier:card.legend?2:card.captain?1:0,card,cost})}
            <small>${i<lesson.step?"已打出":i===lesson.step?"打出 ・ "+cost+" 能量":"待命"}</small>
          </button>`;
        }).join("")}</div>`:""}
        ${charge||done||impact?`<div class="cap-report ${impact?.legend?"cap-impact":""}" aria-live="polite">
          ${impact?.legend?`<img src="${h(sigil(d.mentor.id))}" alt="">`:""}
          ${done?`<p>${s.turn} 回合 ・ 共 ${s.run.stats.damage} 傷害 ・ 存活 ${core.getAliveActiveParty(s).length} 人</p>`:
            charge?`<p>${h(core.cardEffectText(next))}</p>`:""}
          ${impact ? `<strong>${h(impact.label)}　${h(report)}</strong>` : ""}
          ${event&&event!==status?`<p>${h(event)}</p>`:""}
        </div>`:""}
        ${free&&!done?freeHand(s):""}
        <div class="cap-actions cap-trial-buttons">
          <button data-cap-do="dismiss">返回星盤</button>
          <button data-cap-do="pack">改試${pack?"單體":"群敵"}</button>
          <button class="${free&&!done?"":"cap-primary"}" data-cap-open="trial">重新試打</button>
          ${free&&!done?`<button class="cap-primary" data-cap-do="turn">結束回合</button>`:""}
        </div>
        ${starNote(d)}
        ${free&&!d.star?`<p class="cap-help">本戰不會再異化。${lesson.used.at(-1)?.exhaust?"性格牌已耗盡。":"下次抽到性格牌時會回復原牌。"}</p>`:""}`;
    }

    function redrawLesson(selector) {
      const area = dialog.querySelector(".cap-content");
      area.innerHTML = trialView();
      area.scrollTop = 0;
      const focus = area.querySelector(selector) || area.querySelector('[data-cap-do="dismiss"]');
      focus?.focus({preventScroll:true});
    }

    function recordLesson(next,label,legend=false) {
      const s = lesson.battle;
      const total = (t,key)=>core.getActiveParty(t).reduce((n,m)=>n+m[key],0);
      const newNote = next.combatFlags.fusion?.serial!==s.combatFlags.fusion?.serial;
      lesson.impact = {
        label,legend,damage:next.run.stats.damage-s.run.stats.damage,
        hp:total(next,"hp")-total(s,"hp"),block:total(next,"block")-total(s,"block"),
        stress:total(next,"stress")-total(s,"stress"),energy:next.energy-s.energy,
        counter:(next.combatFlags.counter||0)-(s.combatFlags.counter||0),
        message:newNote?next.combatFlags.fusion?.last:""
      };
      lesson.battle = next;
      redrawLesson('[data-cap-step]:enabled,[data-cap-play]:enabled,[data-cap-do="turn"]');
    }

    function playStep(index,uid) {
      if (!lesson || lesson.battle.screen!=="combat") return;
      const s = lesson.battle;
      const free = lesson.step===lesson.sequence.length;
      if (free ? !uid : index!==lesson.step) return;
      const instance = s.hand.find(item=>free?item.uid===uid:item.cardId===lesson.sequence[index]);
      if (!instance) return;
      const next = core.playCard(s,instance.uid,s.selectedTargetId);
      if (next.run.stats.cards===s.run.stats.cards) return;
      const card = core.effectiveCard(instance);
      if (!free) {
        lesson.used.push(card);
        lesson.costs.push(core.getCardCost(s,instance));
        lesson.step++;
      }
      sound(card.legend ? "hub.growth" : "card.turn");
      recordLesson(next,card.name,card.legend);
    }
    function show(kind,pack=lesson?.pack || false) {
      const d = describe(state,recommend());
      const titles = {mentor:"傳授技法",blood:"變異血統",gear:"支援裝備",origin:"性格牌異化",recipe:"異化配方",apply:"確認配置",trial:"異化演練"};
      if (!titles[kind]) return;
      if (kind === "trial") lesson = {...trial(state,recommend(),{pack}),pack,step:0,costs:[],used:[],impact:null};
      const content = kind === "trial" ? trialView() : kind === "origin" ? originInfo(d) :
        ["recipe","apply"].includes(kind) ? recipeInfo(d,kind==="apply") : choiceList(kind,d);
      if (!dialog) {
        returnFocus = document.activeElement;
        dialog = document.createElement("dialog");
        dialog.className = "cap-dialog";
        dialog.setAttribute("aria-labelledby","cap-modal-title");
        root.appendChild(dialog);
        dialog.oncancel = e=>{e.preventDefault();dismiss();};
        dialog.onkeydown = e=>e.stopPropagation();
        dialog.oninput = e=>{
          if (!e.target.matches(".cap-search")) return;
          const query = e.target.value.trim().toLowerCase();
          dialog.querySelectorAll(".cap-choice").forEach(item=>{item.hidden=!item.textContent.toLowerCase().includes(query);});
        };
        dialog.onchange = e=>{
          if (e.target.matches("[data-cap-slot]")) {
            const apply = dialog.querySelector('[data-cap-do="apply"]');
            apply.disabled = !["0","1"].includes(e.target.value);
            apply.scrollIntoView({block:"nearest"});
            return;
          }
          if (!e.target.matches("[data-cap-legacy]") || org) return;
          pick.personalityId = e.target.value;
          show("origin");
          dialog.querySelector("[data-cap-legacy]")?.focus();
        };
      }
      dialog.dataset.kind=kind;
      dialog.innerHTML = `<header><h3 id="cap-modal-title">${titles[kind]}</h3><button data-cap-do="dismiss" aria-label="關閉">×</button></header><div class="cap-content">${content}</div>`;
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('[data-cap-step="0"]')?.focus({preventScroll:true});
    }

    function dismiss() {
      if (!dialog) return;
      dialog.close();
      dialog.remove();
      dialog = null;
      lesson = null;
      returnFocus?.focus({preventScroll:true});
    }
    root.onclick = e=>{
      if (e.target === dialog) return dismiss();
      const button = e.target.closest("button");
      if (!button || button.disabled || !root.contains(button) || !button.closest(".captain-lab,.cap-dialog")) return;
      const key = button.dataset;
      if (key.capInspect!==undefined) return legendArt.inspect(describe(state,recommend()),art,Number(key.capInspect),pick.upgraded);
      if (key.capStep) return playStep(Number(key.capStep));
      if (key.capPlay) return playStep(null,key.capPlay);
      if (lesson && key.capTarget) {
        lesson.battle = core.selectTarget(lesson.battle,key.capTarget);
        lesson.impact = null;
        sound();
        return redrawLesson('[data-cap-target][aria-pressed="true"]');
      }
      if (lesson && key.capDo==="pack") {
        sound();
        return show("trial",!lesson.pack);
      }
      if (lesson && key.capDo==="turn") {
        sound();
        return recordLesson(core.endPlayerTurn(lesson.battle),"敵方行動");
      }
      if (lesson && key.capBurst) {
        const burst = core.resonanceActions.find(t=>t.id===key.capBurst);
        sound();
        return recordLesson(core.useResonance(lesson.battle,burst.id),burst.name);
      }
      if (key.capDo==="dismiss") return dismiss();
      if (key.capPage) {
        dismiss();
        page(key.capPage);
        return;
      }
      if (key.capDo==="track") {
        const outfit = recommend();
        const next = track(state,outfit.mutationId,fusion?.match(outfit)?.id);
        dismiss();
        sound();
        commit(next,"tags");
        return;
      }
      if (key.capDo==="apply" || key.capDo==="restore") {
        const slot = dialog.querySelector("[data-cap-slot]");
        if (slot && slot.value==="") return;
        const next = key.capDo==="restore" ? recover(state,pick.personalityId) :
          slot ? install(state,pick,Number(slot.value)) : equip(state,pick);
        dismiss();
        if (next!==state) {
          sound("hub.growth");
          commit(next);
        }
        return;
      }
      sound();
      if (key.capExample) return propose(Number(key.capExample));
      if (key.capOpen==="atlas") {
        global.MainGodAtlas.open(root,state,star=>{
          if (!star || !fusion?.match(star)) return;
          selectStar(star);
          paint('[data-cap-open="atlas"]');
          revealPreview();
          sound("hub.growth");
        },art,recommend());
        return;
      }
      if (key.capOpen) return show(key.capOpen);
      if (key.capLayer) {
        layer = Number(key.capLayer);
        return paint(`[data-cap-layer="${layer}"]`);
      }
      if (key.capValue) {
        const id = key.capValue;
        const kind = button.closest("[data-cap-picker]").dataset.capPicker;
        if (kind === "mentor") pick.mentorId = id;
        if (kind === "blood") pick.mutationId = id;
        if (kind === "gear") {
          const item = state.equipmentInventory.find(t=>t.equipmentId===id);
          setGear(items.find(t=>t.equipmentId===id) || {equipmentId:id,upgraded:item?.upgraded});
        }
        exampleIndex = null;
        layer = kind==="mentor" && (!pick.mutationId || !pick.gearType) ? 1 : 2;
        dismiss();
        paint(`[data-cap-open="${kind}"]`);
      }
    };
    paint();
  }

  function battleHint(state,h) {
    const flags = state.combatFlags?.captain;
    const detail = (star,text) => `<details class="cap-battle-star">
      <summary><span>${h(text)}</span></summary>
      <div><b>№ ${star.id}　${h(star.family)} ・ ${h(star.name)}</b>${h(star.text)}</div>
    </details>`;
    const current = state.combatFlags?.fusion;
    const active = current && fusion?.byId(current.id);
    if (active) {
      const message = fusion.status(state);
      return detail(active,active.name+"　"+message);
    }
    if (!flags && state.run?.scenarioId === "tutorial" && state.playerProfile) {
      const student = origin(state);
      const card = core.cardsById[student?.cardId];
      if (card) return `<span class="captain-call starter">隊長 ${h(state.playerProfile.name)}　${h(student.name)}・${h(card.name)}</span>`;
    }
    if (!flags) return "";
    if (flags.spent) return `<span class="captain-call spent">隊長支援　已使用</span>`;
    const item = [...state.hand,...state.drawPile,...state.discardPile].find(t=>t.uid===flags.uid);
    if (!item?.captain) return "";
    const card = core.effectiveCard(item);
    const mutation = core.customMutationsById[item.captain.mutationId];
    const skill = technique(card.mentorId,item.captain.mastered);
    const star = fusion?.match(item.captain);
    const text = flags.charged ? (star?"融合　":"傳奇　")+card.name+"・"+card.captainPrice :
      star ? mutations[triggerKind(mutation)].trigger+"　→　"+star.name :
      mutation ? mutations[triggerKind(mutation)].trigger+"　→　"+card.name+"異化" : "隊長　"+card.name+"・"+skill.name;
    if (star) return detail(star,text);
    return `<span role="status" class="captain-call ${flags.charged?"charged":""}" title="${h(text)}">${h(text)}</span>`;
  }

  function showCombatChanges(app,rail,before,after) {
    const flags = after.combatFlags?.captain;
    if (flags?.charged && !before.combatFlags?.captain?.charged && !flags.spent && rail) {
      const card = rail.querySelector('[data-captain-skill="legend"]');
      if (card) {
        card.classList.add("cap-fused");
        const frame = rail.getBoundingClientRect();
        const bounds = card.getBoundingClientRect();
        if (bounds.left<frame.left || bounds.right>frame.right) {
          rail.scrollLeft += bounds.left - frame.left - (frame.width-bounds.width)/2;
        }
      }
    }
    const current = after.combatFlags?.fusion;
    const star = current && fusion?.byId(current.id);
    const lines = [];
    if (star && current.serial!==before.combatFlags?.fusion?.serial) {
      const first = !before.combatFlags?.fusion;
      const label = (current.newDiscovery?"新收藏　":"星圖融合　")+star.family+"　№ "+star.id+" ・ "+star.name;
      lines.push(first ? label : current.last);
    }
    const learned = getTraining(after).lessons;
    const mentor = learned?.length && learned.length!==getTraining(before).lessons?.length && mentors.get(learned.at(-1));
    if (mentor) lines.push("隊長習得　" + mentor.name + "・" + technique(mentor.id).name);
    const host = app.querySelector(".combat-status-bar");
    if (!lines.length || !host) return;
    const message = document.createElement("span");
    message.className = "cap-learned";
    message.setAttribute("role","status");
    message.textContent = lines.join("　／　");
    host.append(message);
    global.setTimeout(()=>message.remove(),2300);
  }
  global.MainGodCaptain = { describe, selected, known, origin, equip, install, recover, prepare, evolve, learn, afterPlay, trial, examples,
    track, tracking, refreshTracked, trackingPanel, mount, battleHint, showCombatChanges };
})(globalThis);
