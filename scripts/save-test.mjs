import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

export function exampleSlots(core) {
  const start = core.createInitialState();
  start.onboarding = {stage:"confirm", completed:false, draft:{
    name:"遠征者", gender:"male", professionId:"emergency-medic", personalityId:"calm"
  }};
  const combat = core.chooseStoryOption(core.confirmPlayerCreation(start),"start");
  assert.equal(combat.screen,"combat");
  start.onboarding.draft.name = "守望者";
  let home = core.confirmPlayerCreation(start);
  for (let i=0; i<120 && home.screen !== "hub"; i++) {
    if (home.screen === "story") {
      home = core.chooseStoryOption(home,home.pending.kind === "tutorial-choice-2" ? "rest" : "search");
      continue;
    }
    assert.equal(home.screen,"combat");
    const score = token => {
      const card = core.effectiveCard(token);
      return (card.damage||0) + (card.damageAll||0)*2 + (card.gainEnergy||0)*8 + (card.draw||0)*2;
    };
    const play = home.hand.filter(card=>core.getCardCost(home,card)<=home.energy).sort((a,b)=>score(b)-score(a))[0];
    home = play ? core.playCard(home,play.uid,home.selectedTargetId) : core.endPlayerTurn(home);
  }
  assert.equal(home.screen,"hub");
  if (home.prelude) home.prelude = {page:null,frame:0};
  const old = {party:[{id:"zheng-zha"},{id:"zero"}], deck:["combat-knife","blood-awakening","blood-awakening"],
    rewardPoints:777, sideStories:4, clears:2, purchased:{}};
  return [home,combat,old];
}

