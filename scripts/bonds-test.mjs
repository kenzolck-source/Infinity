import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { loadFusions } from "./fusion-test.mjs";

export async function verifyBonds() {
  await loadFusions();
  await import("../src/bonds.js");
  const c = globalThis.MainGodCore;
  const {bonds,characters} = globalThis.MainGodData;
  const {inspect} = globalThis.MainGodBonds;
  const byId = Object.fromEntries(bonds.map(b=>[b.id,b]));
  const alive = s=>c.getAliveActiveParty(s);
  const resume = s=>c.normalizeState(JSON.parse(JSON.stringify(s)));
  const hp = s=>s.activeEnemies.map(e=>e.hp);
  const blocks = s=>alive(s).map(a=>a.block);
  const fired = (s,id)=>c.getActiveBonds(s).some(b=>b.id===id);
  const party = (ids,reserve) => ids.map((id,i)=>{
    const actor = c.charactersById[id];
    // Isolate the bond from personal passives. Extra bonds from the same
    // source still count and are checked in the combined opening totals.
    return {...actor,active:i!==reserve,hp:actor.maxHp,block:0,stress:0,evade:0,passiveId:null};
  });
  function battle(id,omit=false,extras=[]) {
    const b = byId[id];
    const group = b.members || b.sourceMembers.slice(0,b.count);
    const hub = c.createPracticeState();
    hub.party = [hub.party[0],...party([...group,...extras],omit ? group.length-1 : -1)];
    const s = c.startPractice(hub,"alien-eggs");
    assert.equal(s.screen,"combat");
    assert.equal(fired(s,id),!omit,id);
    for (const e of s.activeEnemies) {
      e.hp = e.maxHp = 500;
      e.block = 0;
    }
    s.energy = 99;
    return s;
  }
  function play(s,cardId) {
    const entry = {uid:"test-"+s.turn+"-"+s.turnStats.cardsPlayed,cardId};
    const next = c.playCard({...s,hand:[...s.hand,entry]},entry.uid,s.activeEnemies[0].uid);
    assert.equal(next.turnStats.cardsPlayed,s.turnStats.cardsPlayed+1,cardId);
    return next;
  }
  const loss = (s,id) => {
    const after = hp(play(s,id));
    return hp(s).map((n,i)=>n-after[i]);
  };

  // Exercise all the definitions, including mixed mandatory + alternative
  // members. A downed or unavailable member must not count in previews.
  const roster = c.createPracticeState();
  const all = characters.filter(a=>!a.playerOnly&&!a.tutorialOnly).map(a=>a.id);
  roster.party = party(all);
  const entries = inspect(roster).rows;
  assert.equal(entries.length,bonds.length);
  for (const row of entries) {
    assert.ok(row.live && row.deployed===row.need,row.bond.id);
    const s = {...roster,party:party(row.cast)};
    assert.ok(fired(s,row.bond.id),row.bond.id);
    s.party[0].hp = 0;
    assert.ok(!fired(s,row.bond.id),row.bond.id);
  }
  roster.party = party(["chu-xuan","ba-wang","zero"]);
  const rule = s=>inspect(s).rows.find(r=>r.bond.id==="fire-control-network");
  assert.equal(rule(roster).missing,0);
  roster.party[0].hp = 0;
  assert.equal(rule(roster).missing,1);
  roster.party[0].hp = 1;
  roster.party[1].active = false;
  roster.party[2].active = false;
  assert.equal(rule(roster).missing,1);
  assert.equal(rule(roster).ready,2);

  const effects = ["openingBlockAll","turnBlockFront","openingEvade","firstAttackBonus","firstAttackBurn",
    "firstHeavyAttackBonus","fifthCardDamageAll","guardBonus"];
  for (const b of bonds.filter(b=>effects.some(k=>b.effects[k]))) {
    for (const omit of [true,false]) {
      const s = battle(b.id,omit);
      const total = k=>c.getActiveBonds(s).reduce((n,item)=>n+(item.effects[k]||0),0);
      const base = total("openingBlockAll")+total("turnBlockAll");
      assert.deepEqual(blocks(s),alive(s).map((_,i)=>base+(i===0?total("turnBlockFront"):0)),b.id);
      assert.ok(alive(s).every(a=>a.evade===total("openingEvade")),b.id);
      assert.ok(play(s,"wide-burst").activeEnemies.every(e=>e.burn===total("firstAttackBurn")),b.id);
    }
  }

  const getaway = battle("cross-falco-getaway-road");
  assert.deepEqual(blocks(getaway),[10,10,10]);
  assert.ok(alive(getaway).every(a=>a.evade===1));
  getaway.activeEnemies.forEach(e=>{e.stun=1;});
  const second = c.endPlayerTurn(getaway);
  assert.deepEqual(blocks(second),[0,0,0]);
  assert.ok(alive(second).every(a=>a.evade===1),"Opening evasion must not stack each turn");

  const guard = battle("cross-heavy-chrome-front");
  const guarded = play(guard,"guard-stance");
  assert.deepEqual(blocks(guarded),blocks(guard).map(b=>b+10));
  assert.deepEqual(blocks(play(guarded,"guard-stance")),blocks(guard).map(b=>b+20));
  assert.deepEqual(blocks(play(guard,"bone-prison")),blocks(guard).map(b=>b+8),"Tactics granting armour aren't guard cards");
  const short = battle("cross-heavy-chrome-front",true);
  assert.deepEqual(blocks(play(short,"guard-stance")),blocks(short).map(b=>b+6));
  const nextTurn = c.endPlayerTurn(guard);
  assert.equal(blocks(nextTurn)[0]-blocks(nextTurn)[1],8);

  const sniper = battle("cross-harbor-sniper-command");
  const without = battle("cross-harbor-sniper-command",true);
  const baseline = loss(without,"wide-burst");
  assert.deepEqual(loss(sniper,"wide-burst"),baseline.map(n=>n+4));
  const spent = play(sniper,"wide-burst");
  assert.deepEqual(loss(spent,"wide-burst"),baseline);
  assert.deepEqual(loss(c.endPlayerTurn(spent),"wide-burst"),baseline.map(n=>n+4));
  // A save written before firstAttackUsed was shared with bonds can still
  // carry the old equipment and custom markers after a non-passive attack.
  spent.turnStats.firstAttackUsed = false;
  const saved = resume(spent);
  assert.equal(saved.turnStats.firstAttackUsed,true);
  assert.deepEqual(loss(saved,"wide-burst"),baseline);
  const flames = battle("cross-flame-sniper-grid");
  const single = play(flames,"combat-knife");
  assert.deepEqual(single.activeEnemies.map(e=>e.burn),[5,0,0]);
  assert.deepEqual(play(single,"wide-burst").activeEnemies.map(e=>e.burn),[5,0,0]);
  const stacked = battle("cross-flame-sniper-grid",false,["alphonse-elric"]);
  assert.ok(play(stacked,"wide-burst").activeEnemies.every(e=>e.burn===9));

  const heavy = play(battle("cross-frost-sniper-command"),"combat-knife");
  assert.deepEqual(loss(heavy,"wide-burst"),baseline.map(n=>n+7));
  assert.deepEqual(loss(resume(play(heavy,"wide-burst")),"wide-burst"),baseline);
  assert.deepEqual(loss(battle("cross-frost-sniper-command",true),"wide-burst"),baseline);
  for (const omit of [false,true]) {
    let burst = battle("cross-oni-black-flash",omit);
    burst.activeEnemies.forEach(e=>{e.block=100;});
    for (let n=1;n<=6;n++) {
      const after = play(burst,"guard-stance");
      assert.deepEqual(hp(after),hp(burst).map(value=>value-(n===5&&!omit ? 8 : 0)));
      assert.ok(after.activeEnemies.every(e=>e.block===100));
      burst = after;
    }
  }

  const tactic = {cardId:"bone-prison"};
  for (const b of bonds.filter(({effects:e})=>e.firstTacticCostReduction &&
    !e.firstTacticDraw && !e.firstTacticEnergy && !e.firstTacticWeakAll)) {
    const s = battle(b.id);
    assert.equal(c.getCardCost(s,tactic),1,b.id);
    assert.equal(c.getCardCost(battle(b.id,true),tactic),2,b.id);
    const once = play(s,tactic.cardId);
    assert.equal(c.getCardCost(once,tactic),2,b.id);
    once.turnStats.firstBondTacticUsed = false;
    assert.equal(c.getCardCost(resume(once),tactic),2,"Old tactic save "+b.id);
    assert.equal(c.getCardCost(c.endPlayerTurn(once),tactic),1,b.id);
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  await verifyBonds();
  console.log("Verified bond composition, opening, first attacks, tactics, guards, five-card chains and saves.");
}
