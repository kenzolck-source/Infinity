import assert from "node:assert/strict";
import { fusionFixture } from "./fusion-test.mjs";

const knife = "combat-knife", guard = "guard-stance", medicine = "player-medic-golden-four-minutes";
const shot = "sniper-line", mind = "mental-link", blood = "blood-awakening";
const heavy = "focus-fire", rush = "adrenaline-rush";
const damage = f => globalThis.MainGodCore.getActionEvents(f.s)
  .filter(hit=>hit.enemyUid && hit.source===f.recipe.name).map(hit=>hit.loss);
const units = f => globalThis.MainGodCore.getAliveActiveParty(f.s);
const foe = f => f.s.activeEnemies[0];
const member = (f,id) => units(f).find(p=>p.id===id);
function stock(f,n=8) {
  for (let i=0;i<n;i++) f.s.drawPile.push({uid:"spare-"+i,cardId:guard,ownerId:null,upgraded:false});
}
const prepare = id => {
  const f = fusionFixture(id);
  f.cast();
  return f;
};

// Compare the exact same paid action with and without the follow-up hook.
// This isolates a recipe from the mentor's passives, mutations and gear.
function ordinary(f,item) {
  const s = structuredClone(f.s);
  delete s.combatFlags.fusion;
  return {s:globalThis.MainGodCore.playCard(s,item.uid,s.selectedTargetId)};
}

function bloodDebt() {
  {
    const f = prepare("001");
    const card = f.add(knife), control = ordinary(f,card);
    f.use(card);
    assert.equal(foe(f).hp,foe(control).hp-18);
    assert.equal(member(f,"zheng-zha").hp,member(control,"zheng-zha").hp-8);
    f.reload();
    f.play(medicine);
    assert.equal(member(f,"zheng-zha").hp,member(f,"zheng-zha").maxHp);
  }
  {
    const f = fusionFixture("002");
    units(f)[0].hp = 5;
    f.cast();
    const a = f.add(knife);
    assert.equal(f.cost(a),0);
    const pressure = units(f)[0].stress, energy = f.s.energy;
    f.use(a);
    f.play(knife);
    assert.equal(f.s.energy,energy);
    assert.equal(units(f)[0].stress,pressure+12);
    assert.equal(f.cost(f.add(knife)),1);
    const safe = prepare("002");
    assert.ok(units(safe)[0].block >= 16);
  }
  {
    const f = fusionFixture("003");
    units(f)[1].stress = 63;
    f.cast();
    assert.equal(foe(f).weak,6);
    f.play("cold-command");
    assert.equal(units(f)[0].stress,30);
    const safe = fusionFixture("003");
    units(safe)[1].stress = 63;
    safe.cast();
    safe.play(medicine);
    safe.play("cold-command");
    assert.equal(units(safe)[0].stress,0);
  }
  {
    const f = fusionFixture("004");
    units(f)[1].stress = 57;
    f.cast();
    const hp = foe(f).hp;
    f.play(guard);
    assert.equal(foe(f).hp,hp);
    const previous = units(f)[1].stress;
    f.play(guard);
    assert.equal(foe(f).hp,hp-23);
    assert.equal(units(f)[1].stress,previous+7-30);
  }
  {
    const f = prepare("005"), card = f.add(knife), control = ordinary(f,card);
    f.use(card);
    const p = units(control)[0];
    assert.equal(foe(f).hp,foe(control).hp-Math.min(28,p.maxHp-p.hp));
    assert.equal(units(f)[0].evade,p.evade-1);
  }
  {
    const f = prepare("006"), before = foe(f).poison;
    units(f)[0].hp = 3;
    for (let i=0;i<3;i++) f.play(medicine);
    assert.equal(foe(f).poison,before+24);
    assert.ok(units(f)[0].stress > 0);
  }
  {
    const f = prepare("007");
    assert.equal(units(f)[1].hp,units(f)[1].maxHp-4);
    const spent = prepare("007");
    spent.s.energy = 0;
    f.end();
    spent.end();
    assert.equal(units(f)[0].stress,units(spent)[0].stress+24);
  }
  {
    const f = fusionFixture("008");
    f.s.combatFlags.resonance = 0;
    units(f)[1].stress = 52;
    f.cast();
    const p = units(f).map(a=>a.stress);
    assert.ok(Math.max(...p)-Math.min(...p)<=1 && p[0]>10);
    assert.ok(f.s.combatFlags.resonance >= 3);
  }
  {
    const f = prepare("009"), card = f.add(knife);
    assert.equal(f.cost(card),1);
    const control = ordinary(f,card);
    f.s.energy = 0;
    assert.equal(f.cost(card),0);
    f.use(card);
    assert.equal(foe(f).hp,foe(control).hp-17);
    assert.equal(units(f)[1].hp,units(control)[1].hp-7);
    assert.equal(f.cost(f.add(knife)),1);
  }
  {
    const f = fusionFixture("010");
    units(f)[0].stress = 43;
    f.cast();
    assert.equal(units(f)[0].stress,0);
    f.play(guard);
    assert.ok(units(f)[0].stress > 30);
    const fresh = prepare("010");
    stock(fresh);
    const size = fresh.s.hand.length;
    fresh.play(medicine);
    assert.equal(fresh.s.hand.length,size+2);
  }
}

