import assert from "node:assert/strict";
import { fusionFixture } from "./fusion-test.mjs";

// Drive the real captain, card and enemy pipelines. Read hit amounts from the
// engine's combat journal: opening bonuses vary by mutation, mentor and gear.
const core = () => globalThis.MainGodCore;
const enemy = (f,i=0) => f.s.activeEnemies[i];
const team = f => core().getAliveActiveParty(f.s);
const values = (f,key) => team(f).map(a => a[key]);
const hits = f => core().getActionEvents(f.s).filter(h => h.enemyUid && h.source === f.recipe.name);
const losses = f => hits(f).map(h => h.loss);
const aim = (f,i) => { f.s = core().selectTarget(f.s,enemy(f,i).uid); };
const strike = "combat-knife", guard = "guard-stance", heavy = "focus-fire", aid = "field-medicine";

function stock(f,n) {
  for (let i=0; i<n; i++) {
    f.add(guard);
    f.s.drawPile.push(f.s.hand.pop());
  }
}

function setup(id,count=1) {
  const f = fusionFixture(String(id).padStart(3,"0"));
  for (let i=1; i<count; i++) {
    const foe = structuredClone(enemy(f));
    f.s.activeEnemies.push({...foe,uid:"hunt-target-"+i,name:"副靶"+i,
      hp:foe.maxHp,block:0,weak:0,burn:0,poison:0,stun:0});
  }
  return f;
}

export function verifyFusionHunt() {
  const list = globalThis.MainGodFusion.list.filter(r => r.id >= "041" && r.id <= "080");
  assert.equal(list.length,40);
  assert.equal(new Set(list.map(r => r.name)).size,40);
  for (const [i,r] of list.entries()) {
    assert.equal(r.family,["狙界","箭陣","焚城","鐵壁"][Math.floor(i/10)]);
    assert.equal(r.secret,i%10 >= 8);
  }
  verifyScopes();
  verifyArrows();
  verifyFire();
  verifyWalls();
}

function verifyScopes() {
  {
    const f = setup(41,2);
    f.cast();
    aim(f,1);
    f.play(strike);
    assert.deepEqual(losses(f),[]);
    aim(f,0);
    enemy(f).block = 50;
    f.reload();
    const before = enemy(f).hp;
    f.play(strike);
    assert.equal(before-enemy(f).hp,24);
    assert.ok(enemy(f).block > 0 && hits(f)[0].pierce);
    f.play(strike);
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(42);
    stock(f,4);
    f.cast();
    assert.equal(core().getEnemyIntent(enemy(f)).kind,"attack");
    assert.ok(enemy(f).weak >= 4);
    const g = setup(42);
    stock(g,4);
    enemy(g).intentIndex = 3;
    g.cast();
    assert.equal(enemy(g).stun,1);
    assert.equal(g.s.hand.length,f.s.hand.length+1);
  }
  {
    const f = setup(43), g = setup(43);
    enemy(f).block = 23;
    f.cast(); g.cast();
    assert.equal(enemy(f).block,5);
    assert.equal(enemy(g).hp-enemy(f).hp,18);
    assert.equal(enemy(g).weak,6);
    assert.equal(g.s.energy-f.s.energy,1);
  }
  {
    const f = setup(44);
    f.cast();
    enemy(f).intentIndex = 3;
    const evade = team(f)[0].evade;
    f.end();
    assert.deepEqual(losses(f),[22]);
    assert.equal(team(f)[0].evade,evade+1);
    const g = setup(44);
    g.cast(); g.play(guard); g.end();
    assert.deepEqual(losses(g),[]);
  }
  {
    const f = setup(45);
    f.cast();
    const focus = f.add(heavy), knife = f.add(strike);
    assert.equal(f.cost(focus),0);
    assert.equal(f.cost(knife),1);
    const energy = f.s.energy, hp = enemy(f).hp;
    f.use(focus);
    assert.ok(enemy(f).hp < hp);
    assert.equal(f.s.energy,energy);
    assert.equal(f.cost(f.add(heavy)),2);
    const g = setup(45);
    g.cast(); g.play(guard);
    assert.equal(g.cost(g.add(heavy)),2);
  }
  {
    const f = setup(46);
    f.cast();
    const half = Math.floor(enemy(f).maxHp/2);
    enemy(f).hp = half+1;
    f.play(guard);
    assert.deepEqual(losses(f),[]);
    f.play(strike);
    assert.deepEqual(losses(f),[24]);
    f.play(guard);
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(47);
    f.cast(); f.play(guard);
    assert.deepEqual(losses(f),[]);
    team(f)[0].hp = team(f)[0].maxHp-5;
    f.play(aid);
    assert.equal(enemy(f).weak,5);
    assert.deepEqual(losses(f),[6]);
    f.play(aid);
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(48,2);
    f.cast(); aim(f,1);
    const hp = enemy(f).hp;
    f.play(strike);
    assert.equal(hp-enemy(f).hp,18);
    assert.equal(hits(f)[0].enemyUid,enemy(f).uid);
    f.end();
    assert.deepEqual(losses(f),[]);
    const g = setup(48);
    g.cast(); g.end();
    assert.deepEqual(losses(g),[10]);
  }
  {
    const f = setup(49,2);
    f.cast();
    enemy(f,1).hp = 50;
    f.s.energy = 1;
    f.end();
    assert.deepEqual(losses(f),[]);
    f.s.energy = 0;
    f.end();
    assert.deepEqual(losses(f),[22]);
    assert.equal(hits(f)[0].enemyUid,enemy(f,1).uid);
    f.s.energy = 0; f.end();
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(50), g = setup(50);
    enemy(f).block = enemy(g).block = 41;
    team(g)[0].hp = 1;
    const evades = team(g)[0].evade;
    f.cast(); g.cast();
    assert.equal(enemy(f).block,0);
    assert.equal(enemy(g).block,41);
    assert.equal(enemy(g).hp-enemy(f).hp,32);
    assert.ok(core().getActionEvents(f.s).some(h=>h.characterId==="zero" && h.loss===8));
    assert.equal(team(g)[0].evade,evades+1);
    assert.ok(team(g)[0].hp > 0);
  }
}

