import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export function verifyCaptain({core,data}) {
  const captain = globalThis.MainGodCaptain;
  const reload = s => core.normalizeState(JSON.parse(JSON.stringify(s)));
  const cards = s => [...s.hand,...s.drawPile,...s.discardPile,...s.exhaustedPile];
  const roster = s => core.getActiveParty(s).map(m=>m.id);
  function take(s,id) {
    for (const pile of [s.hand,s.drawPile,s.discardPile]) {
      const index = pile.findIndex(item=>item.cardId===id);
      if (index<0) continue;
      const [item] = pile.splice(index,1);
      s.hand.push(item);
      return item;
    }
    throw new Error("Missing card "+id);
  }
  function use(s,item) {
    return core.playCard(s,item.uid,s.selectedTargetId);
  }

  // A pre-captain profile with six front-line members keeps its formation.
  let old = core.createPracticeState();
  delete old.practice;
  for (const id of ["chu-xuan","xiao-honglu","zhao-yingkong"]) {
    const entry = core.charactersById[id];
    old.party.push({...entry,hp:entry.maxHp,block:0,active:true});
  }
  old.party[0].active = true;
  const normalized = reload(old);
  assert.equal(roster(normalized).length,6);
  assert.equal(normalized.party.find(m=>m.id==="player-avatar").active,false);
  assert.deepEqual(roster(core.toggleActive(normalized,"player-avatar")),roster(normalized));
  assert.deepEqual(normalized.deck,old.deck);
  assert.equal(normalized.rewardPoints,old.rewardPoints);
  assert.equal(captain.describe(normalized).mentorName,"張杰");
  assert.equal(captain.describe(normalized).ready,false);
  let run = core.beginScenario(normalized,"alien");
  if (run.screen==="recruit") run = core.chooseRecruit(run,run.pending.candidates[0]);
  if (run.screen==="scenario-intro") run = core.continueScenarioIntro(run);
  run = core.chooseMapNode(run,run.run.map.layers[0].find(n=>n.encounterId).id);
  assert.equal(run.screen,"combat");
  assert.deepEqual(roster(run),roster(normalized));
  const firstCard = take(run,"player-personality-calm");
  assert.equal(firstCard.captain.mentorId,"zhang-jie");
  assert.equal(core.effectiveCard(firstCard).blockAll,4);
  assert.equal(cards(run).filter(item=>item.captain).length,1);
  assert.equal(cards(run).filter(item=>item.ownerId==="player-avatar").length,0);
  const blocks = core.getAliveActiveParty(run).map(m=>m.block);
  const assisted = use(run,firstCard);
  assert.deepEqual(core.getAliveActiveParty(assisted).map(m=>m.block),blocks.map(n=>n+4));
  assert.ok(!cards(assisted).some(i=>i.captain));

  // The tenth card can end combat before the ordinary discard step.
  const layout = reload(run);
  layout.turnStats.cardsPlayed = 9;
  layout.energy = 10;
  const won = use(layout,take(layout,"strategist-calculation"));
  assert.notEqual(won.screen,"combat");
  assert.ok(won.log.some(line=>line.includes("智者們的佈局")));
  assert.ok(captain.known(won,"chu-xuan"));

  // Both old profiles with a deliberately removed card and pre-profile saves
  // can opt in without replacing a deck, duplicating a card or buying a lesson.
  const trimmed = reload(old);
  trimmed.deck = trimmed.deck.filter(t=>t.cardId!==firstCard.cardId);
  assert.equal(captain.recover(trimmed,"hotblood"),trimmed);
  const restored = captain.recover(trimmed,"calm");
  assert.equal(restored.deck.length,trimmed.deck.length+1);
  assert.equal(captain.recover(restored,"calm"),restored);
  const legacy = core.normalizeState({clears:1,rewardPoints:842});
  const adopted = reload(captain.recover(legacy,"solitary"));
  assert.equal(adopted.rewardPoints,842);
  assert.equal(captain.describe(adopted).student.id,"solitary");
  assert.equal(captain.recover(adopted,"calm"),adopted);

  // Teaching is earned by a successful signature, or owning the bloodline.
  const source = core.createPracticeState();
  const zero = {...captain.selected(source),mentorId:"zero"};
  assert.equal(captain.equip(source,zero),source);
  assert.equal(captain.equip(source,{...zero,mentorId:"player-avatar"}),source);
  assert.equal(captain.equip(source,{...captain.selected(source),mutationId:"blood-virus-core"}),source);
  assert.equal(captain.equip(source,{...captain.selected(source),gearId:"foreign"}),source);
  const opening = core.startPractice(source,"alien-queen");
  const scope = take(opening,"sniper-line");
  assert.ok(!captain.known(use({...opening,energy:0},scope),"zero"));
  const trained = reload(use(opening,scope));
  assert.ok(captain.known(trained,"zero"));
  assert.equal(captain.equip(trained,zero),trained);
  const changed = captain.equip(core.practiceHub(trained),zero);
  assert.equal(captain.describe(changed).mentorName,"零點");
  assert.equal(captain.describe(source).mentorName,"張杰");
  const mastered = reload(source);
  mastered.permanentUpgrades.bloodlines.push("zero");
  const precise = captain.equip(mastered,zero);
  assert.ok(captain.describe(precise).mastered);
  assert.ok(captain.describe(precise).skill.bonus.captainStrike>captain.describe(changed).skill.bonus.captainStrike);

  // Real tag purchases, support slots and a different catalyst drive the result.
  let build = core.createPracticeState();
  build.playerGrowth.tagOffers = ["vampire-seed","t-virus-adaptation"];
  build = core.buyCustomTag(build,"vampire-seed");
  assert.equal(captain.describe(build).ready,false);
  build = core.buyCustomTag(build,"t-virus-adaptation");
  assert.equal(captain.describe(build).ready,true);
  assert.equal(captain.describe(build).modifier.price,"費用 +1");
  const blood = core.startPractice(build,"alien-queen");
  const attack = take(blood,"player-medic-adrenaline-shot");
  core.getAliveActiveParty(blood).forEach(member=>{member.hp-=15;});
  const plain = use(blood,attack);
  assert.ok(core.getAliveActiveParty(plain).every(m=>m.hp===m.maxHp-9));
  assert.match(core.customTagsById["vampire-seed"].text,/全隊恢復 2/);
  assert.match(core.customMutationsById["blood-virus-core"].text,/全隊恢復 4/);
  for (const status of ["poison","burn","weak","stun"]) {
    const marked = structuredClone(blood);
    marked.activeEnemies[0][status]=2;
    assert.ok(use(marked,attack).activeEnemies[0].hp < plain.activeEnemies[0].hp,status);
  }
  const battery = build.equipmentInventory[1];
  build = core.setCustomSupportEquipment(build,1,battery.instanceId);
  const selectSecond = {...captain.selected(build),gearId:battery.instanceId,gearType:battery.equipmentId};
  assert.equal(captain.describe(reload(captain.equip(build,selectSecond))).modifier.price,"本戰耗盡此牌");
  const unbound = core.setCustomActiveMutation(build,null);
  assert.equal(captain.describe(reload(unbound)).ready,false);
  assert.equal(captain.describe(core.setCustomSupportEquipment(core.setCustomSupportEquipment(build,0,null),1,null)).ready,false);

  // Tracking must never turn an ordinary roll into a paid or curated roll.
  const pool = core.createPracticeState();
  const recipe = core.customMutationsById["blood-virus-core"];
  pool.playerGrowth.tagOffers = ["spider-sense","inner-qi-breath"];
  const watch = captain.track(pool,recipe.id);
  assert.equal(watch.rewardPoints,pool.rewardPoints);
  assert.equal(watch.randomSeed,pool.randomSeed);
  assert.deepEqual(watch.playerGrowth.tagOffers,pool.playerGrowth.tagOffers);
  assert.deepEqual(core.rerollCustomTagOffers(watch).playerGrowth.tagOffers,core.rerollCustomTagOffers(pool).playerGrowth.tagOffers);
  assert.equal(captain.refreshTracked(pool),pool);
  assert.equal(captain.track(pool,"bad-recipe"),pool);
  const poor = {...watch,rewardPoints:0};
  assert.equal(captain.refreshTracked(poor),poor);
  const tracked = captain.refreshTracked(reload(watch));
  assert.equal(tracked.rewardPoints,pool.rewardPoints-data.economy.customTagRefreshCost);
  assert.deepEqual(tracked.playerGrowth.tagOffers.slice(0,2),recipe.requiredTags);
  assert.equal(new Set(tracked.playerGrowth.tagOffers).size,data.economy.customTagOfferCount);
  assert.equal(captain.refreshTracked(tracked),tracked);
  const partial = core.buyCustomTag(tracked,recipe.requiredTags[0]);
  partial.playerGrowth.tagOffers = ["spider-sense"];
  const one = captain.refreshTracked(partial);
  assert.equal(one.playerGrowth.tagOffers[0],recipe.requiredTags[1]);
  assert.ok(!one.playerGrowth.tagOffers.includes(recipe.requiredTags[0]));
  assert.equal(captain.tracking(captain.track(one,null)),null);
  const completed = core.buyCustomTag(one,recipe.requiredTags[1]);
  assert.equal(captain.tracking(completed),null);
  assert.equal(captain.refreshTracked(completed),completed);

  // Pull the one card from the draw pile and keep it across rolls, reloads
  // and an unaffordable turn. Playing it early consumes the same one charge.
  const fight = core.startPractice(build,"alien-queen");
  const starter = take(fight,"player-medic-hemostatic-cut");
  const identity = take(fight,firstCard.cardId);
  const early = use(fight,identity);
  assert.equal(early.combatFlags.captain.spent,true);
  assert.equal(use(early,starter).combatFlags.captain.charged,false);
  fight.drawPile.unshift(fight.hand.pop());
  const charged = reload(use(fight,starter));
  const flipped = charged.hand.find(t=>t.uid===identity.uid);
  assert.ok(core.effectiveCard(flipped).legend);
  assert.ok(!identity.captain.legend);
  assert.equal(core.getCardCost(charged,flipped),2);
  const stalled = use({...charged,energy:1},flipped);
  assert.equal(stalled.combatFlags.captain.spent,false);
  const nextTurn = reload(core.endPlayerTurn(stalled));
  assert.equal(nextTurn.hand.filter(t=>t.uid===identity.uid).length,1);
  const targetHp = nextTurn.activeEnemies[0].hp;
  const fired = use(nextTurn,flipped);
  assert.ok(targetHp-fired.activeEnemies[0].hp>=26);
  assert.ok(!cards(fired).some(t=>t.captain));
  assert.equal(cards(fired).length,cards(fight).length);
  assert.deepEqual(fired.deck,fight.deck);
  assert.ok(reload(fired).combatFlags.captain.spent);

  const before = JSON.stringify(source);
  for (const p of data.playerPersonalities) {
    const original = core.cardsById[p.cardId];
    const immutable = JSON.stringify(original);
    for (const example of captain.examples) {
      const exercise = captain.trial(source,{...example,personalityId:p.id});
      let s=exercise.battle;
      const serial = cards(s).find(t=>t.cardId===p.cardId).uid;
      for (const [i,id] of exercise.sequence.entries()) {
        const instance = s.hand.find(t=>t.cardId===id);
        const card = core.effectiveCard(instance);
        assert.equal(!!card.legend,id===p.cardId);
        if (card.legend) {
          assert.equal(instance.uid,serial);
          assert.equal(card.type,original.type);
          assert.equal(card.id,p.cardId);
          assert.ok(card.text && !card.text.includes("NaN"));
          assert.ok(card.cost>=original.cost);
          if (example.mentorId==="zero") assert.equal(card.cost,original.cost+1);
          if (example.mentorId==="zheng-zha") assert.equal(card.addStress,(original.addStress||0)+10);
          if (example.mentorId==="zhan-lan") assert.equal(card.exhaust,true);
        }
        assert.ok(core.getCardCost(s,instance)<=s.energy);
        s = use(s,instance);
        assert.equal(s.combatFlags.captain.spent,i===exercise.sequence.length-1);
        if (example.mentorId==="zero" && i===0) assert.equal(s.combatFlags.captain.charged,false);
      }
      if (example.mentorId==="zheng-zha") assert.ok(s.activeEnemies[0].burn>=3);
      if (example.mentorId==="zero") assert.ok(s.activeEnemies[0].weak>=2);
      if (example.mentorId==="zhan-lan") {
        assert.ok(s.combatFlags.counter>=12);
        assert.ok(s.exhaustedPile.some(t=>t.uid===serial));
      }
      assert.equal(cards(s).filter(t=>t.uid===serial).length,1);
      assert.ok(!cards(s).some(t=>t.captain));
      assert.equal(JSON.stringify(original),immutable);
    }
  }
  assert.equal(JSON.stringify(source),before);
  for (const profession of data.playerProfessions) {
    const student = structuredClone(source);
    student.playerProfile.professionId=profession.id;
    student.deck.at(-1).upgraded=true;
    for (const example of captain.examples) {
      const {sequence,battle} = captain.trial(student,{...example,personalityId:"calm"});
      assert.ok(sequence.slice(0,-1).every(id=>profession.cardIds.includes(id)));
      let s = battle;
      for (const id of sequence) {
        const item = s.hand.find(t=>t.cardId===id);
        if (id===firstCard.cardId) {
          const upgraded = core.effectiveCard(item);
          assert.ok(upgraded.legend && upgraded.name.endsWith("+"));
          assert.ok(upgraded.reduceStress>=core.cardsById[id].upgrade.reduceStress);
          assert.equal(upgraded.cost,core.cardsById[id].upgrade.cost+(example.mentorId==="zero"?1:0));
        }
        s=use(s,item);
      }
      assert.ok(s.combatFlags.captain.spent,profession.id);
    }
  }
  const identityCard = core.cardsById["player-personality-calm"];
  for (const mentor of data.characters.filter(m=>!m.playerOnly)) {
    const learned = captain.evolve(identityCard,{mentorId:mentor.id,mastered:true});
    assert.ok(learned.captain,mentor.id);
  }
  for (const mutation of data.customMutations) {
    const d = captain.describe(source,{...captain.selected(source),mutationId:mutation.id});
    assert.ok(d.trigger && d.recipe.text,mutation.id);
  }
  for (const item of data.equipment) {
    const d = captain.describe(source,{...captain.selected(source),gearType:item.id});
    assert.ok(d.modifier.price && d.modifier.text,item.id);
  }
}

