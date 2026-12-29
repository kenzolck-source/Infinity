import assert from "node:assert/strict";
import { existsSync,readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const suites = [
  ["arc","verifyArc"],["hunt","verifyFusionHunt"],["echo","verifyFusionEcho"]
];

// For a stand-alone run, load the same data as index.html. The regular
// smoke-test runner already has these globals, so never register twice.
export async function loadFusions() {
  if (globalThis.MainGodCaptain) return;
  const index = readFileSync(new URL("../index.html",import.meta.url),"utf8");
  for (const [,path] of index.matchAll(/<script src="\.\/(src\/[^"]+)"/g)) {
    await import("../"+path);
    if (path==="src/game-core.js") break;
  }
  await import("../src/game-fusion.js");
  for (const [file] of suites) {
    const name = "../src/fusion-"+file+".js";
    if (existsSync(new URL(name,import.meta.url))) await import(name);
  }
  await import("../src/game-captain.js");
}

export function fusionFixture(id,{demo=false,personalityId="calm"}={}) {
  const core = globalThis.MainGodCore;
  const recipe = globalThis.MainGodFusion.byId(id);
  assert.ok(recipe,"Unknown fusion "+id);
  const {battle,sequence} = globalThis.MainGodCaptain.trial(core.createPracticeState(),{...recipe,personalityId},{demo});
  let i = 0;
  const f = {
    recipe,s:battle,
    get m(){ return f.s.combatFlags.fusion?.m; },
    get item(){ return f.s.hand.find(t=>t.captain?.legend); },
    add(cardId,ownerId=null) {
      assert.ok(core.cardsById[cardId],"Unknown test card "+cardId);
      const item = {cardId,uid:"fixture-"+(++i),ownerId,upgraded:false};
      f.s.hand.push(item);
      return item;
    },
    use(item) {
      assert.ok(item?.uid,"Missing fixture card #"+id);
      return f.s = core.playCard(f.s,item.uid,f.s.selectedTargetId);
    },
    cast(){ return f.use(f.item); },
    cost(item){ return core.getCardCost(f.s,item); },
    play(cardId,ownerId=null){
      const t = f.add(cardId,ownerId);
      f.s.energy = Math.max(f.s.energy,f.cost(t));
      return f.use(t);
    },
    end(){ return f.s = core.endPlayerTurn(f.s); },
    reload(){ return f.s = core.normalizeState(JSON.parse(JSON.stringify(f.s))); }
  };
  for (const cardId of sequence.slice(0,-1)) f.use(f.s.hand.find(t=>t.cardId===cardId));
  assert.equal(core.effectiveCard(f.item).fusionId,id,"Recipe mismatch");
  assert.ok(f.cost(f.item)<=f.s.energy,"Insufficient opening energy #"+id);
  return f;
}

function checkBattle(f) {
  const s = f.s;
  const cards = [...s.hand,...s.drawPile,...s.discardPile,...s.exhaustedPile];
  assert.equal(new Set(cards.map(t=>t.uid)).size,cards.length,"Card UID in multiple piles #"+f.recipe.id);
  assert.ok(Number.isFinite(s.energy) && s.energy>=0);
  assert.ok(s.party.every(m=>m.hp>=0 && m.hp<=m.maxHp && m.block>=0 && m.stress>=0 && m.stress<=100));
  assert.ok(s.activeEnemies.every(e=>e.hp>=0 && e.hp<=e.maxHp && e.block>=0));
  if (s.screen!=="combat") return;
  const before = JSON.stringify(s);
  for (const item of s.hand) assert.ok(Number.isInteger(f.cost(item)) && f.cost(item)>=0);
  globalThis.MainGodFusion.status(s);
  assert.equal(JSON.stringify(s),before,"Fee or status preview mutated battle #"+f.recipe.id);
}