function symbiosis() {
  {
    const f = prepare("011");
    units(f)[0].hp = 20;
    units(f)[1].hp -= 13;
    const before = units(f).map(p=>p.block);
    f.play(medicine);
    assert.deepEqual(units(f).map(p=>p.block),before.map(n=>n-4));
    assert.equal(units(f)[0].hp,units(f)[0].maxHp);
    assert.equal(units(f)[1].hp,units(f)[1].maxHp-7);
  }
  {
    const f = prepare("012"), dodge = units(f)[0].evade;
    f.play(shot,"zero");
    assert.ok(units(f)[0].evade > dodge);
    units(f).forEach(p=>p.hp-=12);
    const before = units(f).map(p=>p.hp);
    f.s.energy = 4;
    f.play(guard);
    assert.equal(units(f)[1].hp,before[1]+8);
    f.reload();
    f.play(guard);
    assert.equal(units(f)[2].hp,before[2]+8);
    f.play(guard);
    assert.equal(units(f)[0].hp,before[0]+8);
    assert.equal(f.s.energy,3);
    f.play(guard);
    assert.equal(units(f)[1].hp,before[1]+8);
  }
  {
    const f = prepare("013"), [a,b] = units(f);
    assert.ok(a.hp > 43 && b.hp < b.maxHp);
    assert.ok(Math.abs(a.hp/a.maxHp - b.hp/b.maxHp) < 1/a.maxHp + 1/b.maxHp);
  }
  {
    const f = prepare("014"), card = f.add(mind,"zhan-lan"), control = ordinary(f,card);
    f.use(card);
    assert.equal(foe(f).hp,foe(control).hp-12);
    assert.deepEqual(units(f).map(p=>p.block),units(control).map((p,i)=>p.block-(i===2?0:2)));
  }
  {
    const f = prepare("015"), before = units(f)[0].block;
    f.play(knife);
    assert.equal(units(f)[0].block,before+8);
    f.play(medicine);
    const hp = foe(f).hp;
    f.play(mind,"zhan-lan");
    assert.equal(foe(f).hp,hp-20);
  }
  {
    const f = prepare("016");
    f.end();
    const card = f.add(knife);
    assert.equal(f.cost(card),0);
    f.use(card);
    assert.equal(f.cost(f.add(knife)),1);
  }
  {
    const f = prepare("017");
    f.end();
    assert.equal(foe(f).intents[foe(f).intentIndex].kind,"stress");
    const angry = prepare("017");
    foe(angry).intents = foe(angry).intents.filter(t=>t.kind==="attack" || t.kind==="cleave");
    angry.end();
    assert.equal(foe(angry).weak,8);
    const hurt = prepare("017");
    const hp = units(hurt)[0].hp;
    units(hurt)[0].hp -= 10;
    hurt.end();
    assert.equal(units(hurt)[0].hp,hp);
    assert.equal(hurt.s.energy,hurt.s.maxEnergy);
  }
  {
    const f = prepare("018");
    f.play(shot,"zero");
    f.play(blood,"zheng-zha");
    const top = f.s.discardPile.slice(-2).map(t=>t.uid).reverse();
    f.end();
    assert.equal(f.s.hand.length,7);
    assert.deepEqual(f.s.hand.slice(0,2).map(t=>t.uid),top);
  }
  {
    const f = prepare("019");
    f.play(shot,"zero");
    assert.equal(foe(f).weak,0);
    const p = units(f)[0], healed = Math.ceil((p.maxHp-p.hp)*.27);
    f.play(mind,"zhan-lan");
    assert.equal(foe(f).weak,27);
    assert.equal(units(f)[0].hp,p.hp+healed);
  }
  {
    const f = prepare("020"), off = prepare("020");
    for (let i=0;i<3;i++) f.play(guard);
    off.play(guard);
    f.end();
    off.end();
    assert.equal(units(f)[0].hp,units(f)[0].maxHp);
    assert.equal(units(off)[0].stress,units(f)[0].stress+6);
  }
}

