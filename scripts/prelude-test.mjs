// Exercise the real title, refusal, return and both tutorial rewards using
// isolated browser profiles. Includes file:// support for the desktop game.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
const require=createRequire(import.meta.url);

export async function verifyPrologue(browser,game) {
  const errors=[];
  const pages=[];
  async function fresh(phone=false) {
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1366,height:768},
      reducedMotion:phone?"reduce":"no-preference",hasTouch:phone});
    pages.push(page);
    page.setDefaultTimeout(14000);
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",req=>{if(/\/voice-.*\.wav$/.test(req.url())) errors.push(req.url())});
    await page.goto(String(game));
    await page.locator(".era-window").waitFor();
    return page;
  }
  const raw=p=>p.evaluate(()=>localStorage.getItem("main-god-card-mvp"));
  const read=async p=>JSON.parse(await raw(p));
  async function select(p,choice) {
    await p.locator('[data-answer="yes"]').click();
    await p.locator(".ink-book").waitFor();
    assert.equal((await read(p)).prelude.frame,0);
    assert.equal(await p.evaluate(()=>MainGodAudio.getState().track),"music.comic");
    assert.equal(await p.locator(".era-show video").count(),0);
    for(let i=1;i<5;i++) {
      await p.locator('[data-comic="next"]').click();
      assert.equal((await read(p)).prelude.frame,i);
      if (i===2) {
        await p.reload();
        await p.locator(".ink-book").waitFor();
        assert.equal((await read(p)).prelude.frame,2);
      }
    }
    assert.equal(await p.locator(".ink-choices button").count(),2);
    await p.locator('[data-comic="'+choice+'"]').click();
    await p.fill("#player-name-input","夜行");
    for(const step of ["player-name","player-gender","player-profession","player-personality","confirm-player","story-option"])
      await p.locator('[data-action="'+step+'"]').first().click();
    await p.locator(".squad-stage[data-ready]").first().waitFor();
    const start=await read(p);
    assert.equal(start.prelude.choice,choice);
    assert.equal(start.turn,1);
    const before=await raw(p);
    await p.reload();
    await p.locator(".squad-stage[data-ready]").first().waitFor();
    assert.ok((await raw(p))===before,"A reload must not reapply the opening reward");
    return start;
  }
  try {
    const p=await fresh();
    await p.waitForFunction(()=>document.querySelector(".era-show video")?.currentTime>0);
    assert.equal(await raw(p),null);
    await p.locator("[data-watch-op]").click();
    assert.equal(await p.locator(".screen-reel").count(),1);
    assert.equal(await p.locator(".era-show video").evaluate(v=>v.muted && v.playsInline && !v.loop),true);
    await p.keyboard.press("Escape");
    await p.waitForSelector(".threshold:not(.screen-reel)");
    await p.locator("[data-mg-install]").click();
    const link=p.locator(".mg-install-sheet input");
    assert.equal(await link.inputValue(),"https://kenzolck-source.github.io/Infinity/");
    await p.keyboard.press("Escape");
    await p.locator(".mg-install-sheet").waitFor({state:"detached"});
    await p.mouse.move(1,1);
    const phases=["classic","sky","flat","glass","shell","hazard","print"];
    await p.waitForFunction(()=>document.querySelector(".era-window").dataset.era==="sky",null,{timeout:6200});
    for (const era of [...phases.slice(2),phases[0]]) {
      await p.keyboard.press("ArrowRight");
      await p.locator('[data-era="'+era+'"]').waitFor();
      for (const key of ["yes","no"]) {
        const target=p.locator('[data-answer="'+key+'"]');
        assert.ok(await target.isVisible());
        assert.ok((await target.boundingBox()).width>=44);
      }
    }
    const started=await p.evaluate(()=>performance.now());
    await p.keyboard.press("n");
    await p.locator(".era-black").waitFor();
    assert.equal(await p.locator(".era-black strong").innerText(),"");
    await p.waitForSelector(".era-black.question");
    const elapsed=await p.evaluate(()=>performance.now())-started;
    assert.ok(elapsed>=4450 && elapsed<5400,"Refusal question appeared at "+elapsed);
    assert.equal(await p.locator(".era-black strong").innerText(),"你確定嗎？");
    await p.locator(".era-black").waitFor({state:"detached"});
    assert.equal(await p.locator(".era-window").getAttribute("data-era"),"classic");
    assert.equal(await raw(p),null);
    const sprint=await select(p,"run");
    await p.close();
    const phone=await fresh(true);
    assert.equal(await phone.locator(".era-show video[src]").count(),0);
    await phone.locator("[data-mg-install]").tap();
    assert.equal(await phone.locator(".mg-install-sheet[open]").count(),1);
    await phone.locator("[data-cancel]").tap();
    const help=await select(phone,"help");
    assert.equal(sprint.energy,help.energy+1);
    assert.equal(sprint.maxEnergy,help.maxEnergy+1);
    const starters=help.party.filter(a=>a.active);
    assert.ok(starters.length>0,"First battle must have a party");
    for(const ally of starters)
      assert.equal(ally.block,sprint.party.find(b=>b.id===ally.id).block+12);
    await phone.evaluate(()=>{
      const replacement=document.createElement("main");
      document.body.replaceChildren(replacement);
      const state={screen:"hub",prelude:{choice:"help",page:"return",frame:0}};
      const paint=()=>MainGodPrelude.mount(replacement,state,next=>{state.prelude=next;paint()});
      paint();
    });
    await phone.waitForFunction(()=>document.querySelector(".ink-zero")?.textContent==="00:00:00");
    await phone.locator('[data-comic="next"]').click();
    assert.equal(await phone.locator(".ink-zero").textContent(),"00:00:00");
    assert.deepEqual(errors,[]);
    console.log("Verified the 7 invitations, refusal timing, opening, voice-free comic, save continuity, both bonuses and the return clock.");
  } finally { await Promise.all(pages.map(p=>p.close())) }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const {chromium}=require(process.env.PLAYWRIGHT_PATH || "playwright");
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,args:["--mute-audio"]});
  try { await verifyPrologue(browser,new URL("../index.html",import.meta.url)) }
  finally {await browser.close()}
}