function verifyArrows() {
  {
    const f = setup(51,4);
    aim(f,1);
    for (const foe of f.s.activeEnemies) foe.block = 55;
    f.cast();
    const trail = hits(f).slice(-3);
    assert.deepEqual(trail.map(h=>h.enemyUid),f.s.activeEnemies.slice(1).map(e=>e.uid));
    assert.deepEqual(trail.map(h=>h.loss),[16,10,6]);
    assert.ok(trail.every(h=>h.pierce));
    const g = setup(51,3);
    aim(g,2); g.cast();
    assert.equal(hits(g).at(-1).loss,16);
    assert.equal(hits(g).at(-1).enemyUid,enemy(g,2).uid);
  }
  {
    const f = setup(52,3);
    enemy(f).hp = 27; // 18 piercing + 4 volley leaves five for the bolt.
    f.cast();
    assert.equal(enemy(f).hp,0);
    assert.deepEqual(losses(f).slice(-2),[5,15]);
    assert.equal(hits(f).at(-1).enemyUid,enemy(f,2).uid);
    const g = setup(52,2);
    enemy(g).block = 40; g.cast();
    assert.equal(hits(g).at(-1).absorbed,20);
    assert.equal(hits(g).at(-1).enemyUid,enemy(g).uid);
  }
  {
    const f = setup(53);
    f.cast(); f.play(strike); f.play(guard); f.reload(); f.play(strike);
    assert.deepEqual(losses(f),[23]);
    f.play(strike);
    assert.deepEqual(losses(f),[]);
    const g = setup(53,2);
    g.cast(); g.play(strike); aim(g,1); g.play(strike);
    assert.deepEqual(losses(g),[8,8]);
    assert.deepEqual(g.s.activeEnemies.map(e=>e.weak),[3,3]);
  }
  {
    const f = setup(54);
    f.cast();
    const stored = f.add(strike);
    f.s.hand.unshift(f.s.hand.pop());
    stock(f,9);
    f.end(); f.reload();
    assert.ok(f.s.hand.some(t=>t.uid===stored.uid),"The exact attack instance survives discard");
    f.play(strike);
    assert.deepEqual(losses(f),[],"A different copy of the same card cannot spend the retained arrow");
    f.use(stored);
    assert.deepEqual(losses(f),[16]);
  }
  {
    const f = setup(55,2);
    f.cast();
    const evade = team(f)[0].evade;
    f.play(strike);
    assert.deepEqual(losses(f),[]);
    aim(f,1); f.play(strike);
    assert.deepEqual(losses(f),[8]);
    assert.equal(team(f)[0].evade,evade+1);
    f.play(guard); f.play(strike);
    assert.deepEqual(losses(f),[8]);
    aim(f,0); f.play(strike);
    assert.deepEqual(losses(f),[],"Two sidesteps per fight");
  }
  {
    const f = setup(56,3);
    aim(f,1); f.cast();
    assert.deepEqual(losses(f).slice(-3),[7,9,7]);
    const g = setup(56);
    g.cast();
    assert.equal(losses(g).at(-1),23);
  }
  {
    const f = setup(57,2);
    enemy(f).hp = enemy(f,1).hp = 180;
    f.cast();
    assert.deepEqual(losses(f),[6,6,6,6]);
    const a = enemy(f).uid, b = enemy(f,1).uid;
    assert.deepEqual(hits(f).map(h=>h.enemyUid),[b,a,b,a]);
  }
  {
    const f = setup(58,3);
    f.cast();
    for (let i=0; i<4; i++) f.add(strike);
    aim(f,2);
    enemy(f,2).hp = enemy(f).hp = 4;
    f.end();
    assert.deepEqual(losses(f),[4,4,7]);
    assert.deepEqual(hits(f).map(h=>h.enemyUid),[2,0,1].map(i=>enemy(f,i).uid));
    f.end();
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(59);
    f.cast();
    const counter = f.s.combatFlags.counter || 0;
    f.play(strike);
    assert.deepEqual(losses(f),[15]);
    assert.equal(f.s.combatFlags.counter,counter+12);
    const g = setup(59);
    g.cast();
    const evades = team(g)[0].evade;
    enemy(g).intentIndex = 3;
    g.play(strike);
    assert.deepEqual(losses(g),[]);
    assert.equal(team(g)[0].evade,evades+1);
  }
  {
    const f = setup(60);
    stock(f,8);
    f.s.drawPile.reverse();
    const remain = f.add(strike), middle = f.add(strike), right = f.add(heavy);
    f.cast();
    assert.deepEqual(losses(f).slice(-3),[6,12,24]);
    assert.deepEqual(f.s.exhaustedPile.slice(-2).map(i=>i.uid),[right.uid,middle.uid]);
    assert.ok(f.s.hand.some(i=>i.uid===remain.uid));
    const g = setup(60,2);
    enemy(g).hp = 24;
    const old = g.s.exhaustedPile.length;
    g.cast();
    assert.equal(enemy(g).hp,0);
    assert.equal(g.s.exhaustedPile.length,old,"Never spend the hand after the target died");
  }
}