// Optional, using the same Playwright installation as scripts/playtest.mjs.
// A fresh browser context owns each campaign. Drive the controls only, never
// inject a save or change battle state to force a clear.
async function verifyCaptainBrowser() {
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
  const browser = await chromium.launch({
    executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args:["--mute-audio"]
  });
  try {
    for (const [width,height,profession,personality] of [
      [1440,900,"retired-mercenary","hotblood"],[390,844,"systems-engineer","conviction"]
    ]) {
      const mobile = width<640;
      const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,reducedMotion:"reduce"});
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror",error=>errors.push(error.message));
      const first = q=>page.locator(q).first();
      const click = q=>first(q)[mobile?"tap":"click"]();
      const act = (key,extra="")=>click(`[data-action="${key}"]${extra}`);
      const read = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem("main-god-card-mvp")));
      const comic = async option=>{
        await click('[data-comic="end"]');
        await click(`[data-comic="${option}"]`);
      };
      await page.goto(new URL("../index.html",import.meta.url).href);
      await act("main-god-invite",'[data-answer="yes"]');
      await comic(mobile?"run":"help");
      await page.fill("#player-name-input","星河");
      await act("player-name");
      await act("player-gender");
      await act("player-profession",`[data-profession-id="${profession}"]`);
      await act("player-personality",`[data-personality-id="${personality}"]`);
      await act("confirm-player");
      let sawPersonality = false;
      for (let i=0;i<80;i++) {
        const s = await read();
        if (s.screen==="hub") break;
        if (s.screen==="story") {
          await act("story-option");
          continue;
        }
        assert.equal(s.screen,"combat");
        await page.waitForFunction(()=>!document.querySelector("#app").inert);
        sawPersonality ||= !!(await first('[data-captain-skill="origin"]').count());
        const uid = await page.evaluate(()=>{
          const s = JSON.parse(localStorage.getItem("main-god-card-mvp"));
          const core = globalThis.MainGodCore;
          const rate = t=>{
            const c = core.effectiveCard(t);
            return (c.damage||0)+(c.damageAll||0)*2+(c.gainEnergy||0)*8+(c.draw||0)*2+(c.blockAll||0)*.35;
          };
          return s.hand.filter(t=>core.getCardCost(s,t)<=s.energy).sort((a,b)=>rate(b)-rate(a))[0]?.uid;
        });
        if (uid) await act("play-card",`[data-card-uid="${uid}"]`);
        else await act("end-turn");
      }
      assert.ok(sawPersonality);
      assert.ok((await read()).campaign.tutorialComplete);
      await page.waitForFunction(()=>!document.querySelector("#app").inert);
      await comic("captain");
      await first(".captain-lab").waitFor();
      assert.equal(await first(".cap-mentor-copy h2").innerText(),"張杰");
      assert.match(await first(".cap-reading").innerText(),mobile?/不退一步/:/燃點衝鋒/);
      const initial = await read();
      await click(".cap-core");
      const faces = await first(".cap-compare").innerText();
      assert.match(faces,/隊長支援・已啟用/);
      assert.match(faces,/傳奇異化・預覽/);
      await click('.cap-dialog [data-cap-do="dismiss"]');
      for (let i=0;i<3;i++) {
        await click(`[data-cap-example="${i}"]`);
        await click('[data-cap-open="trial"]');
        for (let j=0;j<(i===1 ? 3 : 2);j++) await click(`[data-cap-step="${j}"]`);
        assert.match(await first(".cap-guide").innerText(),/已完成連招/);
        assert.ok(await first(".cap-star-note").count());
        await click(".cap-free-hand [data-cap-play]:enabled");
        await click('[data-cap-do="turn"]');
        assert.match(await first(".cap-target").innerText(),/回合 2/);
        if (!i) {
          await click('[data-cap-do="pack"]');
          assert.equal(await page.locator("[data-cap-target]").count(),3);
          await click('[data-cap-target="sparring-1"]');
          assert.equal(await first('[data-cap-target="sparring-1"]').getAttribute("aria-pressed"),"true");
        }
        await click('.cap-dialog .cap-actions [data-cap-do="dismiss"]');
      }
      assert.deepEqual(await read(),initial);
      // A clue is still locked after borrowing the cards. Enter once via
      // preview and once with the atlas shortcut to exercise both routes.
      const exerciseStar = async id => {
        assert.equal(await first(".captain-lab").getAttribute("data-star"),id);
        await first(".cap-dialog[open]").waitFor();
        assert.match(await first(".cap-dialog .cap-star-note").innerText(), new RegExp(id));
        for (let step=0;step<3;step++) {
          if (!await first(".cap-dialog [data-cap-step]:enabled").count()) break;
          await click(".cap-dialog [data-cap-step]:enabled");
        }
        assert.match(await first(".cap-guide").innerText(),/已完成連招/);
        await click('.cap-dialog .cap-actions [data-cap-do="dismiss"]');
        assert.equal(await first(".captain-lab").getAttribute("data-star"),id);
        assert.deepEqual(await read(),initial);
      };
      await click('[data-cap-open="atlas"]');
      const menu = first(".fusion-atlas[open]");
      const option = mobile ? "data-row" : "data-node";
      assert.equal(await menu.locator(`[${option}]`).count(),100);
      await click(`[${option}="009"]`);
      assert.equal(await menu.locator('[data-sky="pick"]').count(),0);
      await click('[data-sky="reveal"]');
      await click('[data-sky="pick"]');
      assert.equal(await first(".captain-lab").getAttribute("data-star"),"009");
      await click('[data-cap-open="trial"]');
      await exerciseStar("009");
      await click('[data-cap-open="atlas"]');
      await menu.locator('[data-sky="reveal"]').waitFor();
      await menu.locator('input[type="search"]').fill("084");
      await click('[data-sky="try"]');
      await exerciseStar("084");
      await click('[data-cap-open="recipe"]');
      await click('[data-cap-do="track"]');
      const prices = await first(".cap-track").innerText();
      assert.match(prices,/指定刷新/);
      assert.match(prices,/已齊|刷新後餘 [0-9]+ 點/);
      await click('[data-cap-track="view"]');
      await first(".captain-lab").waitFor();
      const tracked = await read();
      assert.equal(tracked.rewardPoints,initial.rewardPoints);
      assert.equal(tracked.playerGrowth.captain.trackingStar,"084");
      assert.ok(!tracked.playerGrowth.captain.discovered?.length);
      assert.equal(await first(".captain-lab").getAttribute("data-star"),"084");
      await click('[data-cap-open="atlas"]');
      await click('[data-sky="back"]');
      await click('[data-cap-example="-1"]');
      assert.deepEqual(await read(),tracked);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const index = readFileSync(new URL("../index.html",import.meta.url),"utf8");
  for (const [,path] of index.matchAll(/<script src="\.\/(src\/[^"]+)"/g)) {
    await import("../"+path);
    if (path==="src/game-captain.js") break;
  }
  verifyCaptain({core:globalThis.MainGodCore,data:globalThis.MainGodData});
  console.log("Captain test passed. Formation, saves, lessons, fusion and all personalities verified.");
  if (process.argv.includes("--browser")) {
    await verifyCaptainBrowser();
    console.log("Captain browser test passed. Desktop and touch onboarding, atlas, clues, trials, tracking and return verified.");
  }
}
