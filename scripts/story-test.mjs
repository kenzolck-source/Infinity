import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import "../src/queen-skeleton.js";
import "../src/queen-motion.js";
import "../src/cast-motion.js";

function verifyFormation(core) {
  const lobby=core.createPracticeState(), before=structuredClone(lobby);
  const campaign=core.createInitialState();
  assert.equal(core.startFormationPractice(campaign),campaign);
  assert.equal(core.startFormationPractice(lobby,"does-not-exist"),lobby);
  const owners=["chu-xuan","tanjiro-kamado","naruto-uzumaki","frieren-mage"];
  for(const battle of core.practiceBattles) {
    const fight=core.startFormationPractice(lobby,battle.id);
    assert.equal(fight.activeEncounterId,battle.id);
    assert.equal(fight.energy,7);
    assert.deepEqual(core.getActiveParty(fight).map(a=>a.id),owners);
    assert.equal(fight.hand.length,5);
    assert.deepEqual(fight.hand.slice(0,4).map(card=>card.ownerId),owners);
    assert.equal(core.startFormationPractice(fight),fight);
    const all=[...fight.hand,...fight.drawPile];
    assert.equal(new Set(all.map(card=>card.uid)).size,all.length);
    for (const id of owners) {
      assert.equal(all.find(card=>card.ownerId===id)?.cardId,core.charactersById[id].signatureCardId);
    }
  }
  let demo=core.startFormationPractice(lobby);
  const hp=()=>demo.activeEnemies[0].hp;
  const track=[hp()];
  for(const {uid} of demo.hand.slice(0,4)) {
    demo=core.playCard(demo,uid);
    track.push(hp());
  }
  assert.deepEqual(track,[258,258,234,202,126]);
  assert.equal(demo.turnStats.cardsPlayed,4);
  assert.deepEqual(lobby,before,"Four-member rehearsal mutated the workshop loadout");

  const files=new URL("../src/assets/",import.meta.url);
  for(const name of ["queen","guard","brood","outbreak"]){
    const bytes=readFileSync(new URL(`creatures/${name}.webp`,files));
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
  }
  const modelIds=Object.keys(core.charactersById);
  const modes={volume:0,relief:0};
  const poses=["shoot","guard","cast","strike","hit"];
  const kits=["twin","shield","staff","blade","fist","bow","pole","hammer","gun","heavy","spear","rifle","axe","mage"];
  for(const [index,id] of modelIds.entries()){
    const js=readFileSync(new URL(`fighters/${id}.js`,files),"utf8");
    assert.ok(js.startsWith("window.BattleWardrobe?.("),id);
    const [key,asset]=JSON.parse(`[${js.slice(js.indexOf("(")+1,js.lastIndexOf(")"))}]`);
    assert.equal(key,id);
    assert.ok(Object.hasOwn(modes,asset.mode));
    modes[asset.mode]++;
    assert.ok(asset.vertices<65536 && asset.vertices>0 && asset.triangles>0,id);
    const bytes=gunzipSync(Buffer.from(asset.mesh,"base64"));
    const end=asset.vertices*24;
    assert.equal(bytes.length,end+asset.triangles*6,id);
    for(let v=0;v<end;v+=24){
      let weight=0;
      for(let j=0;j<4;j++){
        assert.ok(bytes[v+14+j]<18,id);
        weight+=bytes[v+18+j];
      }
      assert.equal(weight,255,id);
    }
    for(let i=end;i<bytes.length;i+=2)assert.ok(bytes.readUInt16LE(i)<asset.vertices,id);
    const kit=kits[index%kits.length];
    const {solve,proportions}=globalThis.CastMotion;
    const standing={};
    for(const ratio of ["2.5","3.5"]){
      const actor={id,material:asset,kit,phase:0};
      const idle=solve(actor,.245,proportions[ratio]);
      standing[ratio]=idle;
      const rest=idle.rows.slice();
      for(const kind of poses) {
        actor.action={kind,start:0};
        actor.impact=kind==="hit"?{start:.18,weight:1}:null;
        const pose=solve(actor,.245,proportions[ratio]);
        assert.ok(pose.rows.every(Number.isFinite),`${id} ${ratio} ${kind}`);
        assert.ok(pose.rows.some((x,i)=>x!==rest[i]),`${id} ${ratio} ${kind} frozen`);
        assert.ok(pose.grips.flat().every(Number.isFinite));
        if(kit==="bow")assert.equal(pose.weapons[0]?.type,kit);
      }
    }
    assert.ok(standing["2.5"].face.size>standing["3.5"].face.size);
    assert.ok(standing["2.5"].head[1]<standing["3.5"].head[1]);
    assert.deepEqual(standing["2.5"].feet,standing["3.5"].feet);
  }
  assert.equal(modes.volume,8);
  assert.equal(modes.relief,modelIds.length-modes.volume);
  console.log(`Verified ${modelIds.length} fighter rigs in both proportions, three illustrated battle layouts and four opening skills.`);
}