function verifyFire() {
  {
    const f = setup(61,2);
    enemy(f).burn = 0;
    f.cast();
    assert.equal(enemy(f).burn,6);
    aim(f,1); f.play(strike);
    assert.deepEqual(losses(f),[],"A cold target does not spend the fuse");
    aim(f,0); enemy(f).burn = 13;
    f.play(strike);
    assert.equal(enemy(f).burn,3);
    assert.deepEqual(losses(f),[20]);
    f.play(strike);
    assert.deepEqual(losses(f),[]);
    assert.equal(enemy(f).burn,3);
  }
  {
    const f = setup(62);
    enemy(f).poison = 0;
    f.cast();
    assert.equal(enemy(f).poison,6);
    enemy(f).poison = 7;
    // The medicine card itself heals the lowest ally, never this witness.
    const ally = team(f)[1];
    ally.hp -= 6;
    const hp = ally.hp;
    f.play(aid);
    assert.equal(team(f)[1].hp,hp+4);
    assert.equal(enemy(f).poison,0);
    enemy(f).poison = 6;
    f.play(aid);
    assert.equal(enemy(f).poison,6);
  }
  {
    const f = setup(63,3);
    f.cast();
    const a = enemy(f,1).burn, b = enemy(f,2).burn;
    enemy(f).hp = 1;
    f.play(strike);
    assert.equal(enemy(f).hp,0);
    assert.deepEqual([enemy(f,1).burn,enemy(f,2).burn],[a+7,b+7]);
    f.play(guard);
    assert.equal(enemy(f,1).burn,a+7);
    const g = setup(63,2);
    g.cast();
    enemy(g).hp = 1;
    enemy(g,1).burn = 0;
    g.end();
    assert.equal(enemy(g,1).burn,7,"DOT kills spread embers after the enemy turn");
  }
  {
    const f = setup(64,2);
    f.cast();
    for (const e of f.s.activeEnemies) {
      e.intentIndex = 3;
      e.burn = 4;
      e.poison = 5;
    }
    enemy(f,1).burn = 2;
    f.end();
    assert.equal(enemy(f).block,0,"The reaction prevented guard");
    assert.equal(enemy(f,1).block,24,"Insufficient fire cannot seal a move");
    assert.deepEqual(f.s.activeEnemies.map(e => e.poison),[1,4]);
    for (let i=0; i<2; i++) {
      Object.assign(enemy(f),{burn:3,poison:3,intentIndex:3});
      f.end();
      assert.equal(enemy(f).block,i===0 ? 0 : 24,"The reaction only lasts two enemy turns");
    }
  }
  {
    const f = setup(65,2), g = setup(65,2);
    for (const t of [f,g]) {
      for (const a of team(t)) a.stress = 45;
      for (const e of t.s.activeEnemies) e.burn = t===f ? 9 : 0;
      t.cast();
    }
    assert.deepEqual(f.s.activeEnemies.map(e=>[e.weak,e.burn]),[[5,4],[5,4]]);
    assert.deepEqual(g.s.activeEnemies.map(e=>e.burn),[5,0]);
    assert.deepEqual(team(g).map((a,i)=>a.stress-team(f)[i].stress),[18,18,18]);
  }
  {
    const f = setup(66,3);
    for (const e of f.s.activeEnemies) e.poison = 0;
    enemy(f).block = 39;
    enemy(f,1).block = 11;
    f.cast();
    // Four points from the captain volley land before the acid.
    assert.deepEqual(f.s.activeEnemies.map(e=>[e.block,e.poison]),[[15,10],[0,4],[0,0]]);
    assert.equal(hits(f).at(-1).enemyUid,enemy(f,2).uid);
    assert.equal(hits(f).at(-1).loss,8);
  }
  {
    const f = setup(67);
    f.cast();
    f.play(strike); f.play(guard); f.reload(); f.play(strike);
    const stats = () => [enemy(f).burn,enemy(f).poison,enemy(f).weak];
    assert.deepEqual(stats(),[8,4,6]);
    f.play(guard);
    assert.deepEqual(stats(),[8,4,6],"No fourth diagnosis");
  }
  {
    const f = setup(68,3);
    f.cast();
    assert.deepEqual(f.s.activeEnemies.map(e=>e.poison),[2,2,2]);
    Object.assign(enemy(f),{burn:6,poison:1});
    Object.assign(enemy(f,1),{burn:0,poison:0});
    Object.assign(enemy(f,2),{burn:2,poison:8});
    aim(f,1); f.end();
    // Transfer precedes the engine's normal fire -2 and poison -1 decay.
    assert.deepEqual(f.s.activeEnemies.map(e=>[e.burn,e.poison]),[[1,0],[3,3],[0,4]]);
    const g = setup(68);
    g.cast();
    Object.assign(enemy(g),{burn:0,poison:8});
    g.end();
    assert.deepEqual([enemy(g).burn,enemy(g).poison],[4,7]);
  }
  {
    const f = setup(69), g = setup(69);
    for (const t of [f,g]) {
      t.cast();
      for (const a of team(t)) a.hp -= 18;
      enemy(t).intentIndex = t===f ? 3 : 2;
      t.end();
    }
    assert.equal(enemy(f).block,0);
    assert.equal(enemy(f).poison,3);
    assert.equal(enemy(g).poison,4);
    assert.deepEqual(team(f).map((a,i)=>a.hp-team(g)[i].hp),[7,7,7]);
    enemy(f).intentIndex = 3;
    f.end();
    assert.equal(enemy(f).block,24,"The second meal cannot fire after a cure");
  }
  {
    const f = setup(70,2);
    f.cast();
    enemy(f).burn = 4;
    enemy(f,1).burn = 5;
    f.play(guard);
    assert.deepEqual(losses(f),[]);
    f.play(strike);
    assert.equal(enemy(f).burn,6,"Firing increases heat without detonating");
    const before = values(f,"stress");
    f.play(guard);
    assert.deepEqual(losses(f),[24,24]);
    assert.deepEqual(f.s.activeEnemies.map(e=>e.burn),[0,0]);
    assert.deepEqual(values(f,"stress"),before.map(n=>n+6));
    f.play(strike);
    assert.equal(enemy(f).burn,0);
  }
}