function mirror() {
  {
    const f = prepare("021");
    f.play(heavy);
    const second = f.add(heavy);
    assert.equal(f.cost(second),0);
    f.use(second);
    assert.equal(f.cost(f.add(heavy)),2);
    const free = prepare("021");
    stock(free);
    free.play(rush);
    const size = free.s.hand.length;
    free.play(guard);
    assert.equal(free.s.hand.length,size+2);
  }
  {
    const f = prepare("022"), a = f.add(guard);
    f.use(a);
    f.play(knife);
    assert.equal(f.s.hand.at(-1).uid,a.uid);
    assert.equal(f.cost(a),0);
    f.use(a);
    assert.equal(f.cost(a),1);
  }
  {
    const f = fusionFixture("023");
    const left = f.add(rush), right = f.add(heavy);
    f.cast();
    f.reload();
    assert.equal(f.cost(left),2);
    assert.equal(f.cost(right),0);
    f.use(right);
    assert.equal(f.cost(right),2);
    assert.equal(f.cost(left),2);
  }
  {
    const f = prepare("024");
    stock(f);
    const ids = Array.from({length:4},()=>f.add(guard).uid);
    const size = f.s.hand.length, weak = foe(f).weak;
    f.play(guard);
    assert.equal(foe(f).weak,weak+9);
    assert.equal(f.s.hand.length,size);
    assert.equal(f.s.hand.filter(t=>ids.includes(t.uid)).length,1);
    assert.deepEqual(f.s.discardPile.slice(-3).map(t=>t.uid),ids.slice(0,3));
  }
  {
    const f = prepare("025");
    const large = f.add(heavy);
    f.add("curse-drain");
    const poison = foe(f).poison;
    f.end();
    assert.equal(f.s.exhaustedPile.at(-1).uid,large.uid);
    assert.equal(foe(f).poison,poison+12-1); // the enemy has already taken a poison tick
    assert.equal(f.s.hand.length,6);
  }
  {
    const f = prepare("026");
    const original = f.add(guard);
    f.use(original);
    const twin = f.add("player-merc-tactical-cover");
    assert.equal(f.cost(twin),0);
    f.use(twin);
    assert.equal(f.s.hand.at(-1).uid,original.uid);
    assert.equal(f.cost(original),1);
    assert.ok(!f.s.discardPile.some(t=>t.uid===original.uid));
  }
  {
    const f = prepare("027");
    f.s.energy = 7;
    const a = f.add(knife);
    for (let i=0;i<3;i++) f.play(guard);
    assert.equal(f.cost(a),3);
    f.use(a);
    assert.deepEqual(damage(f),[32]);
    assert.equal(f.cost(f.add(knife)),1);
    const dud = prepare("027"), control = prepare("027");
    dud.play(guard);
    control.play(guard);
    delete control.s.combatFlags.fusion;
    dud.end();
    control.end();
    assert.equal(units(dud)[0].stress,units(control)[0].stress+5);
  }
  {
    const f = prepare("028");
    f.play(guard);
    f.play(knife);
    const give = f.s.discardPile.slice(-2).map(t=>t.uid).reverse();
    const take = f.add(heavy);
    f.s.energy = 2;
    f.use(take);
    assert.equal(f.s.exhaustedPile.at(-1).uid,take.uid);
    assert.deepEqual(f.s.hand.slice(-2).map(t=>t.uid),give);
  }
  {
    const f = prepare("029");
    f.play(guard);
    f.play(heavy);
    f.end();
    f.reload();
    const before = f.s.energy;
    f.play(guard);
    assert.equal(foe(f).stun,1);
    assert.equal(f.s.energy,before-1+2);
    const broken = prepare("029");
    for (let i=0;i<3;i++) broken.play(guard);
    assert.equal(foe(broken).stun,0);
  }
  {
    const f = fusionFixture("030"), clean = prepare("030");
    const curse = [f.add("curse-panic"),f.add("curse-drain")];
    f.cast();
    assert.deepEqual(f.s.exhaustedPile.slice(-2).map(t=>t.uid),curse.map(t=>t.uid));
    assert.equal(f.s.energy,clean.s.energy+2);
    assert.equal(units(f)[0].evade,units(clean)[0].evade+2);
    stock(clean);
    const n = clean.s.hand.length, energy = clean.s.energy;
    clean.play(rush);
    assert.equal(clean.s.energy,energy+2);
    assert.ok(clean.s.hand.length >= n+2);
  }
}

