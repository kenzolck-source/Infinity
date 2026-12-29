import assert from "node:assert/strict";
import { fusionFixture as F } from "./fusion-test.mjs";

const knife="combat-knife", defend="guard-stance", heavy="player-engineer-overload-script";
const has=(cards,uid)=>cards.some(t=>t.uid===uid);
const foe=f=>f.s.activeEnemies[0];
const team=f=>globalThis.MainGodCore.getAliveActiveParty(f.s);
const run=id=>{const f=F(String(id).padStart(3,"0"),{demo:true});f.cast();return f};
function arrange(f,...items) {
  const start=f.s.hand.length;
  for (const id of items) Array.isArray(id) ? f.add(...id) : f.add(id);
  const top=f.s.hand.splice(start);
  f.s.drawPile.unshift(...top);
  return top;
}

// Every assertion observes a real combat result, including the alternate
// choices a player can take after spending the same legendary card.
export function verifyFusionEcho() {
  const core=globalThis.MainGodCore;
  {
    const f=run(81);
    f.play(knife); f.reload(); f.end();
    assert.ok(team(f).every(a=>a.evade>=1),"081 single step");
    const early=run(81);
    early.play(knife); early.play(knife);
    assert.ok(team(early).every(a=>a.stress>=8),"081 out of bounds");
  }
  {
    const f=run(82);
    f.play(knife);
    const stress=team(f)[0].stress;
    f.play(knife);
    assert.equal(team(f)[0].stress,stress);
    f.play(defend);f.play(knife);
    const hand=f.s.hand.length;
    f.reload();f.play(defend);
    assert.equal(foe(f).stun,1);
    assert.equal(f.s.hand.length,hand+2);
  }
  {
    const f=run(83);
    const ammo=f.s.hand.filter(t=>core.effectiveCard(t).type==="attack").slice(0,3);
    const hp=foe(f).hp;
    f.end();
    assert.ok(ammo.length===3 && ammo.every(t=>has(f.s.exhaustedPile,t.uid)));
    assert.equal(hp-foe(f).hp,33);
    const quiet=run(83);
    foe(quiet).intentIndex=3;
    quiet.end();
    assert.equal(quiet.s.energy,f.s.energy+3);
  }
  {
    const f=run(84);
    // This is possible with the actual loan hand and no extra energy.
    f.use(f.s.hand.at(-1));f.use(f.s.hand.at(-1));
    const [a,b]=f.s.hand;
    assert.equal(f.s.hand.length,2);
    f.end();f.reload();
    assert.ok(has(f.s.hand,a.uid)&&has(f.s.hand,b.uid));
    assert.equal(f.cost(f.s.hand.find(t=>t.uid===a.uid)),0);
    const energy=f.s.energy;
    f.use(a);
    assert.equal(f.s.energy,energy);
    assert.ok(has(f.s.exhaustedPile,b.uid));
  }
  {
    const f=run(85);
    const [top,next]=f.s.drawPile;
    assert.equal(top.uid,f.m.announced);
    f.play(core.effectiveCard(top).type==="attack"?defend:knife);
    assert.equal(f.s.drawPile.at(-1).uid,top.uid);
    assert.equal(f.s.energy,4);
    f.reload();
    f.play(next.cardId);
    assert.ok(has(f.s.hand,next.uid));
  }
  {
    const f=run(86);
    f.s.combatFlags.resonance=3;f.end();
    assert.equal(f.s.combatFlags.resonance,0);
    assert.equal(foe(f).hp,254,"086 stunned enemy cannot trigger a counter");
    const burst=run(86);
    burst.s.combatFlags.resonance=3;
    burst.s=core.useResonance(burst.s,"aegis");
    assert.equal(burst.cost(burst.add(heavy)),0);
    burst.play(knife);
    assert.equal(burst.cost(burst.add(heavy)),2);
  }
  {
    const f=run(87);
    f.play(defend);f.play(defend);
    assert.ok(foe(f).stun===1 && foe(f).weak>=5);
    const turn=run(87),was=turn.s.combatFlags.counter||0;
    turn.play(knife);
    assert.ok(team(turn).every(a=>!a.evade));
    assert.equal(turn.s.combatFlags.counter,was+18);
  }
  {
    const f=run(88);
    const proof=f.s.hand.find(t=>t.uid===f.m.proof);
    assert.ok(f.cost(proof)>0);
    f.play("sniper-line","zero"); f.end(); f.reload();
    assert.ok(has(f.s.hand,proof.uid) && f.cost(proof)===0);
    const unsigned=run(88);
    const uid=unsigned.m.proof;
    unsigned.s.combatFlags.resonance=0;
    unsigned.use(unsigned.s.hand.find(t=>t.uid===uid));
    assert.ok(has(unsigned.s.exhaustedPile,uid));
    assert.ok(unsigned.s.combatFlags.resonance>=2);
  }
  {
    const f=run(89);
    const ids=f.s.hand.map(t=>t.uid);
    const hp=foe(f).hp;
    team(f)[0].hp=20;
    f.play(defend);f.play(defend);f.play(defend);
    assert.equal(hp-foe(f).hp,7);
    assert.equal(team(f)[0].hp,27);
    f.end();
    assert.ok(ids.every(id=>has(f.s.hand,id)));
  }
  {
    const f=run(90);
    const first=f.s.hand.find(t=>core.effectiveCard(t).type==="attack");
    f.end();f.reload();
    assert.ok(has(f.s.exhaustedPile,first.uid) && foe(f).burn>=3);
    foe(f).intentIndex=3;
    const heat=foe(f).burn;
    const before=team(f)[0].hp;
    f.end();
    assert.ok(team(f)[0].hp>before);
    assert.equal(foe(f).burn,Math.max(0,heat-12-2));
    assert.equal(f.s.hand.length,7);
  }
  {
    const f=run(91);
    const [a,b,c]=f.m.bid;
    const offer=f.s.hand.find(t=>t.uid===c);
    assert.equal(f.cost(offer),Math.max(0,core.effectiveCard(offer).cost-2));
    f.use(offer);
    assert.ok(has(f.s.discardPile,a) && has(f.s.discardPile,b));
    const pass=run(91);
    pass.end();
    assert.equal(pass.s.hand.length,4);
  }
  {
    const f=run(92),over=run(92);
    for (const x of [f,over]) for (let i=0;i<3;i++) x.play(defend);
    const hp=foe(f).hp,poison=foe(f).poison;
    f.play(defend); over.play(heavy);
    assert.ok(foe(f).poison===poison+4 && hp-foe(f).hp===15);
    assert.ok(over.s.log.some(line=>line.includes("沙漏") && line.includes("7 傷害")) && team(over)[0].stress>=7);
  }
  {
    const f=run(93);
    const [cost,guest]=arrange(f,heavy,["sniper-line","zero"]);
    const before=f.s.energy;
    f.play(knife);
    assert.ok(has(f.s.exhaustedPile,cost.uid));
    assert.ok(has(f.s.hand,guest.uid));
    assert.equal(f.s.energy,before+2);
  }
  {
    const f=run(94),fight=run(94);
    for (const x of [f,fight]) {
      for(const a of team(x)){a.block=0;a.evade=0}
      foe(x).intents=structuredClone(foe(x).intents);
      foe(x).intents[0].amount=12;
    }
    const hp=team(f)[0].hp;
    f.end();
    assert.equal(team(f)[0].hp,hp);
    fight.play(knife);
    const enemy=foe(fight).hp;
    fight.end();
    assert.equal(enemy-foe(fight).hp,28);
    assert.ok(team(fight)[0].hp<hp);
  }
  {
    const f=run(95);
    f.play(knife); f.play(defend);
    for (const a of team(f)) a.block=6;
    const hp=team(f)[0].hp;
    f.end();
    assert.equal(foe(f).poison,4);
    assert.equal(team(f)[0].hp,hp);
    assert.equal(f.m.white+f.m.red,0);
  }
  {
    const f=run(96);
    f.play(defend);f.play(knife);
    assert.equal(foe(f).stun,1);
    const gap=run(96);
    gap.play(defend);
    const size=gap.s.hand.length;
    gap.play("sniper-line","zero");
    assert.equal(gap.s.hand.length,size+1);
    assert.equal(foe(gap).intentIndex,1);
  }
  {
    const f=run(97);
    const [other]=arrange(f,["mental-link","zhan-lan"]);
    f.play("sniper-line","zero");
    assert.ok(has(f.s.hand,other.uid));
    const evades=team(f).map(a=>a.evade);
    f.use(other);
    assert.deepEqual(team(f).map((a,i)=>a.evade-evades[i]),[1,0,1]);
    const repeat=run(97);
    const first=repeat.add("sniper-line","zero"),base=repeat.s.combatFlags.counter||0;
    repeat.use(first);repeat.play("sniper-line","zero");
    assert.ok(has(repeat.s.hand,first.uid));
    assert.equal(repeat.s.combatFlags.counter,base+14);
  }
  {
    const swap=run(98),same=run(98);
    foe(same).intents=[foe(same).intents[0]];
    swap.end();same.end();
    assert.equal(foe(same).stun,1);
    assert.equal(foe(swap).stun,0);
    assert.equal(swap.s.energy,same.s.energy+1);
  }
  {
    const f=run(99),ticket=f.add(defend);
    f.use(ticket);f.play(heavy);f.play(defend);
    f.end(); f.reload();
    assert.ok(has(f.s.hand,ticket.uid));
    const hp=foe(f).hp;
    f.play(defend);
    assert.equal(foe(f).hp,hp);
    const baseline=structuredClone(f.s);
    baseline.combatFlags.fusion.m.done=true;
    const normal=core.playCard(baseline,ticket.uid,baseline.selectedTargetId);
    f.use(ticket);
    assert.equal(normal.activeEnemies[0].hp-foe(f).hp,15);
  }
  {
    const yes=run(100),later=run(100),never=run(100);
    const burst=f=>{
      const t=f.add(knife);
      const base=structuredClone(f.s);
      base.combatFlags.fusion.m.done=true;
      const normal=core.playCard(base,t.uid,base.selectedTargetId);
      f.use(t);
      return normal.activeEnemies[0].hp-foe(f).hp;
    };
    later.end();
    const now=burst(yes);
    assert.equal(now,16);
    assert.equal(burst(later),24);
    assert.ok(team(later)[0].stress>=8);
    never.end();never.reload();
    for (const a of team(never)) a.stress=36;
    foe(never).intentIndex=3;
    never.end();
    assert.ok(team(never).every(a=>a.stress<=21));
    assert.equal(never.s.hand.length,7);
  }
}
