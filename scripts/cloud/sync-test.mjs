// Run with PLAYWRIGHT_PATH set if Playwright is not installed by the project.
// Default: offline D1 in memory. --live: temporary, automatically deleted vault.
// --site runs against the released game. No browser profile or real save is used.
import {strict as assert} from "node:assert";
import {createRequire} from "node:module";
import {readFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {memoryWorker,endpoint} from "./worker-test.mjs";
import {exampleSlots} from "../save-test.mjs";

const html=readFileSync(new URL("../../index.html",import.meta.url),"utf8");
for (const [,name] of html.matchAll(/<script src="\.\/(src\/[^"]+)"/g)) {
  await import("../../"+name);
  if (name==="src/game-captain.js") break;
}
await import("../../src/game-save.js");
const core=globalThis.MainGodCore;
const initial=exampleSlots(core).map(s=>JSON.stringify(s));
const flags=process.argv.slice(2);
const live=flags.includes("--live");
const site=flags.includes("--site");
const webkit=flags.includes("--webkit");
const base=site?"https://kenzolck-source.github.io/Infinity/":new URL("../../index.html",import.meta.url).href;
const previews=process.env.CLOUD_PREVIEW;
const engine=webkit?"webkit":"chromium";
const fake=live?null:await memoryWorker();
const require=createRequire(import.meta.url);
const pw=require(process.env.PLAYWRIGHT_PATH||"playwright");
const browser=await pw[engine].launch(webkit?{}:{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,
  args:["--mute-audio","--use-angle=d3d11","--enable-gpu"]});