function verifyDiscovery() {
  const {MainGodCore:c,MainGodCaptain:k,MainGodFusion:f} = globalThis;
  const recipe = f.byId("001");
  const rejoin = s=>c.normalizeState(JSON.parse(JSON.stringify(s)));
  const act = (s,t)=>c.playCard(s,t.uid,s.selectedTargetId);
  // Take the same path as a campaign player. Track, pay the ordinary prices,
  // bind the second support slot, enter a map and pay for the fused card.
  let hub = c.createPracticeState();
  delete hub.practice;
  hub = c.upgradeBloodline(hub,recipe.mentorId);
  const before = hub.rewardPoints;
  hub = rejoin(k.track(hub,recipe.mutationId,recipe.id));
  assert.equal(hub.playerGrowth.captain.trackingStar,recipe.id);
  assert.equal(hub.rewardPoints,before);
  hub = k.refreshTracked(hub);
  for (const id of c.customMutationsById[recipe.mutationId].requiredTags) hub = c.buyCustomTag(hub,id);
  hub = c.buyShopItem(hub,"shop-flame-alchemy-gloves");
  const gearId = hub.equipmentInventory.find(t=>t.equipmentId===recipe.gearType).instanceId;
  const owner = c.equipItem(hub,"zero",gearId);
  assert.equal(owner.equipped.zero,gearId);
  const untouched = JSON.stringify(owner);
  assert.equal(k.install(owner,recipe,-1),owner);
  assert.equal(k.install(owner,recipe,null),owner);
  assert.equal(k.install(owner,{...recipe,mentorId:"chu-xuan"},1),owner);
  assert.equal(k.install(owner,{...recipe,mutationId:"dragon-vein-alchemy"},1),owner);
  const moved = rejoin(k.install(owner,recipe,1));
  assert.equal(moved.equipped.zero,undefined);
  assert.equal(moved.playerGrowth.supportEquipmentIds[0],owner.playerGrowth.supportEquipmentIds[0]);
  assert.equal(moved.playerGrowth.supportEquipmentIds[1],gearId);
  assert.equal(moved.rewardPoints,owner.rewardPoints);
  assert.equal(k.describe(moved).star,recipe);
  assert.ok(k.describe(moved).ready);
  const replaced = k.install(owner,recipe,0);
  assert.equal(replaced.playerGrowth.supportEquipmentIds[0],gearId);
  assert.deepEqual(replaced.equipmentInventory,owner.equipmentInventory);
  assert.equal(JSON.stringify(owner),untouched);
  hub = c.setCustomSupportEquipment(hub,1,gearId);
  hub = rejoin(k.equip(hub,{...recipe,gearId}));
  assert.equal(k.describe(hub).ready,true);
  assert.equal(k.describe(hub).star,recipe);
  assert.ok(!hub.playerGrowth.captain.discovered?.length);
  const first = hub.equipmentInventory[0];
  const swap = {...recipe,gearType:first.equipmentId,gearId:first.instanceId};
  if (f.byId("009")) assert.equal(k.describe(k.equip(hub,swap)).star?.id,"009");
  const ordinary = k.equip(hub,{...swap,mentorId:"zhang-jie"});
  assert.ok(k.describe(ordinary).ready && !k.describe(ordinary).star);
  let run = c.beginScenario(hub,"alien");
  if (run.screen==="recruit") run = c.chooseRecruit(run,run.pending.candidates[0]);
  if (run.screen==="scenario-intro") run = c.continueScenarioIntro(run);
  run = c.chooseMapNode(run,run.run.map.layers[0].find(n=>n.encounterId).id);
  assert.equal(run.screen,"combat");
  const early = act(run,run.hand.find(t=>t.captain));
  assert.ok(!early.playerGrowth.captain.discovered?.length);
  assert.ok(!early.combatFlags.fusion);
  const charged = rejoin(act(run,run.hand.find(t=>c.effectiveCard(t).type==="attack")));
  const card = charged.hand.find(t=>t.captain?.legend);
  assert.equal(c.effectiveCard(card).fusionId,recipe.id);
  assert.ok(!charged.playerGrowth.captain.discovered?.length);
  assert.ok(!act({...charged,energy:0},card).playerGrowth.captain.discovered?.length);
  const fired = rejoin(act(charged,card));
  assert.deepEqual(fired.playerGrowth.captain.discovered,[recipe.id]);
  assert.ok(fired.combatFlags.fusion.newDiscovery);
  assert.ok(fired.log.some(line=>line.includes(recipe.name)&&line.includes("新收藏")));
  // A real backup can be restored before or after the cast without consuming
  // an extra action or losing a pending follow-up.
  const saves = globalThis.MainGodSave;
  const [beforeCast,afterCast] = saves.unpack(saves.pack([{slot:1,state:charged},{slot:2,state:fired}]));
  assert.deepEqual(beforeCast.state.hand,charged.hand);
  assert.deepEqual(afterCast.state.combatFlags.fusion,fired.combatFlags.fusion);
  assert.deepEqual(afterCast.state.playerGrowth.captain.discovered,[recipe.id]);
  assert.deepEqual(c.endPlayerTurn(afterCast.state),c.endPlayerTurn(fired));
  charged.playerGrowth.captain.discovered = [recipe.id];
  const repeated = act(charged,card);
  assert.deepEqual(repeated.playerGrowth.captain.discovered,[recipe.id]);
  assert.ok(!repeated.combatFlags.fusion.newDiscovery);
}