function verifyWalls() {
  {
    const f = setup(71);
    team(f).forEach((a,i)=>{ a.block = [1,2,4][i]; });
    const grant = core().effectiveCard(f.item).blockAll;
    f.cast();
    // Seven pooled points + twelve new points: six each and one for Zero.
    assert.deepEqual(values(f,"block"),[grant+7,grant+6,grant+6]);
  }
  {
    const f = setup(72);
    const grant = core().effectiveCard(f.item);
    const armor = values(f,"block");
    f.cast();
    assert.deepEqual(values(f,"block"),armor.map(n=>n+grant.blockAll-4));
    const charge = grant.counterDamage+30;
    assert.equal(f.s.combatFlags.counter,charge);
    f.end();
    const counters = core().getActionEvents(f.s).filter(h=>h.source==="反擊");
    assert.deepEqual(counters.map(h=>h.loss),[charge],"Cleave must not duplicate the riposte");
    assert.equal(f.s.combatFlags.counter,0);
  }
  {
    const f = setup(73);
    f.cast();
    for (const a of team(f)) a.block = 0;
    f.end();
    const armor = values(f,"block");
    assert.equal(armor[0]-armor[1],30,"A 39-point loss hits the armor cap");
    const g = setup(73);
    g.cast(); g.end();
    assert.equal(team(g)[0].block-team(g)[1].block,8,"Full absorption grants only the base shield");
  }
  {
    const f = setup(74);
    f.cast(); f.play(guard);
    const armor = values(f,"block");
    f.play(strike);
    assert.equal(team(f)[0].block,armor[0]+8);
    assert.equal(f.s.combatFlags.counter || 0,0);
    f.play(heavy);
    assert.equal(team(f)[1].block,armor[1]+8);
    assert.equal(f.s.combatFlags.counter,8);
    f.play(heavy);
    assert.equal(team(f)[2].block,armor[2]);
    assert.equal(f.s.combatFlags.counter,8);
  }
  {
    for (const [plates,power] of [[7,0],[8,1],[30,2]]) {
      const f = setup(75);
      f.cast();
      enemy(f).intentIndex = 3;
      team(f).forEach((a,i)=>{ a.block = i===0 ? plates : 0; });
      f.end();
      assert.equal(f.s.energy,f.s.maxEnergy+power);
      f.end();
      assert.equal(f.s.energy,f.s.maxEnergy,"The same scrap cannot charge twice");
    }
  }
  {
    const f = setup(76), g = setup(76);
    for (const t of [f,g]) {
      t.cast();
      stock(t,8);
      t.s.combatFlags.resonance = 0;
      for (const a of team(t)) {
        a.evade = 0;
        a.block = t===f ? 16 : 0;
      }
      t.end();
    }
    assert.equal(f.s.combatFlags.resonance,1);
    assert.equal(g.s.combatFlags.resonance,0);
    assert.equal(f.s.hand.length-g.s.hand.length,2);
    assert.equal(g.s.combatFlags.counter,14);
  }
  {
    const f = setup(77);
    const before = values(f,"block"), grant = core().effectiveCard(f.item).blockAll;
    const energy = f.s.energy-f.cost(f.item)+core().effectiveCard(f.item).gainEnergy;
    f.cast();
    assert.equal(f.s.energy,energy-3);
    assert.deepEqual(values(f,"block"),before.map(n=>n+grant+12));
    f.reload(); f.end();
    assert.equal(f.s.energy,f.s.maxEnergy+3);
    f.end();
    assert.equal(f.s.energy,f.s.maxEnergy);
    const g = setup(77);
    g.s.energy = g.cost(g.item);
    g.cast();
    assert.equal(g.s.energy,0);
    g.end();
    assert.equal(g.s.energy,g.s.maxEnergy+2,"Only the two points supplied by the legend were stored");
  }
  {
    const f = setup(78);
    f.cast(); f.play(aid);
    assert.deepEqual(losses(f),[]);
    const armor = values(f,"block");
    enemy(f).block = 40;
    f.play(guard);
    assert.deepEqual(losses(f),[18]);
    assert.equal(enemy(f).block,40);
    assert.deepEqual(values(f,"block"),armor.map(n=>n+6));
    f.play(guard);
    assert.deepEqual(losses(f),[]);
  }
  {
    const f = setup(79);
    team(f)[1].hp -= 18;
    team(f)[2].hp -= 24;
    team(f)[0].hp = team(f)[0].maxHp;
    f.cast();
    assert.deepEqual(values(f,"evade"),[0,1,1]);
    assert.equal(team(f)[0].block-team(f)[1].block,9);
    assert.equal(team(f)[0].stress-team(f)[2].stress,3);
  }
  {
    const f = setup(80,2);
    f.cast(); f.play(strike); f.play(guard); f.play(strike);
    assert.deepEqual(losses(f),[4,4]);
    assert.deepEqual(f.s.activeEnemies.map(e=>e.burn),[0,0]);
    const stress = values(f,"stress");
    f.reload(); f.play(strike);
    assert.deepEqual(losses(f),[4,4]);
    assert.deepEqual(f.s.activeEnemies.map(e=>e.burn),[6,6]);
    assert.deepEqual(values(f,"stress"),stress.map(n=>n+8));
    f.play(strike);
    assert.deepEqual(losses(f),[],"A melted barrel cannot fire a fourth volley");
  }
}