const errors=[];
const requests=[];
const matched = (a,b)=>assert.ok(a===b,"Save mismatch: points "+JSON.parse(a)?.rewardPoints+" vs "+JSON.parse(b)?.rewardPoints);
let test="open", desk, phone;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function open(width,height,label) {
  const mobile=width<600;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const network={offline:false,lost:false};
  page.setDefaultTimeout(site?45000:10000);
  page.on("pageerror",e=>errors.push(e.name+" "+e.message.slice(0,90)));
  page.on("request",r=>{if(r.url().startsWith(endpoint)) requests.push(label+" "+r.method()+" "+r.url().split("/").at(-1));});
  if (fake) await page.route(endpoint+"/**",async route=>{
    if (network.offline) return route.abort("internetdisconnected");
    const r=route.request(), method=r.method(), url=r.url();
    const headers={...await r.allHeaders()};
    if (!site) headers.origin="null";
    // WebKit interception cannot fulfill 304. Exercise unconditional GETs with the simulator.
    if (webkit && method==="GET") delete headers["if-none-match"];
    const res=await fake.fetch(url,{method,headers,body:r.postDataBuffer()||undefined});
    if (network.lost && method==="PUT" && res.ok) { network.lost=false; return route.abort("failed"); }
    return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()});
  });
  const ready=()=>page.waitForFunction(()=>!!window.MainGodCloud && !!document.querySelector("#game-main"));
  const go=async(hash="")=>{await page.goto(base+hash,{waitUntil:"domcontentloaded"});await ready();};
  const reload=async()=>{await page.reload({waitUntil:"domcontentloaded"});await ready();};
  const click=selector=>page.locator(selector).first()[mobile?"tap":"click"]();
  const op=id=>click('[data-cloud-op="'+id+'"]');
  const panel=async()=>{
    if (await page.locator("dialog.cloud-panel[open]").count()) return;
    if (!await page.locator("[data-cloud-open]:visible:not(.cloud-toast)").count()) {
      await click('[data-action="journal"][data-page="settings"]:visible');
    }
    await click("[data-cloud-open]:visible:not(.cloud-toast)");
    await page.locator("dialog.cloud-panel[open]").waitFor();
  };
  const close=async()=>{
    if (await page.locator(".cloud-panel[open]").count()) await op("done");
    if (await page.locator("#journal[open]").count()) await click("#journal [data-close]");
  };
  const state=async()=>page.evaluate(()=>window.MainGodCloudStore.read());
  const synced=()=>page.waitForFunction(()=>document.querySelector(".cloud-panel[open]:not([aria-busy])[data-cloud-state=synced]"));
  const revision=()=>page.evaluate(async()=>(await MainGodCloudStore.access("link"))?.revision);
  const wake=()=>page.evaluate(()=>window.dispatchEvent(new Event("online")));
  const write=async(snapshot)=>page.evaluate(s=>{
    s.slots.forEach((raw,i)=>{if(raw!==null)localStorage.setItem(MainGodSave.key(i+1),raw);});
    localStorage.setItem("main-god-active-slot",s.active);
  },snapshot);
  const shot=async name=>{
    if (!previews || live && await page.locator(".cloud-code").count()) return;
    mkdirSync(previews,{recursive:true});
    await page.waitForTimeout(170);
    await page.screenshot({path:join(previews,engine+"-"+name+".png"),animations:"disabled"});
  };
  await go();
  return {page,click,op,panel,close,shot,state,write,wake,go,reload,synced,revision,network};
}
async function waitChange(device,prev,ms=15000) {
  for (let t=0;t<ms;t+=200) {
    const rev=await device.revision();
    if (rev && rev!==prev) return rev;
    await sleep(200);
  }
  throw new Error("No revision change");
}
async function diagnose(d) {
  if (!d) return;
  console.log(await d.page.evaluate(()=>({
    mode:document.querySelector(".cloud-panel[open]")?.dataset.cloudState,
    title:document.querySelector(".cloud-panel h3")?.textContent,
    note:document.querySelector("[data-cloud-message]")?.textContent,
    screen:document.querySelector("#game-main")?.className,
    storage:!!window.MainGodCloudWire?.available(),
    status:document.querySelector("[data-cloud-status]")?.textContent
  })).catch(()=>null));
}
try {
  desk=await open(1440,900,"pc");
  phone=await open(390,844,"phone");
  await desk.shot("title");
  await phone.shot("title-phone");
  test="invite";
  await phone.panel();
  await phone.shot("cloud-local");
  await phone.close();
  await desk.write({slots:initial,active:2});
  await desk.reload();
  await desk.page.locator(".screen-combat").waitFor();
  await desk.panel();
  await desk.shot("cloud-before");
  assert.equal(requests.length,0,"Opt-in required");
  test="start";
  await desk.op("start");
  await desk.page.locator(".cloud-code").waitFor();
  const code=(await desk.page.locator(".cloud-code").textContent()).replaceAll("-","");
  assert.equal(code.length,20);
  const first=await desk.revision();
  assert.ok(first);
  if (fake) {
    const row=fake.db.prepare("SELECT payload,envelope FROM infinity_v1").get();
    assert.ok(!row.payload.includes("遠征者") && !row.payload.includes(code) && !row.envelope.includes(code));
    await desk.shot("qr-temporary");
  }
  test="pair";
  await phone.go("#join="+code);
  await phone.page.locator("[data-cloud-code]").waitFor();
  assert.ok(!phone.page.url().includes("#join"));
  assert.equal((await phone.state()).slots.filter(Boolean).length,0);
  await phone.op("join");
  await phone.synced();
  await phone.shot("cloud-linked");
  assert.equal((await phone.state()).active,2);
  const slots=(await phone.state()).slots;
  for (let i=0;i<3;i++) matched(slots[i],initial[i]);
  assert.ok(await phone.page.evaluate(async v=>{
    try { await MainGodCloudWire.redeem(v); return false; }
    catch(e) { return e.message==="expired"; }
  },code));
  await phone.close();
  await desk.close();
  await phone.page.locator(".screen-combat").waitFor();
  await phone.shot("combat-joined");
  test="automatic mobile upload";
  await phone.click('[data-action="end-turn"]:visible');
  const second=await waitChange(phone,first);
  const round=(await phone.state()).slots[1];
  assert.ok(JSON.parse(round).turn>JSON.parse(initial[1]).turn);
  test="automatic PC download";
  await desk.wake();
  await waitChange(desk,first);
  matched((await desk.state()).slots[1],round);
  await desk.shot("combat-resumed");
  await phone.reload();
  await phone.page.locator(".screen-combat").waitFor();
  matched((await phone.state()).slots[1],round);
  test="offline pass";
  if (fake && !flags.includes("--simple")) {
    phone.network.offline=true;
    const alter=(raw,n)=>JSON.stringify({...JSON.parse(raw),rewardPoints:n});
    const old=await phone.state();
    await phone.write({slots:[alter(old.slots[0],3121),null,null],active:2});
    await phone.reload();
    await phone.panel();
    await phone.page.locator('.cloud-panel[data-cloud-state=offline]').waitFor();
    await phone.close();
    test="disjoint merge";
    await desk.write({slots:[null,alter(old.slots[1],4121),null],active:2});
    await desk.reload();
    await waitChange(desk,second);
    phone.network.offline=false;
    await phone.wake();
    await waitChange(phone,second);
    await phone.panel();
    await phone.synced();
    const third=await phone.revision();
    await phone.close();
    matched((await phone.state()).slots[1],alter(old.slots[1],4121));
    matched((await phone.state()).slots[0],alter(old.slots[0],3121));
    await desk.wake();
    await desk.page.waitForFunction(n=>JSON.parse(localStorage.getItem(MainGodSave.key(1))).rewardPoints===n,3121);
    assert.equal(await desk.revision(),third);
    matched((await desk.state()).slots[0],alter(old.slots[0],3121));
    test="same-slot conflict";
    phone.network.offline=true;
    await phone.write({slots:[null,alter(old.slots[1],5020),null],active:2});
    await phone.reload();
    await phone.panel();
    await phone.page.locator('.cloud-panel[data-cloud-state=offline]').waitFor();
    await phone.close();
    await desk.write({slots:[null,alter(old.slots[1],6500),null],active:2});
    await desk.reload();
    const fourth=await waitChange(desk,third);
    phone.network.offline=false;
    await phone.wake();
    await phone.panel();
    await phone.page.locator(".cloud-review").waitFor();
    matched((await phone.state()).slots[1],alter(old.slots[1],5020));
    await phone.shot("cloud-conflict");
    await phone.click('.cloud-review input[value=cloud]');
    await phone.op("solve");
    await phone.synced();
    matched((await phone.state()).slots[1],alter(old.slots[1],6500));
    const restore=await phone.page.evaluate(()=>MainGodCloudStore.access("recovery"));
    matched(restore.local.slots[1],alter(old.slots[1],5020));
    matched(restore.cloud.slots[1],alter(old.slots[1],6500));
    test="recoverable JSON backups";
    for (const [id,points] of [["saveLocal",5020],["saveCloud",6500]]) {
      await phone.click(".cloud-backups summary");
      const [download]=await Promise.all([phone.page.waitForEvent("download"),phone.op(id)]);
      const raw=readFileSync(await download.path(),"utf8");
      const recovered=globalThis.MainGodSave.unpack(raw);
      assert.equal(recovered.length,3);
      assert.equal(recovered.find(row=>row.slot===2).state.rewardPoints,points);
      assert.ok(!raw.includes(code) && !raw.includes('"master":') && !raw.includes('"revision":'));
      await download.delete();
    }
    await phone.close();
    test="lost acknowledgement";
    phone.network.lost=true;
    await phone.write({slots:[null,alter(old.slots[1],7321),null],active:2});
    await phone.reload();
    await phone.panel();
    await phone.page.locator('.cloud-panel:is([data-cloud-state=offline],[data-cloud-state=synced])').waitFor();
    assert.ok(!phone.network.lost);
    await phone.op("sync");
    await phone.synced();
    assert.notEqual(await phone.revision(),fourth);
    assert.ok(!await phone.page.locator(".cloud-review").count());
    await phone.close();
    test="local storage recovery";
    const expected=await phone.state();
    const mark=requests.length;
    await phone.page.evaluate(()=>localStorage.removeItem(MainGodSave.key(1)));
    await phone.reload();
    await phone.page.waitForFunction(()=>!!localStorage.getItem(MainGodSave.key(1)));
    assert.deepEqual(await phone.state(),expected);
    assert.ok(requests.slice(mark).every(v=>!v.startsWith("phone PUT")));
    const before=await phone.state();
    test="practice isolation";
    const n=requests.length;
    await phone.go("?try=1#routes");
    await phone.page.locator(".screen-map,.screen-scenario-intro").waitFor();
    await phone.page.waitForTimeout(350);
    assert.ok((requests.slice(n)).every(v=>!v.startsWith("phone PUT")));
    assert.deepEqual(await phone.state(),before);
    await phone.go();
    await phone.panel();
    await phone.op("sync");
    await phone.synced();
    await phone.close();
  }
  test="disconnect";
  await desk.panel();
  await desk.op("sync");
  await desk.synced();
  const retained=await desk.state();
  await desk.op("manage");
  await desk.op("unlink");
  await desk.op("unlinkNow");
  await desk.page.locator('[data-cloud-op="start"]').waitFor();
  assert.deepEqual(await desk.state(),retained);
  await phone.panel();
  await phone.op("sync");
  await phone.synced();
  await phone.op("issue");
  await phone.page.locator(".cloud-code").waitFor();
  const newCode=await phone.page.locator(".cloud-code").textContent();
  await phone.close();
  test="typed code";
  await desk.op("enter");
  await desk.page.fill("[data-cloud-code]",newCode.toLowerCase());
  await desk.op("join");
  await desk.synced();
  test="delete";
  await desk.op("manage");
  await desk.op("erase");
  await desk.op("eraseNow");
  await desk.page.locator('[data-cloud-op="start"]').waitFor();
  assert.deepEqual(await desk.state(),retained);
  await phone.panel();
  await phone.op("sync");
  await phone.page.locator(".cloud-panel[data-cloud-state=error]").waitFor();
  assert.ok((await phone.page.locator("[data-cloud-message]").textContent()).includes("找不到"));
  if (fake) assert.equal(fake.db.prepare("SELECT count(*) AS n FROM infinity_v1").get().n,0);
  assert.deepEqual(errors,[]);
  console.log(engine,live?"LIVE":"SIMULATED",site?"GitHub":"Local","passed paired saves, three slots, mobile turn, resume, reload,"+
    (fake && !flags.includes("--simple")?" offline, merge, backup downloads, lost ack, missing slot recovery, practice,":"")+" disconnect, typed code, deletion. Requests:",requests.length);
} catch (error) {
  console.log("Failed at",test,error.name,String(error.message).split("\n")[0]?.replace(/#join=[^\s]+/g,"#join=[private]").slice(0,120));
  console.log("Line",error.stack?.match(/sync-test\.mjs:\d+/g),"Requests",requests.slice(-15),errors);
  await diagnose(desk);
  await diagnose(phone);
  process.exitCode=1;
} finally {
  if (live) {
    for (const d of [desk,phone]) {
      if (!d) continue;
      const ok=await d.page.evaluate(async()=>{
        const link=await MainGodCloudStore.access("link");
        if (!link) return true;
        try {
          const api=await MainGodCloudWire.vault(link.master), current=await api.get();
          if (current) await api.remove(current.revision);
          return true;
        } catch(e) {return e.message==="missing";}
      }).catch(()=>false);
      if (!ok) { console.warn("Temporary test record cleanup requires verification"); process.exitCode=1; }
    }
  }
  fake?.db.close();
  await browser.close();
}