// Optional exhaustive pass. No extra energy, forced hands, stat edits or
// fake targets beyond the two normal demonstration encounters.
function verifyMatrix() {
  const {MainGodCore:c,MainGodCaptain:k,MainGodFusion:f,MainGodData:data} = globalThis;
  let total = 0;
  for (const person of data.playerPersonalities) for (const profession of data.playerProfessions) {
    const source = c.createPracticeState();
    Object.assign(source.playerProfile,{professionId:profession.id,personalityId:person.id});
    source.deck.at(-1).cardId = person.cardId;
    for (const recipe of f.list) {
      const label = [recipe.id,profession.id,person.id].join("/");
      const {battle,sequence} = k.trial(source,{...recipe,personalityId:person.id},{pack:++total%2===0});
      let s=battle;
      for (const id of sequence) {
        const t = s.hand.find(t=>t.cardId===id);
        assert.ok(t && c.getCardCost(s,t)<=s.energy,label+" cannot play "+id);
        s = c.playCard(s,t.uid,s.selectedTargetId);
      }
      assert.equal(s.combatFlags.fusion?.id,recipe.id,label);
      for (let n=0;n<8 && s.screen==="combat";n++) {
        const t = s.hand.find(t=>!c.effectiveCard(t).unplayable && c.getCardCost(s,t)<=s.energy);
        s = t ? c.playCard(s,t.uid,s.selectedTargetId) : c.endPlayerTurn(s);
        assert.ok(s.energy>=0 && s.party.every(t=>t.hp>=0&&t.hp<=t.maxHp&&t.stress>=0&&t.stress<=100&&t.block>=0),label);
        assert.ok(s.activeEnemies.every(t=>t.hp>=0&&t.hp<=t.maxHp&&t.block>=0),label);
        f.status(s);
      }
    }
  }
  console.log("Verified "+total+" profession, personality and fusion combinations.");
}

export async function verifyFusions({partial=false,matrix=false}={}) {
  await loadFusions();
  await import("../src/game-save.js");
  const {MainGodCore:core,MainGodCaptain:captain,MainGodFusion:fusion} = globalThis;
  if (!partial) {
    assert.deepEqual(fusion.list.map(r=>r.id),Array.from({length:100},(_,i)=>String(i+1).padStart(3,"0")));
    for (const key of ["name","hint","text"]) assert.equal(new Set(fusion.list.map(r=>r[key])).size,100,key);
    assert.equal(new Set(fusion.list.map(r=>r.family)).size,10);
    for (let i=0;i<100;i+=10) {
      const family = fusion.list.slice(i,i+10);
      assert.equal(new Set(family.map(t=>t.family)).size,1);
      assert.equal(family.filter(t=>t.secret).length,2);
    }
  }
  if (fusion.byId("001")) verifyDiscovery();
  for (const r of fusion.list) {
    assert.equal(fusion.match(r),r);
    assert.equal(fusion.byId(r.id),r);
    assert.ok(captain.describe(core.createPracticeState(),r).star===r);
    try {
      const f = fusionFixture(r.id,{demo:true});
      const card = core.effectiveCard(f.item);
      assert.ok(card.text.includes(r.text));
      f.cast();
      assert.equal(f.s.combatFlags.fusion.id,r.id);
      assert.ok(!f.s.playerGrowth.captain.discovered?.includes(r.id));
      checkBattle(f);
      if (f.s.screen==="combat") {
        const memo = structuredClone(f.m);
        f.reload();
        assert.deepEqual(f.m,memo);
      }
      for (const id of ["guard-stance","player-medic-hemostatic-cut",null,"player-medic-golden-four-minutes",null]) {
        if (f.s.screen!=="combat") break;
        if (id) f.play(id);
        else f.end();
        checkBattle(f);
      }
    } catch (error) {
      error.message = "#"+r.id+" "+r.name+" "+error.message;
      throw error;
    }
  }
  for (const [file,fn] of suites) {
    const path = "./fusion-"+file+"-test.mjs";
    if (partial && !existsSync(new URL(path,import.meta.url))) continue;
    const suite = await import(path);
    if (partial && !suite[fn]) continue;
    await suite[fn]();
  }
  console.log("Verified "+fusion.list.length+" captain fusions, real casts, lifecycle and persistence.");
  if (matrix) verifyMatrix();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  verifyFusions({partial:process.argv.includes("--partial"),matrix:process.argv.includes("--matrix")}).catch(error=>{
    console.error(error);
    process.exitCode = 1;
  });
}