export async function verifySaves() {
  await import("../src/game-save.js");
  const api = globalThis.MainGodSave;
  const core = globalThis.MainGodCore;
  const sample = exampleSlots(core);
  const [hub,combat,legacy] = sample;
  assert.deepEqual([1,2,3].map(api.key),["main-god-card-mvp","main-god-card-mvp-2","main-god-card-mvp-3"]);
  assert.throws(()=>api.key(4));
  assert.equal(api.read(null).screen,"onboarding");
  const result = api.unpack(api.pack(sample.map((state,i)=>({slot:i+1,state}))));
  assert.equal(result.length,3);
  assert.equal(result[0].state.playerProfile.name,"守望者");
  assert.deepEqual(result[1].state.hand,combat.hand);
  assert.deepEqual(result[1].state.activeEnemies,combat.activeEnemies);
  assert.equal(result[2].state.rewardPoints,1077);
  assert.ok(result[2].state.campaign.infiniteUnlocked);
  const raw = s => api.unpack(JSON.stringify(s))[0].state;
  for (const version of [3,4,5,6,7,8]) {
    const restored = raw({...hub,version});
    assert.equal(restored.version,core.createInitialState().version);
    assert.equal(restored.rewardPoints,hub.rewardPoints);
    assert.deepEqual(restored.deck,hub.deck);
  }
  assert.equal(raw(legacy).rewardPoints,1077);
  assert.equal(api.unpack("\uFEFF"+JSON.stringify(hub))[0].state.teamName,hub.teamName);
  assert.equal(raw(core.createInitialState()).screen,"onboarding");
  const discovered = {...hub.playerGrowth,captain:{discovered:["001","011","041"]}};
  assert.deepEqual(raw({...hub, playerGrowth:discovered}).playerGrowth.captain.discovered,discovered.captain.discovered);
  let mission = core.beginScenario(hub,"alien");
  if (mission.screen === "recruit") mission = core.chooseRecruit(raw(mission), mission.pending.candidates[0]);
  if (mission.screen === "scenario-intro") mission = core.continueScenarioIntro(raw(mission));
  assert.equal(raw(mission).screen,"map");
  const node = mission.run.map.layers[0].find(item=>item.encounterId);
  const battle = core.chooseMapNode(mission,node.id);
  assert.equal(raw(battle).activeEncounterId,battle.activeEncounterId);
  assert.equal(raw(core.endPlayerTurn(battle)).turn,battle.turn+1);
  assert.throws(()=>api.unpack("["),/JSON/);
  assert.throws(()=>api.unpack(JSON.stringify(hub).replace(/^\{/,'{"__proto__":{"polluted":true},')));
  assert.equal(({}).polluted,undefined);
  for (const invalid of [
    null, {}, [], {version:8}, {version:3}, {clears:0}, {...hub,version:99}, {...hub,version:"8"},
    {...hub,screen:"unknown"}, {...hub,screen:"combat"}, {...hub,party:[{id:"constructor"}]},
    {...hub,campaign:null}, {...hub,deck:[{cardId:"not-found"}]}, {...hub,rewardPoints:-2},
    {...hub,playerGrowth:{...hub.playerGrowth,purchasedTags:["invalid"]}},
    {...hub,playerGrowth:{...hub.playerGrowth,captain:{discovered:["999"]}}},
    {...combat,combatFlags:{fusion:{id:"001",m:null}}},
    {...hub,equipped:{"player-avatar":"unknown"}}, {...hub,party:[...hub.party,hub.party[0]]},
    {...hub, log:["<img src=x>"]}, {...hub,teamName:'" data-bad="bad'}, {...hub,practice:{}},
    {...combat,hand:[{cardId:"wrong"}]}, {...combat,activeEnemies:[]},
    {...combat, activeEncounterId:"bad"}, {...combat,playerProfile:{personalityId:"bad"}},
    {...hub, nested:{constructor:{prototype:{modified:true}}}},
    {...hub, run:{scenarioId:"invalid"}}, {...hub, playerGrowth:{art:"javascript:example"}},
    {format:"other",schema:1,slots:[]}, {format:api.key(1),schema:4,slots:[{slot:1,state:hub}]},
    {format:api.key(1),schema:1,slots:[{slot:2,state:hub},{slot:2,state:combat}]}
  ]) assert.throws(()=>raw(invalid));
  const values = new Map(sample.map((s,i)=>[api.key(i+1),JSON.stringify(s)]));
  const original = new Map(values);
  const storage = {getItem:k=>values.get(k) ?? null, setItem:(k,v)=>values.set(k,v)};
  const key = api.key(1);
  const value = values.get(key);
  assert.throws(()=>api.write(storage,1,null,hub),/變動/);
  assert.throws(()=>api.write(storage,1,value,{...hub,version:42}));
  assert.throws(()=>api.write({...storage,setItem(){throw new Error("quota");}},1,value,combat),/儲存/);
  assert.deepEqual(values,original);
  const broken = "{bad";
  values.set(key,broken);
  assert.throws(()=>api.write(storage,1,broken,combat));
  assert.equal(values.get(key),broken);
  values.set(key,value);
  const done = api.write(storage,1,value,combat);
  assert.equal(done.raw,values.get(key));
  assert.deepEqual(done.state.hand,combat.hand);
  for (const n of [2,3]) assert.equal(values.get(api.key(n)),original.get(api.key(n)));
}

// Sample each formal scenario and intermittent screens. Advance map layers in
// this private fixture only, so the suite is independent of win rate and RNG.
function verifyScenarios() {
  const core = globalThis.MainGodCore;
  const start = core.createPracticeState();
  delete start.practice;
  const ids = Object.keys(core.scenariosById).filter(id=>id!=="tutorial");
  start.campaign.unlockedScenarios = [...ids];
  start.campaign.completedScenarios = [...ids];
  let count = 0;
  function check(s) {
    const restored = globalThis.MainGodSave.unpack(JSON.stringify(s))[0].state;
    assert.equal(restored.screen,s.screen);
    assert.equal(restored.run?.scenarioId,s.run?.scenarioId);
    assert.equal(restored.rewardPoints,s.rewardPoints);
    assert.equal(restored.turn,s.turn);
    count++;
  }
  for (const id of ids) {
    let run = core.beginScenario(start,id);
    if (run.screen==="recruit") {
      check(run);
      run = core.chooseRecruit(run,run.pending.candidates[0]);
    }
    if (run.screen==="scenario-intro") {
      check(run);
      run = core.continueScenarioIntro(run);
    }
    check(run);
    assert.equal(run.screen,"map",id);
    for (const [i,layer] of run.run.map.layers.entries()) {
      run.run.currentLayer = i;
      const node = layer.find(n=>n.type==="event") || layer[0];
      let s = core.chooseMapNode(run,node.id);
      check(s);
      for (let j=0; j<3 && s.screen==="event"; j++) {
        s = core.resolveEvent(s,s.pending.choices[0].id);
        check(s);
      }
      if (s.screen === "combat") {
        for (const enemy of s.activeEnemies) enemy.hp=1;
        const card = s.hand.find(t=>{
          const c = core.effectiveCard(t);
          return c.damageAll>0 || c.damage>0;
        });
        if (card) check(core.playCard(s,card.uid,s.selectedTargetId));
      }
    }
  }
  console.log("Verified "+count+" JSON snapshots across "+ids.length+" formal scenarios.");
}

// Optional regression source. Run only against a trusted, local release commit.
function releaseCore(revision) {
  assert.match(revision,/^[a-f\d]{7,40}$/i);
  const read = file => execFileSync("git",["show",revision+":"+file],{encoding:"utf8",maxBuffer:16777216});
  const box = vm.createContext({});
  box.window = box;
  for (const [,file] of read("index.html").matchAll(/<script src="\.\/(src\/[^"]+)"/g)) {
    vm.runInContext(read(file),box,{filename:file});
    if (file === "src/game-core.js") break;
  }
  return box.MainGodCore;
}