function rift() {
  {
    const owing = prepare("031"), repaid = prepare("031");
    assert.ok(owing.s.energy >= 3);
    owing.s.energy = 1;
    repaid.s.energy = 2;
    owing.end();
    repaid.end();
    assert.equal(owing.s.energy,owing.s.maxEnergy-2);
    assert.equal(repaid.s.energy,repaid.s.maxEnergy);
    owing.end();
    assert.equal(owing.s.energy,owing.s.maxEnergy);
  }
  {
    const f = prepare("032");
    f.play(knife);
    f.end();
    assert.equal(f.s.energy,f.s.maxEnergy+1);
    f.play(guard);
    for (const p of units(f)) p.hp -= 10;
    const other = {s:structuredClone(f.s)};
    delete other.s.combatFlags.fusion;
    other.s = globalThis.MainGodCore.endPlayerTurn(other.s);
    f.end();
    assert.equal(units(f)[0].hp,units(other)[0].hp+6);
  }
  {
    const f = prepare("033");
    assert.equal(foe(f).stun,1);
    f.play(knife);
    assert.deepEqual(damage(f),[22]);
    assert.equal(foe(f).stun,0);
    const still = prepare("033");
    const before = units(still).map(p=>p.hp);
    still.end();
    assert.deepEqual(units(still).map(p=>p.hp),before);
    assert.equal(foe(still).stun,0);
  }
  {
    const f = fusionFixture("034"), initial = foe(f).intentIndex;
    const cycle = foe(f).intents.length;
    f.cast();
    assert.equal(foe(f).intentIndex,(initial+1)%cycle);
    f.play(rush);
    assert.equal(foe(f).intentIndex,(initial+cycle-1)%cycle);
  }
  {
    const f = prepare("035");
    f.play(heavy);
    assert.deepEqual(damage(f),[]);
    f.play(heavy);
    assert.deepEqual(damage(f),[24]);
    const waiting = prepare("035");
    waiting.end();
    assert.deepEqual(damage(waiting),[]);
    waiting.reload();
    waiting.end();
    assert.deepEqual(damage(waiting),[36]);
  }
  {
    const f = prepare("036"), left = f.s.hand[0];
    f.end();
    f.reload();
    assert.equal(f.s.hand[0].uid,left.uid);
    assert.equal(f.cost(left),0);
    f.play(guard);
    assert.equal(f.cost(left),1);
    f.play(guard);
    assert.equal(f.cost(left),2);
    f.s.energy = 2;
    f.use(left);
    assert.equal(f.cost(left),1);
  }
  {
    const f = prepare("037");
    f.end();
    assert.equal(f.s.energy,f.s.maxEnergy-1);
    const energy = f.s.energy;
    f.play(medicine);
    assert.equal(f.s.energy,energy+1);
    f.play(guard);
    assert.equal(f.s.energy,energy);
    f.end();
    assert.equal(f.s.energy,f.s.maxEnergy-1);
    const other = {s:structuredClone(f.s)};
    delete other.s.combatFlags.fusion;
    other.s = globalThis.MainGodCore.endPlayerTurn(other.s);
    f.end();
    assert.equal(units(f)[0].stress,units(other)[0].stress+8);
    assert.equal(f.s.energy,f.s.maxEnergy);
  }
  {
    const f = prepare("038"), before = foe(f).hp;
    f.play(heavy);
    const scar = Math.min(24,before-foe(f).hp);
    assert.ok(scar > 0);
    f.end();
    f.play(knife);
    assert.deepEqual(damage(f),[scar]);
    f.play(knife);
    assert.deepEqual(damage(f),[]);
  }
  {
    const f = prepare("039");
    f.play(rush);
    f.end();
    const a = f.add(heavy);
    assert.equal(f.cost(a),0);
    f.use(a);
    assert.equal(foe(f).stun,1);
    assert.equal(f.cost(f.add(heavy)),2);
    const moving = prepare("039");
    moving.play(guard);
    moving.end();
    assert.equal(moving.cost(moving.add(heavy)),2);
  }
  {
    const f = prepare("040");
    f.s.energy = 2;
    f.end();
    f.reload();
    f.s.energy = 1;
    f.end();
    assert.deepEqual(damage(f),[40]);
    const wrong = prepare("040"), hp = units(wrong)[0].hp;
    wrong.s.energy = 0;
    wrong.end();
    assert.equal(units(wrong)[0].hp,hp);
    assert.ok(units(wrong)[1].hp < units(wrong)[1].maxHp);
    assert.deepEqual(damage(wrong),[]);
  }
}

export function verifyArc() {
  const arcs = globalThis.MainGodFusion.list.filter(r=>Number(r.id)<=40);
  assert.equal(new Set(arcs.map(r=>r.name)).size,40);
  for (const [i,r] of arcs.entries()) {
    assert.equal(r.id,String(i+1).padStart(3,"0"));
    assert.equal(r.family,["血債","共生","鏡界","時隙"][Math.floor(i/10)]);
    assert.equal(r.secret,i%10>=8);
  }
  bloodDebt();
  symbiosis();
  mirror();
  rift();
}