function verifyFilms(core) {
  const movies = globalThis.MainGodMovies;
  const lobby = core.createPracticeState();
  const initial = structuredClone(lobby);
  let fight = core.startSignaturePractice(lobby);
  assert.deepEqual(lobby,initial);
  assert.equal(fight.activeEncounterId,"alien-queen");
  const campaign = core.createInitialState();
  assert.equal(core.startSignaturePractice(campaign),campaign);
  const originals = new Map([
    ["sniper-line","08bcbf0d8d7a25797e5d3b9507f8c6798f43fb4d1a47279075c0c3620e2ac30c"],
    ["strategist-calculation","4b2c38a021f2d4a1ac698f70989863ef365cb4145c32a1867258cbf35df08d3c"],
    ["causality-bullet","2f5ed03496ca3e51f5b9744d1f245190031c8f2a29e0f81d664e16bfb0b916fb"]
  ]);
  const all = [...fight.hand,...fight.drawPile];
  assert.equal(all.length,fight.deck.length+movies.clips.length);
  assert.equal(new Set(all.map(c=>c.uid)).size,all.length);
  for (const [index, clip] of movies.clips.entries()) {
    assert.equal(core.charactersById[clip.owner].signatureCardId,clip.card);
    assert.equal(fight.hand[0].cardId,clip.card);
    assert.equal(fight.hand[0].ownerId,clip.owner);
    assert.equal(movies.match(clip.owner,clip.card),clip);
    assert.equal(movies.match(clip.owner,"iron-guard"),undefined);
    assert.equal(movies.match("zheng-zha",clip.card),undefined);
    assert.equal(movies.match(clip.owner,core.effectiveCard({...fight.hand[0],upgraded:true}).id),clip);
    const dir = new URL("../src/assets/cinematics/",import.meta.url);
    const video = readFileSync(new URL(clip.file,dir));
    const still = readFileSync(new URL(clip.card+".webp",dir));
    assert.equal(still.toString("ascii",8,12),"WEBP");
    assert.equal(video.toString("ascii",4,8),"ftyp");
    if (originals.has(clip.card)) assert.equal(createHash("sha256").update(video).digest("hex"),originals.get(clip.card));
    const uid = fight.hand[0].uid;
    fight = core.playCard(fight,uid);
    assert.equal(fight.turnStats.cardsPlayed,index+1);
    assert.equal(fight.turn,1);
    assert.ok(!fight.hand.some(card=>card.uid===uid));
  }
  assert.ok([...originals.keys()].every(id=>movies.clips.some(clip=>id===clip.card)));
  assert.deepEqual(lobby,initial);
}

function verifyActor() {
  const { bones, head, jaw, tail } = globalThis.QueenSkeleton;
  const { animate, palette } = globalThis.QueenMotion;
  const path = new URL("../src/assets/queen-model.js",import.meta.url);
  const source = readFileSync(path,"utf8");
  const model = JSON.parse(source.slice(source.indexOf("{"),source.lastIndexOf("}")+1));
  assert.equal(model.bones,bones.length);
  assert.ok(model.vertices < 65536 && model.vertices > 0);
  const binary = gunzipSync(Buffer.from(model.geometry,"base64"));
  const offset = model.vertices * 24;
  assert.equal(binary.length,offset+model.triangles*6);
  const used = new Set();
  for (let i=0;i<offset;i+=24) {
    let total=0;
    for (let j=0;j<4;j++) {
      const bone=binary[i+14+j], weight=binary[i+18+j];
      if (weight) used.add(bone);
      assert.ok(bone < bones.length);
      total+=weight;
    }
    assert.equal(total,255,"Incorrect skin weight");
  }
  for (let i=offset;i<binary.length;i+=2) assert.ok(binary.readUInt16LE(i)<model.vertices);
  for (const bone of [head,jaw,tail.links.at(-1)]) assert.ok(used.has(bone),"Unweighted attack joint");
  assert.equal(model.textures.length,3);
  for (const url of model.textures) {
    const bytes = Buffer.from(url.split(",")[1],"base64");
    assert.equal(bytes.toString("ascii",8,12),"WEBP");
  }
  const poses = new Set();
  for (const [kind,time] of [["idle",0],["idle",1.55],["attack",.48],["cleave",.41],["stress",.68],["guard",.6],["hit",.13],["fall",.47]]) {
    const pose = animate({
      move:{ kind,time }, impact:{ side:1, time:kind==="hit" ? time : -1, force:kind==="hit"?1:0 },
      clock:kind==="idle" ? time : 0, gaze:{x:0,y:0}
    });
    const rows = new Float32Array(12*bones.length);
    palette(pose.transforms,rows);
    assert.ok(rows.every(Number.isFinite));
    assert.equal(pose.transforms.length,model.bones);
    if (kind==="stress") assert.ok(pose.gape>.7,"Scream should open the jaw");
    if (kind==="cleave") assert.ok(pose.reach>.9,"Cleave should strike forward");
    assert.ok(!poses.has(rows.join(",")),`Unexpected identical pose for ${kind}`);
    poses.add(rows.join(","));
  }
}