async function browserTest() {
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
  const revision = process.argv.find(arg=>arg.startsWith("--from="))?.slice(7);
  const slots = exampleSlots(revision ? releaseCore(revision) : globalThis.MainGodCore).map(s=>JSON.stringify(s));
  const url = new URL("../index.html",import.meta.url).href;
  const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,args:["--mute-audio"]});
  const errors = [];
  const key = globalThis.MainGodSave.key;
  const open = async (width, height) => {
    const mobile = width < 650;
    const page = await browser.newPage({viewport:{width,height},hasTouch:mobile, isMobile:mobile, reducedMotion:"reduce"});
    page.on("pageerror",error=>errors.push(error.message));
    page.setDefaultTimeout(6000);
    await page.goto(url);
    const click = q=>page.locator(q).first()[mobile?"tap":"click"]();
    const text = async q=>page.locator(q).textContent();
    const read = index=>page.evaluate(k=>localStorage.getItem(k),key(index));
    const set = (index,value)=>page.evaluate(([k,v])=>localStorage.setItem(k,v),[key(index),value]);
    const choose = value=>page.locator("[data-save-import]").setInputFiles({
      name:"backup.json",mimeType:"application/json",buffer:Buffer.from(value)
    });
    const select = (name,n)=>page.selectOption("[data-save-"+name+"]",String(n));
    const settings = ()=>click('[data-action="journal"][data-page="settings"]:visible');
    const download = async () => {
      const [d] = await Promise.all([page.waitForEvent("download"),click("[data-save-export]")]);
      assert.match(d.suggestedFilename(),/\.json$/);
      const chunks = [];
      for await (const chunk of await d.createReadStream()) chunks.push(chunk);
      return Buffer.concat(chunks).toString();
    };
    return {page,click,text,read,set,choose,select,settings,download};
  };
  try {
    // Each page owns a new ephemeral browser context. No personal profile is opened.
    const desk = await open(1440,900);
    for (let i=0;i<3;i++) await desk.set(i+1,slots[i]);
    await desk.page.evaluate(()=>localStorage.setItem("main-god-active-slot","2"));
    await desk.page.reload();
    await desk.page.locator(".screen-combat").waitFor();
    for (let i=0;i<3;i++) assert.equal(await desk.read(i+1),slots[i]);
    await desk.settings();
    assert.equal(await desk.page.inputValue("[data-save-range]"),"2");
    const single = await desk.download();
    assert.deepEqual(JSON.parse(single).slots[0].state.hand,JSON.parse(slots[1]).hand);
    await desk.click('[data-tab="saves"]');
    await desk.select("range","all");
    const backup = await desk.download();
    assert.deepEqual(JSON.parse(backup).slots.map(x=>x.slot),[1,2,3]);
    assert.deepEqual(JSON.parse(backup).slots.map(x=>x.state),slots.map(raw=>JSON.parse(raw)));
    await desk.choose(backup);
    await desk.page.locator(".save-check").waitFor();
    await desk.select("target",2);
    assert.ok(await desk.page.isDisabled("[data-save-confirm]"));
    await desk.click("[data-save-replace]");
    await desk.select("source",2);
    assert.ok(await desk.page.isDisabled("[data-save-confirm]"));
    await desk.click("[data-save-cancel]");
    for (let i=0;i<3;i++) assert.equal(await desk.read(i+1),slots[i]);
    await desk.click("#journal [data-close]");
    await desk.click('[data-action="end-turn"]');
    await desk.page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).turn === 2,key(2));
    assert.equal(await desk.read(1),slots[0]);
    assert.equal(await desk.read(3),slots[2]);
    await desk.page.close();

    const {page,click,text,read,set,choose,select,settings,download} = await open(390,844);
    const status = "[data-save-notice]";
    const confirm = "[data-save-confirm]";
    await settings();
    await choose(backup);
    await page.locator(".save-check").waitFor();
    assert.equal(await read(1),null);
    assert.equal(await page.inputValue("[data-save-target]"),"1");
    await click(confirm);
    assert.match(await text(status),/已匯入存檔 01/);
    assert.equal(JSON.parse(await read(1)).playerProfile.name,"守望者");
    const first = await read(1);
    assert.equal(await read(2),null);
    await choose(single);
    await page.locator(".save-check").waitFor();
    assert.equal(await page.inputValue("[data-save-target]"),"2");
    await click(confirm);
    assert.equal(await read(1),first);
    assert.equal(await read(3),null);
    const second = await read(2);
    assert.equal(JSON.parse(second).screen,"combat");
    await choose(slots[2]);
    await page.locator(".save-check").waitFor();
    assert.equal(await page.inputValue("[data-save-target]"),"3");
    await click(confirm);
    assert.equal(JSON.parse(await read(3)).rewardPoints,1077);
    const third = await read(3);
    for (const bad of ["{","{}",JSON.stringify({...JSON.parse(first),version:30}),
      JSON.stringify({...JSON.parse(first),teamName:"<b>markup</b>"})]) {
      await choose(bad);
      await page.waitForSelector(".save-error");
      assert.ok(await page.isHidden(confirm));
      assert.equal(await read(1),first);
    }
    await choose(single);
    await page.locator(".save-check").waitFor();
    await select("target",3);
    await click("[data-save-replace]");
    await page.evaluate(k=>{
      const base = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key,value) {
        if (key===k) throw new DOMException("No space","QuotaExceededError");
        return base.call(this,key,value);
      };
    },key(3));
    await click(confirm);
    assert.match(await text(status),/無法寫入/);
    assert.equal(await read(3),third);
    await choose(backup);
    await page.locator(".save-check").waitFor();
    await select("target",2);
    await click("[data-save-replace]");
    const newer = JSON.stringify({...JSON.parse(second),rewardPoints:530});
    await set(2,newer);
    await click(confirm);
    assert.match(await text(status),/欄位剛有變動/);
    assert.equal(await read(2),newer);
    assert.equal(await read(1),first);
    await choose(single);
    await page.locator(".save-check").waitFor();
    await select("target",1);
    await click("[data-save-replace]");
    await click(confirm);
    assert.match(await text(status),/已匯入存檔 01/);
    assert.deepEqual(JSON.parse(await read(1)).hand,JSON.parse(second).hand);
    assert.equal(await read(2),newer);
    assert.equal(await read(3),third);
    await click("#journal [data-close]");
    await page.locator(".screen-combat").waitFor();
    await click('[data-action="end-turn"]');
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).turn===2,key(1));
    await page.reload();
    await page.locator(".screen-combat").waitFor();
    assert.equal(JSON.parse(await read(1)).turn,2);
    // A newer save wins over an open stale tab, whose progress remains exportable.
    const competing = JSON.stringify({...JSON.parse(await read(1)),rewardPoints:900});
    await set(1,competing);
    await click('[data-action="end-turn"]');
    await page.locator(".save-warning").waitFor();
    assert.equal(await read(1),competing);
    await settings();
    const current = JSON.parse(await download()).slots[0].state;
    assert.notEqual(current.rewardPoints,900);
    await set(1,"{invalid");
    await page.reload();
    await page.locator(".save-warning").waitFor();
    assert.equal(await read(1),"{invalid");
    await settings();
    await click('[data-tab="saves"]');
    await click('[data-slot="2"]');
    await page.locator(".screen-combat").waitFor();
    assert.equal(await read(1),"{invalid");
    assert.equal(await read(2),newer);
    assert.equal(await read(3),third);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const index = readFileSync(new URL("../index.html",import.meta.url),"utf8");
  for (const [,path] of index.matchAll(/<script src="\.\/(src\/[^"]+)"/g)) {
    await import("../"+path);
    if (path==="src/game-captain.js") break;
  }
  await verifySaves();
  console.log("Save tests passed. Legacy migration, versions, validation and atomic writes verified.");
  if (process.argv.includes("--sweep")) verifyScenarios();
  if (process.argv.includes("--browser")) {
    await browserTest();
    console.log("Save browser tests passed. Isolated desktop to mobile import, auto-save and recovery verified.");
  }
}
