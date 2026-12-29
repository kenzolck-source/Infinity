import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

export function verifyExpedition({ core, data, createCreatedPlayerState, createCompletedTutorialState, finishScenario, winCombat, addCharacter }) {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const script of ["game-art", "game-effects", "game-journal", "lobby-film", "game-lobby", "game-route", "game-crossing", "signature"]) {
    const index = html.indexOf(`./src/${script}.js`);
    assert.ok(index > 0 && index < html.indexOf("./src/game-ui.js"));
  }
  for (const [key, file] of Object.entries(globalThis.MainGodArt.illustrations)) {
    assert.equal(globalThis.MainGodArt.path(key), `./src/assets/generated/${file}.png`);
    assert.ok(existsSync(new URL("../src/assets/generated/" + file + ".png", import.meta.url)), key);
  }

  for (const name of ["chu-xuan", "zheng-zha", "zhan-lan", "zero", "platform", "threshold", "carriage", "steel-room",
    "strategist-calculation", "blood-awakening", "sniper-line", "mental-link"]) {
    const bytes = readFileSync(new URL("../src/assets/lobby/" + name + ".webp", import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", name);
  }
  for (const shot of ["idle", "reply"]) {
    const bytes = readFileSync(new URL("../src/assets/lobby/chu-" + shot + ".mp4", import.meta.url));
    assert.equal(bytes.toString("ascii", 4, 8), "ftyp");
    assert.ok(bytes.indexOf("moov") > 0 && bytes.indexOf("moov") < bytes.indexOf("mdat"), "Fast-start lobby film");
  }

  // Winning lines for each trial use only the cards, targets and energy that an unmodified demo deals.
  let demo = core.createPracticeState();
  const original = structuredClone(demo);
  const invitation = core.offerPracticeRecruits(demo);
  const options = invitation.pending.candidates;
  assert.equal(options.length, 3);
  assert.equal(new Set(options).size, 3);
  for (const id of options) {
    assert.ok(!demo.party.some(m=>m.id === id));
    assert.ok(!core.charactersById[id].playerOnly && !core.charactersById[id].tutorialOnly);
    const selected = core.acceptPracticeRecruit(invitation, id);
    assert.equal(selected.party.length, demo.party.length + 1);
    assert.ok(selected.party.some(m=>m.id === id));
    assert.equal(selected.pending, null);
    assert.equal(selected.rewardPoints, demo.rewardPoints);
    assert.equal(selected.sideStories, demo.sideStories);
    assert.equal(core.acceptPracticeRecruit(selected, id), selected);
  }
  assert.equal(core.acceptPracticeRecruit(invitation, "zhang-jie"), invitation);
  const formal = {...demo, practice:null};
  assert.equal(core.offerPracticeRecruits(formal), formal);
  assert.deepEqual(demo, original);
  assert.deepEqual(core.beginScenario(demo, "random-normal"), demo);
  assert.deepEqual(core.startPractice(demo, "invalid"), demo);
  for (const count of ["invalid", 0, -1, 1.5, Infinity]) {
    assert.deepEqual(core.buyCustomStat(demo, "intelligence", count), demo);
  }
  const shot = "player-medic-adrenaline-shot", knife = "player-medic-hemostatic-cut";
  const heal = "player-medic-golden-four-minutes", awaken = "blood-awakening";
  const link = "mental-link", sniper = "sniper-line";
  const solutions = {
    "alien-eggs": [[shot, sniper, knife], [shot, awaken, heal, "pierce", link], [shot, awaken]],
    "alien-praetorian": [[knife, awaken, link], [shot, "pierce", awaken, heal, link], [knife, awaken, heal], [shot, "pierce", awaken]],
    "alien-queen": [[shot, awaken, sniper], [shot, awaken, knife, link, "pierce"], [knife, awaken, heal], [shot, "pierce", sniper, knife]]
  };
  for (const {id} of core.practiceBattles) {
    let battle = core.startPractice(demo, id);
    const hand = battle.hand.map(e => e.cardId);
    for (const [turn, moves] of solutions[id].entries()) {
      if (turn) battle = core.endPlayerTurn(battle);
      for (const step of moves) {
        if (step === "pierce") battle = core.useResonance(battle, step);
        else {
          const entry = battle.hand.find(e => e.cardId === step);
          assert.ok(entry, id + " missing " + step);
          battle = core.playCard(battle, entry.uid);
        }
      }
    }
    assert.equal(battle.screen, "reward");
    assert.equal(battle.practice.last.stars, 3);
    assert.equal(battle.practice.last.turns, solutions[id].length);
    assert.deepEqual(core.claimCombatReward(battle, "skip"), battle, "No campaign prize for a trial.");
    const rematch = core.startPractice(battle, id);
    assert.deepEqual(rematch.hand.map(e => e.cardId), hand);
    assert.ok(core.getActiveParty(rematch).every(e => e.hp === e.maxHp));
    let failed = rematch;
    for (let round = 0; round < 30 && failed.screen === "combat"; round++) failed = core.endPlayerTurn(failed);
    assert.equal(failed.screen, "defeat");
    assert.equal(failed.practice.last.stars, 0);
    assert.deepEqual(core.returnAfterDefeat(failed), failed, "Trials never injure the campaign party.");
    demo = core.practiceHub(failed);
    assert.equal(demo.practice.best[id].stars, 3);
    assert.equal(demo.run, null);
    assert.equal(demo.rewardPoints, 30000);
    assert.equal(demo.sideStories, 12);
    assert.deepEqual(demo.campaign.history, []);
  }

  const card = (cardId, id) => ({ cardId, uid: "chain-" + id, ownerId: null, upgraded: false });
  const tutorial = () => core.chooseStoryOption(createCreatedPlayerState(), "start");
  const reload = state => core.normalizeState(JSON.parse(JSON.stringify(state)));
  const first = tutorial();
  first.hand = ["combat-knife", "combat-knife", "guard-stance", "field-medicine", "combat-knife"].map(card);
  first.drawPile = [card("guard-stance", 5)];
  first.energy = 9;
  first.activeEnemies[0].block = 2;
  const play = state => core.playCard(state, state.hand[0].uid);
  const snapshot = structuredClone(first);
  const a = play(first);
  assert.deepEqual(first, snapshot, "A preview must not consume the card or change the game.");
  assert.equal(a.combatFlags.resonance, 1);
  assert.deepEqual(core.useResonance(a, "pierce"), a, "Not charged yet.");
  assert.equal(core.getActionEvents(a)[0].absorbed, 2);
  assert.equal(core.getActionEvents(a).reduce((sum, e) => sum + (e.enemyUid ? e.loss : 0), 0), a.run.stats.damage);
  assert.deepEqual(core.getActionEvents(reload(a)), [], "Effects must never replay after load.");
  assert.equal(core.playCard(a, "not-in-hand").combatFlags.resonance, 1);
  const b = play(a);
  assert.equal(b.combatFlags.resonance, 1, "Repeated attacks cannot charge twice.");
  const c = play(b);
  assert.equal(c.combatFlags.resonance, 2);
  const carry = core.endPlayerTurn(c);
  assert.equal(carry.combatFlags.resonance, 2);
  assert.equal(core.resonanceGain(carry, "guard"), 1);
  const ready = reload(play(c));
  assert.equal(ready.combatFlags.resonance, 3);
  assert.equal(ready.run.stats.cards, 4);
  assert.equal(play(ready).combatFlags.resonance, 3);
  assert.deepEqual(core.useResonance(ready, "bad-action"), ready);

  for (const base of data.cards.filter(card=>card.upgrade)) {
    const plus = core.effectiveCard({cardId:base.id,upgraded:true});
    assert.doesNotMatch(plus.text, /NaN|undefined|null/, base.id);
    assert.ok(core.upgradeChanges(base,plus).length, `Missing preview for ${base.id}`);
    for (const [key,amount] of Object.entries(base.upgrade)) assert.equal(plus[key],amount,base.id);
    if (base.counterDamage) {
      assert.ok(core.effectiveCard({cardId:base.id}).text.includes("反擊 "+base.counterDamage));
      assert.ok(plus.text.includes("反擊 "+plus.counterDamage));
    }
  }
  const upgradedKnife = core.effectiveCard({cardId:"combat-knife",upgraded:true});
  assert.match(upgradedKnife.text,/傷害 12/);
  assert.doesNotMatch(upgradedKnife.text,/8/);
  const armed = tutorial();
  armed.hand = [card("edgerunners-crew-cover",10)];
  armed.activeEnemies[1].stun = 1;
  const coverPlayed = reload(play(armed));
  assert.equal(coverPlayed.combatFlags.counter,6);
  const riposte = core.endPlayerTurn(coverPlayed);
  const counterHit = core.getActionEvents(riposte).find(e=>e.source==="反擊");
  assert.equal(counterHit.enemyUid,armed.activeEnemies[0].uid);
  assert.equal(counterHit.loss,6);
  assert.equal(riposte.combatFlags.counter,0);
  assert.ok(core.getActionEvents(riposte).some(e=>e.attackerUid===counterHit.enemyUid && e.absorbed && !e.loss));
  core.getAliveActiveParty(coverPlayed)[0].evade = 1;
  const dodge = core.endPlayerTurn(coverPlayed);
  assert.equal(dodge.combatFlags.counter,6,"Evading preserves a pending counter.");
  assert.ok(!core.getActionEvents(dodge).some(e=>e.source==="反擊"));

  const guarded = core.useResonance(ready, "aegis");
  assert.equal(core.getAliveActiveParty(guarded)[0].block, core.getAliveActiveParty(ready)[0].block + 6);
  assert.equal(guarded.combatFlags.resonance, 0);
  assert.equal(guarded.run.stats.bursts, 1);
  assert.equal(play(guarded).combatFlags.resonance, 0, "Cannot recharge after a burst until next turn.");
  assert.deepEqual(core.useResonance(guarded, "surge"), guarded);
  assert.equal(core.resonanceGain(core.endPlayerTurn(guarded), "attack"), 1);

  const surge = core.useResonance(ready, "surge");
  assert.equal(surge.hand.length, ready.hand.length + 1);
  assert.equal(surge.energy, ready.energy + 1);
  const curse = structuredClone(ready);
  Object.assign(core.getAliveActiveParty(curse)[0], { hp:1, block:0, evade:0 });
  curse.drawPile = [card("curse-drain", 9)];
  assert.equal(core.useResonance(curse, "surge").screen, "defeat");

  ready.activeEnemies = [ready.activeEnemies[1]];
  ready.selectedTargetId = ready.activeEnemies[0].uid;
  Object.assign(ready.activeEnemies[0], { block: 99, hp: 20 });
  const hit = core.useResonance(ready, "pierce");
  assert.equal(hit.activeEnemies[0].hp, 8);
  assert.equal(hit.activeEnemies[0].block, 99);
  ready.activeEnemies[0].hp = 3;
  const won = core.useResonance(ready, "pierce");
  assert.equal(won.screen, "story");
  assert.equal(won.run.lastBattle.damage, ready.run.stats.damage + 3, "Do not count overkill.");
  assert.equal(won.run.lastBattle.bursts, 1);
  assert.equal(won.run.stats.battles, 1);

  const lost = tutorial();
  core.getActiveParty(lost)[0].hp = 0;
  const retry = core.returnAfterDefeat(core.endPlayerTurn(lost));
  assert.equal(retry.screen, "story");
  assert.deepEqual(retry.playerProfile, lost.playerProfile);
  assert.equal(retry.campaign.history[0].cleared, false);
  assert.equal(core.chooseStoryOption(retry, "start").run.tutorialStage, 0);

  const recruit = core.beginScenario(createCompletedTutorialState(), "alien");
  const intro = core.chooseRecruit(recruit, recruit.pending.candidates[0]);
  const map = core.continueScenarioIntro(intro);
  const start = (contract = null) => core.chooseMapNode(core.chooseContract(map, contract), map.run.map.layers[0][0].id);
  const standard = start();
  const fan = structuredClone(standard);
  fan.activeEnemies[0].intents = [{ kind:"cleave", label:"橫掃", amount:4 }];
  fan.activeEnemies.slice(1).forEach(foe=>{foe.stun=1;});
  fan.hand = [card("edgerunners-crew-cover",11),card("nioh-guardian-spirit-ward",12)];
  fan.energy = 8;
  const sweeping = core.endPlayerTurn(play(play(fan)));
  const returns = core.getActionEvents(sweeping).filter(e=>e.source==="反擊");
  assert.equal(returns.length,1,"A group attack should only trigger one counter.");
  assert.equal(returns[0].loss,11,"Counters add up before the hit.");

  // Migrated builds auto-fill by default. A manual choice, including an empty slot, takes priority.
  const build = createCompletedTutorialState();
  ["zheng-zha","zhan-lan","zero"].forEach(id=>addCharacter(build,id,true));
  build.playerGrowth.purchasedTags = ["vampire-seed","t-virus-adaptation"];
  const equipped = reload(build);
  const tag = equipped.playerGrowth.activeTagIds[1];
  const clearedTag = core.setCustomActiveTag(equipped,0,"");
  const unplugged = core.setCustomActiveMutation(clearedTag,"");
  unplugged.equipmentInventory.push({instanceId:"test-battery",equipmentId:"tactical-battery",upgraded:false});
  const shifted = core.setCustomSupportEquipment(core.setCustomSupportEquipment(unplugged,0,""),1,"test-battery");
  shifted.rewardPoints = 15000;
  shifted.playerGrowth.stats.intelligence = 90;
  const trained = reload(core.buyCustomStat(shifted,"intelligence",10));
  assert.equal(trained.rewardPoints,5000);
  assert.equal(trained.playerGrowth.stats.intelligence,100);
  assert.equal(core.calculateEnergy(trained),core.calculateEnergy(shifted)+1);
  assert.deepEqual(trained.playerGrowth.activeTagIds,[null,tag]);
  assert.equal(trained.playerGrowth.activeMutationId,null);
  assert.deepEqual(trained.playerGrowth.supportEquipmentIds,[null,"test-battery"]);
  assert.equal(core.setCustomActiveMutation(trained,"blood-virus-core").playerGrowth.activeMutationId,"blood-virus-core");
  assert.equal(core.buyCustomStat(trained,"strength",10).rewardPoints,5000);

  const siege = start("siege");
  const haste = start("haste");
  const night = start("night");
  assert.equal(siege.activeEnemies[0].block, standard.activeEnemies[0].block + 6);
  assert.equal(siege.combatFlags.resonance, 1);
  assert.equal(haste.energy, standard.energy + 1);
  assert.equal(haste.activeEnemies[0].intents[0].amount, Math.ceil(standard.activeEnemies[0].intents[0].amount * 1.25));
  assert.equal(night.hand.length, standard.hand.length + 1);
  assert.equal(core.getAliveActiveParty(night)[0].stress, core.getAliveActiveParty(standard)[0].stress + 12);
  assert.deepEqual(core.chooseContract(haste, "night"), haste);
  const reward = winCombat(structuredClone(haste));
  assert.equal(reward.screen, "reward");
  assert.equal(reward.run.lastBattle.turns, 1);
  assert.deepEqual(core.claimCombatReward(reward, "invalid"), reward);
  const later = core.claimCombatReward(reward, "skip");
  assert.deepEqual(core.chooseContract(later, "siege"), later, "After departure, the contract is locked.");

  const cleared = finishScenario(map);
  assert.equal(cleared.screen, "hub");
  for (const { id } of core.contracts) {
    const result = finishScenario(core.chooseContract(intro, id));
    assert.equal(result.campaign.history[0].contractId, id);
    assert.equal(result.campaign.history[0].cleared, true);
    if (id === "siege") assert.equal(result.rewardPoints, cleared.rewardPoints + 500);
    if (id === "haste") assert.equal(result.sideStories, cleared.sideStories + 1);
    if (id === "night") assert.equal(result.upgradeTokens, cleared.upgradeTokens + 1);
  }

  const fork = structuredClone(map);
  const layer = fork.run.map.layers[0];
  layer.forEach(node => { node.encounterId = layer[0].encounterId; });
  assert.deepEqual(layer.map(node => core.routeApproach(fork.run, node).id), ["normal", "rush", "cover"]);
  const rush = core.chooseMapNode(core.chooseContract(fork, "siege"), layer[1].id);
  assert.equal(rush.combatFlags.resonance, 2);
  assert.equal(rush.activeEnemies[0].block, siege.activeEnemies[0].block + 3);
  const cover = core.chooseMapNode(fork, layer[2].id);
  assert.equal(cover.hand.length, standard.hand.length - 1);
  assert.equal(core.getAliveActiveParty(cover)[0].block, core.getAliveActiveParty(standard)[0].block + 5);

  const downed = structuredClone(standard);
  const fallen = core.getActiveParty(downed)[0];
  fallen.hp = 0;
  for (const version of [4,5,6,7,8]) {
    const restored = reload({ ...downed, version });
    assert.equal(restored.party.find(m => m.id === fallen.id).hp, 0, "Reload must not revive fallen members.");
    assert.deepEqual(restored.hand, downed.hand);
    assert.equal(restored.playerProfile.name, downed.playerProfile.name);
  }
  const saved = reload(standard);
  assert.deepEqual(core.endPlayerTurn(saved), core.endPlayerTurn(structuredClone(saved)), "A saved turn must replay the same targets.");

  const wipe = structuredClone(standard);
  core.getActiveParty(wipe).forEach(member => { member.hp = 0; });
  const defeat = core.endPlayerTurn(wipe);
  defeat.pending.report.fates.forEach((item, index) => { item.fate = ["dead","injured","lost"][index]; });
  const hub = core.returnAfterDefeat(defeat);
  hub.rewardPoints = hub.sideStories = 0;
  assert.equal(core.getActiveParty(hub).length, 0);
  // Simulate a second wipe with the local pool exhausted.
  for (const id of core.scenariosById.alien.recruitmentPool) {
    if (!hub.party.some(m => m.id === id)) {
      addCharacter(hub, id, false);
      Object.assign(hub.party.at(-1), { recoveryStatus: "dead", hp: 0 });
    }
  }
  const emergency = core.beginScenario(reload(hub), "random-normal");
  assert.equal(emergency.screen, "recruit");
  assert.equal(emergency.pending.emergency, true);
  assert.ok(emergency.pending.candidates.every(id => !data.legendaryRecruitmentPool.includes(id)));
  const again = core.chooseRecruit(emergency, emergency.pending.candidates[0]);
  assert.equal(again.screen, "scenario-intro");
  assert.equal(core.getActiveParty(again).length, 3);
  assert.equal(core.needsReinforcements(again), false);
  assert.deepEqual(again.campaign.rescueMissions, hub.campaign.rescueMissions);
  for (const { characterId, fate } of defeat.pending.report.fates) {
    assert.equal(again.party.find(m => m.id === characterId).recoveryStatus, fate);
  }
}