function verifyStory({ core, data, launchEventForScenario, launchOpeningFateEvent }) {
  verifyActor();
  verifyFilms(core);
  verifyFormation(core);
  const { episodes, title, transmissions } = globalThis.MainGodStories;
  const worlds = data.scenarios.filter(s => s.id!=="tutorial");
  const hooks = new Set();
  const spoken = new Set();
  for (const { id } of worlds) {
    const episode = episodes[id];
    assert.ok(episode?.place && episode.beats.length === 4 && episode.beats.every(Boolean),id);
    assert.ok(!hooks.has(episode.beats[0]),`Duplicate incident in ${id}`);
    hooks.add(episode.beats[0]);
    assert.equal(transmissions[id]?.length,4,`Missing squad exchange in ${id}`);
    for (const line of transmissions[id]) {
      assert.ok(line && !spoken.has(line),`Repeated field dialogue in ${id}`);
      spoken.add(line);
    }
    let state = launchEventForScenario(id);
    for (let stage=1;stage<=3;stage++) {
      assert.equal(state.pending.stage,stage);
      const { choices } = state.pending;
      assert.equal(new Set(choices.map(v=>title(id,v))).size,choices.length,`${id} act ${stage} repeats a visible choice`);
      const saved = JSON.stringify(state);
      const available = choices.map(option=>core.eventChoiceInfo(state,option));
      assert.equal(JSON.stringify(state),saved,"Reading the next outcome changed a save");
      assert.ok(available.every(v=>v.endings>0));
      const follow = available.findIndex(v=>!v.detour);
      assert.ok(follow>=0,`No continuation in ${id}`);
      state = core.resolveEvent(state,choices[follow].id);
      if (stage===3) {
        const { preview } = available[follow];
        const result = state.pending.result;
        assert.deepEqual(preview.members,result.settled.members);
        assert.equal(preview.pressure,result.settled.pressure);
        assert.ok(result.steps.every((step,i)=>step.id===result.path[i] && !step.detour));
        assert.equal(result.steps.length,3);
        assert.equal(core.continueEventResult(state).run.lastStory.title,result.title);
      }
    }
  }
  function follow(state, suffix) {
    const route=state.pending.routes.find(r=>r.id.endsWith(suffix));
    assert.ok(route,suffix);
    for (const key of ["stage1","stage2","final"]) state=core.resolveEvent(state,route[key].id);
    assert.equal(state.screen,"event-result");
    return state;
  }
  const scene = "shangri-la-frontier-lycagon";
  const supplies = launchEventForScenario(scene);
  const discount = follow(supplies,"fixed-resource-route");
  assert.ok(core.shopFateDiscountRate(discount)>core.shopFateDiscountRate(supplies));
  const revisit = structuredClone(supplies);
  revisit.campaign.fateArchive = discount.campaign.fateArchive;
  assert.equal(core.shopFateDiscountRate(follow(revisit,"fixed-resource-route")),core.shopFateDiscountRate(discount));
  const rest = structuredClone(supplies);
  const active = rest.party.filter(m=>m.active);
  active[0].hp-=10;
  active[1].hp-=1;
  active[2].hp=0;
  const healed = follow(rest,"fixed-balance-route");
  const hp=m=>healed.party.find(p=>p.id===m.id).hp;
  assert.equal(hp(active[0]),active[0].hp+8);
  assert.equal(hp(active[1]),active[1].maxHp);
  assert.equal(hp(active[2]),0);

  const alien = launchOpeningFateEvent("alien",["zheng-zha"]);
  const middle = core.resolveEvent(alien,"alien-fate-core");
  const alternate = middle.pending.choices.find(choice=>core.eventChoiceInfo(middle,choice).detour);
  const changed = core.resolveEvent(middle,alternate.id);
  assert.ok(core.eventSteps(changed.pending)[1].detour);
  const final = follow(alien,"fixed-good-route");
  assert.ok(final.pending.result.arrivals.includes("zheng-zha"));
  const owned = structuredClone(alien);
  owned.party = final.party;
  const duplicate = follow(owned,"fixed-good-route");
  assert.equal(duplicate.rewardPoints-owned.rewardPoints,700);
  assert.deepEqual(duplicate.pending.result.arrivals,[]);

  const lobby = core.createPracticeState();
  const original = JSON.stringify(lobby);
  for (const leader of ["zero","mou-gang","li-xiaoyi"]) {
    const assembled = core.chooseRecruit(core.startStoryPractice(lobby),leader);
    assert.equal(assembled.run.arrivals[0],leader);
    assert.equal(new Set(assembled.run.arrivals).size,3);
    assert.ok(assembled.party.filter(m=>m.active).every(m=>m.hp<m.maxHp && m.stress===20));
    const checkpoint = core.continueScenarioIntro(assembled);
    const before = JSON.stringify(checkpoint);
    const result = follow(checkpoint,"fixed-good-route");
    const rescue = core.continueEventResult(result);
    assert.equal(rescue.screen,"combat");
    assert.equal(rescue.activeEncounterId,"alien-queen");
    assert.equal(rescue.party.filter(m=>m.active).length,4);
    assert.ok(rescue.party.find(m=>m.id==="zheng-zha")?.active);
    assert.equal(core.storySupplyOffers(result).length,2);
    assert.equal(core.chooseStorySupply(result,"piercing"),result);
    const guard = core.chooseStorySupply(result,"barrier");
    assert.equal(guard.sideStories,0);
    const protectedSquad = core.continueEventResult(guard);
    const blocks = state=>core.getAliveActiveParty(state).map(v=>v.block);
    assert.deepEqual(blocks(protectedSquad),blocks(rescue).map(n=>n+10));
    const surge = core.chooseStorySupply(guard,"surge");
    assert.equal(surge.sideStories,0);
    const powered = core.continueEventResult(surge);
    assert.equal(powered.energy,rescue.energy+1);
    assert.deepEqual(blocks(powered),blocks(rescue));
    assert.equal(core.endPlayerTurn(powered).energy,core.endPlayerTurn(rescue).energy);
    assert.equal(core.chooseStorySupply(surge,"surge").sideStories,1);
    const draw = structuredClone(result);
    draw.run.temporaryPowers.push({id:"extra-draw",effect:"openingDraw",amount:1});
    assert.equal(core.continueEventResult(draw).hand.length,rescue.hand.length+1);
    assert.equal(JSON.stringify(checkpoint),before,"Rehearsal changed its replay checkpoint");
  }
  assert.equal(JSON.stringify(lobby),original,"Rehearsal overwrote the workshop loadout");
  assert.deepEqual(core.storySupplyOffers(final),[],"Supplies leaked into a campaign");
  const chapter = core.continueScenarioIntro(core.chooseRecruit(core.startStoryPractice(lobby),"zero"));
  const resolve = (...ids)=>ids.reduce((s,id)=>core.resolveEvent(s,"alien-"+id),chapter);
  const risk = resolve("fate-risk","risk-overdraw","risk-overdraw-high-score");
  const ammo = core.chooseStorySupply(risk,"piercing");
  assert.equal(ammo.rewardPoints,100);
  assert.equal(core.chooseStorySupply(ammo,"barrier").rewardPoints,1100);
  assert.equal(core.chooseStorySupply(ammo,"piercing").rewardPoints,1600);
  const gear = resolve("fate-core","core-stabilize","core-stabilize-sealed-reward");
  assert.equal(gear.equipped.zero,gear.run.acquiredEquipmentIds[0]);
  assert.ok(gear.equipped.zero);
  const rare = resolve("fate-core","core-stabilize","core-stabilize-rare-pattern");
  assert.equal(core.chooseStorySupply(rare,"barrier").rewardPoints,25);
  console.log(`Verified ${worlds.length} incidents, branch previews, settlements, skill films and packed Queen rig.`);
}

export { verifyStory };
