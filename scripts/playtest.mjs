import assert from "node:assert/strict";
import { verifyHall, verifyHallMotion } from "./hall-test.mjs";
import { createRequire } from "node:module";

// Optional. The engine checks and the game do not require Playwright.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--mute-audio"]
});
try {
  // Exercise only player actions in a disposable context, including an interrupted formal save.
  const page = await browser.newPage({ viewport:{width:1440,height:900}, reducedMotion:"no-preference" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("requestfailed",request=>{
    if (!request.failure()?.errorText?.includes("ABORTED")) errors.push(request.url());
  });
  const first = selector => page.locator(selector).first();
  const click = action => first(`[data-action="${action}"]`).click();
  const card = name => page.locator(".hand-zone .skill-card:enabled").filter({hasText:name}).first();
  const saved = () => page.evaluate(()=>localStorage.getItem("main-god-card-mvp"));
  const center = async element => {
    const rect = await element.boundingBox();
    assert.ok(rect, "Invisible drag target");
    return [rect.x + rect.width/2, rect.y + rect.height/2];
  };
  async function aim(from,to) {
    await from.hover();
    await page.mouse.move(...await center(from));
    await page.mouse.down();
    await page.mouse.move(...await center(to), {steps:12});
    assert.ok(await to.evaluate(el=>el.classList.contains("drag-over")));
  }
  async function reveal(label) {
    const piece = first(".showpiece");
    assert.match(await piece.innerText(),label);
    await piece.waitFor({state:"detached"});
  }
  await page.goto(new URL("../index.html", import.meta.url).href);
  assert.equal(await saved(),null);
  await click("main-god-invite");
  for (let i = 0; i < 4; i++) await page.click('[data-comic="next"]');
  await page.click('[data-comic="help"]');
  await page.fill("#player-name-input","星河");
  for (const action of ["player-name","player-gender","player-profession","player-personality","confirm-player","story-option"]) {
    await click(action);
  }
  await first('.squad-stage[data-ready]').waitFor();
  assert.equal(await first(".squad-stage").getAttribute("data-head-ratio"),"2.5");
  await page.waitForFunction(()=>document.querySelectorAll('.enemy-unit [data-hive="infected-worker"][data-renderer="illustration"][data-active]').length===2);
  const original = await saved();
  assert.equal(JSON.parse(original).screen,"combat");
  await click("title");
  await click("practice");
  assert.equal(await page.locator(".rift-home").getAttribute("data-scene"),"platform");
  assert.equal(await first(".rift-name").innerText(),"楚軒");
  await page.click('.rift-menu [data-destination="deployment"]');
  const movie = first("dialog.skill-film[open]");
  const started = async (id) => {
    await page.waitForFunction(card => {
      const el = document.querySelector("dialog.skill-film[open]");
      const v = el?.querySelector("video");
      return el?.dataset.clip === card && v?.currentTime > .1 && v.videoWidth > 0;
    },id);
    assert.equal(await page.locator("video").count(),1);
  };
  // Recruitment, the story and the 3D viewer share a practice session. None
  // should load the mesh early, write the campaign slot or lock the next duel.
  await click("story-trial");
  await page.click('[data-character-id="zero"][data-action="recruit"]');
  const arrival = first("dialog.arrival-film[open]");
  await arrival.waitFor();
  assert.equal(await arrival.locator("#arrival-name").innerText(),"零點");
  await arrival.locator(".arrival-preview").click();
  await started("sniper-line");
  await page.keyboard.press("Escape");
  await movie.waitFor({state:"detached"});
  assert.equal(await arrival.isVisible(),true);
  assert.equal(await arrival.evaluate(el=>el.classList.contains("timed")),false);
  await arrival.locator('[data-star="mou-gang"]').click();
  assert.equal(await arrival.locator(".arrival-preview").count(),0);
  assert.equal(await arrival.locator("#arrival-name").innerText(),"牟剛");
  await page.keyboard.press("Escape");
  await arrival.waitFor({state:"detached"});
  await click("arrival");
  await arrival.locator(".arrival-skip").click();
  await click("continue-scenario-intro");
  await page.click('[data-option-id="alien-fixed-signal"]');
  assert.equal(await page.locator('script[src$="queen-model.js"]').count(),0);
  await page.click('[data-option-id="alien-fixed-commit"]');
  await first(".corridor-queen[data-active]").waitFor();
  await click("inspect-team");
  assert.equal(await page.locator(".change-forecast:visible").count(),5);
  await page.click('[data-option-id="alien-fixed-good-end"]');
  await arrival.waitFor();
  assert.equal(await arrival.locator("#arrival-name").innerText(),"鄭吒");
  await arrival.locator(".arrival-skip").click();
  await page.click('.breach-crate [data-id="barrier"]');
  await reveal(/折疊護盾/);
  await page.click('.breach-crate [data-id="surge"]');
  await reveal(/超載電池/);
  assert.match(await first(".breach-forecast").innerText(),/能量 3/);
  await click("continue-event-result");
  assert.equal(await page.locator(".combat-character").count(),4);
  await first(".enemy-unit .creature-stage[data-active]").waitFor();
  assert.equal(await first(".enemy-unit .creature-stage").getAttribute("data-renderer"),"illustration");
  assert.equal(await page.locator('script[src$="queen-model.js"]').count(),0);
  await click("observe-queen");
  const viewer = first("dialog.observatory[open]");
  await viewer.locator(".creature-stage[data-active]").waitFor();
  await viewer.locator("[data-pause]").click();
  await viewer.locator('button[data-move="cleave"]').click();
  assert.equal(await viewer.locator(".creature-stage").getAttribute("data-move"),"cleave");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await viewer.waitFor({state:"detached"});
  assert.equal(await page.locator('script[src$="queen-model.js"]').count(),1);
  await card("零點狙擊").click();
  await started("sniper-line");
  await movie.waitFor({state:"detached",timeout:12000});
  assert.equal(await first(".enemy-unit .creature-stage").getAttribute("data-move"),"hit");
  await click("end-turn");
  assert.equal(await first(".enemy-unit .creature-stage").getAttribute("data-move"),"cleave");
  await click("story-lobby");
  assert.equal(await saved(),original);
  await page.click('.trial-feature [data-page="films"]');
  assert.equal(await page.locator("[data-replay-skill]").count(),3);
  assert.equal(await page.locator("video").count(),0);
  await page.click('[data-replay-skill="strategist-calculation"]');
  await started("strategist-calculation");
  await movie.locator("[data-film-pause]").click();
  assert.ok(await movie.locator("video").evaluate(v=>v.paused));
  await movie.locator("[data-film-sound]").click();
  assert.ok(await movie.locator("video").evaluate(v=>v.muted));
  await page.keyboard.press("Escape");
  await movie.waitFor({state:"detached"});
  await page.click("[data-try-films]");
  assert.equal(await page.locator(".hand-zone .card-film").count(),3);
  for (const [id,label] of [["sniper-line","零點狙擊"],["strategist-calculation","楚軒推演"],["causality-bullet","因果率彈道"]]) {
    await card(label).click();
    await started(id);
    assert.ok(await page.locator("#app").evaluate(el=>el.inert));
    await page.keyboard.press("r");
    await movie.locator("[data-film-skip]").click();
    await movie.waitFor({state:"detached"});
    assert.equal(await page.locator(".cut-in").count(),0);
    assert.equal(await card(label).count(),0);
    assert.match(await first(".round").innerText(),/第 1 回合/);
    assert.equal(await saved(),original);
  }
  assert.equal(await first(".enemy-unit .hp").getAttribute("aria-valuenow"),"205");
  await click("practice-hub");
  assert.equal(await page.locator(".trial-squad .trial-face").count(),3);
  await page.click('.trial-squad [data-action="show-cast"]');
  const gallery=first(".cast-gallery[open]");
  await gallery.locator('.gallery-actor[data-ready="1"]').waitFor();
  assert.equal(await gallery.locator("[data-pick]").count(),218);
  assert.equal(await gallery.locator('[data-ratio][aria-pressed=true]').getAttribute("data-ratio"),"2.5");
  assert.equal(await gallery.locator('.gallery-actor').getAttribute("data-head-ratio"),"2.5");
  await gallery.locator("[data-pose=hit]").click();
  assert.equal(await gallery.locator(".gallery-actor").getAttribute("data-pose"),"hit");
  await gallery.locator('[data-ratio="3.5"]').click();
  assert.equal(await gallery.locator('.gallery-actor').getAttribute("data-head-ratio"),"3.5");
  await gallery.locator(".cast-search input").fill("芙莉");
  await gallery.locator('.gallery-actor[data-actor="frieren-mage"][data-ready]').waitFor();
  await gallery.locator("[data-dismiss]").click();
  await gallery.waitFor({state:"detached"});
  await page.click('.trial-squad [data-action="formation-trial"]');
  await first('.squad-stage[data-ready="4"][data-head-ratio="3.5"]').waitFor();
  await page.click('.top-tools [data-page="settings"]');
  assert.ok(await page.isChecked('[name="head-ratio"][value="3.5"]'));
  await page.check('[name="head-ratio"][value="2.5"]');
  await page.click("#journal [data-close]");
  for(const [id,n] of [["alien-queen",1],["alien-eggs",3],["alien-praetorian",1]]){
    if(id!=="alien-queen")await page.click(`.cast-switcher [data-id="${id}"]`);
    await first('.squad-stage[data-ready="4"]').waitFor();
    assert.equal(await first(".squad-stage").getAttribute("data-head-ratio"),"2.5");
    await page.waitForFunction(count=>document.querySelectorAll(".enemy-unit [data-renderer=illustration][data-active]").length===count,n);
    assert.equal(await page.locator(".hand-card-grid .skill-card").count(),5);
    assert.equal(await first(".hand-card-grid .skill-card strong").textContent(),"楚軒推演");
    assert.equal(await page.locator(".energy-dial .power-cell.powered").count(),7);
    assert.equal(await page.locator(".fan-rail .fan-slot").count(),5);
    if(id==="alien-queen"){
      const ids=()=>page.locator(".hand-card-grid .skill-card").evaluateAll(cards=>cards.map(c=>c.dataset.cardUid));
      const opening=await ids();
      await click("hand-style");
      assert.equal(await page.locator(".fan-rail").count(),0);
      assert.deepEqual(await ids(),opening);
      await click("hand-style");
      assert.deepEqual(await ids(),opening);
      assert.equal(await first(".fan-switch").getAttribute("aria-label"),"切換至並排手牌");
      assert.equal(await first(".energy-glass").getAttribute("data-energy"),"7");
      // The fan lays out its angles on mount. Measure them once the actual
      // transform transitions have finished, including on fast displays.
      await page.waitForFunction(() => [...document.querySelectorAll(".fan-leaf")].every(
        el => !el.getAnimations().some(a => a.transitionProperty === "transform")));
      assert.ok(await page.evaluate(()=>{
        const cards=Array.from(document.querySelectorAll(".fan-slot .fan-leaf"));
        const tilt=el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).b;
        const y=el=>el.getBoundingClientRect().top;
        return tilt(cards[0])<-.1 && tilt(cards[4])>.1 && y(cards[2])<y(cards[0]);
      }),"The two ends tilt out and the centre sits highest.");
      const sword=page.locator(".hand-card-grid .skill-card").nth(1);
      const refund=page.locator(".hand-card-grid .skill-card").nth(2);
      await refund.hover();
      await page.waitForFunction(()=>{
        const slot=document.querySelector(".fan-slot.raised");
        const b=slot?.querySelector(".fan-leaf").getBoundingClientRect();
        return b && b.height>slot.offsetHeight*1.25 && b.top<slot.getBoundingClientRect().top-40;
      });
      assert.equal(await first(".charge-flow").innerText().then(t=>t.replace(/\s/g,"")),"−3+1");
      assert.equal(await first(".energy-glass").getAttribute("aria-description"),"消耗 3，回復 1，餘下 5 能量");
      for(const gauge of [".energy-dial",".energy-bank"]){
        assert.equal(await page.locator(gauge+" .pay").count(),3);
        assert.equal(await page.locator(gauge+" .pay.receive").count(),1);
      }
      await page.mouse.move(1,1);
      assert.equal(await page.locator(".charge-flow,.energy-glass[aria-description],.power-cell.receive,.fan-slot.raised").count(),0);
      for(const width of [320,390,681]){
        await page.setViewportSize({width,height:850});
        await sword.hover();
        const host=width<=680?".squad-stage":".party-combat";
        await page.waitForFunction(selector=>document.querySelectorAll(selector+" .forecast-badge.ward").length===4,host);
        assert.ok(await page.evaluate(()=>{
          const roster=document.querySelector(".party-combat");
          const panel=roster.getBoundingClientRect();
          const reading=document.querySelector(".hand-reading").getBoundingClientRect();
          return roster.scrollWidth<=roster.clientWidth+1 && (!reading.width || reading.left>=panel.right);
        }),`Names, HP and forecasts need separate space at ${width}px`);
        await page.mouse.move(1,1);
        assert.equal(await page.locator(".forecast-badge").count(),0);
      }
      await page.setViewportSize({width:1440,height:900});
      await sword.hover();
      assert.equal(await page.locator(".energy-dial .power-cell.pay").count(),2);
      await Promise.all([
        page.waitForSelector('.fan-flight.cast .fan-face',{state:"attached"}),
        page.waitForSelector('.hud-burst.foe.major[data-value="−24"]',{state:"attached"}),
        page.waitForSelector('.hud-burst.ward[data-value="+8"] .ward-gem',{state:"attached"}),
        sword.click()
      ]);
      assert.equal(await first(".energy-glass").getAttribute("aria-label"),"能量 5 / 7");
      assert.equal(await page.locator(".energy-dial .power-cell.powered").count(),5);
      assert.equal(await first(".enemy-unit .hp").getAttribute("aria-valuenow"),"234");
      assert.equal(await page.locator(".party-combat .guard-value").count(),4);
      // Spend three, refund one. The second slot then holds the mage's card.
      await page.mouse.move(5,5);
      await Promise.all([
        page.waitForSelector('.hud-flux.returning',{state:"attached"}),
        page.keyboard.press("2")
      ]);
      assert.equal(await first(".energy-glass").getAttribute("data-energy"),"3");
      assert.equal(await first(".enemy-unit .hp").getAttribute("aria-valuenow"),"202");
      await page.keyboard.press("2");
      await page.keyboard.press("2");
      assert.equal(await first(".energy-glass").getAttribute("data-energy"),"0");
      assert.equal(await page.locator(".energy-dial .power-cell.powered").count(),0);
      await page.keyboard.press("r");
      assert.equal(await page.locator(".energy-dial .power-cell.powered").count(),5);
      await page.keyboard.press("1");
      assert.equal(await page.locator(".resonance.charged .lit").count(),3);
      await page.keyboard.press("e");
      assert.equal(await first(".energy-glass").getAttribute("aria-label"),"能量 6 / 5");
      assert.equal(await page.locator(".energy-dial .power-cell.overflow").count(),1);
      assert.equal(await page.locator(".resonance .lit").count(),0);
      for(const width of [681,768,820,940]){
        await page.setViewportSize({width,height:800});
        assert.ok(await page.evaluate(()=>{
          const bounds=selector=>document.querySelector(selector).getBoundingClientRect();
          const name=bounds(".enemy-headline h3"),hp=bounds(".enemy-unit .hp strong");
          const firstParty=bounds(".combat-character"),bar=bounds(".combat-columns");
          return name.right<hp.left && firstParty.left>=bar.left &&
            Number(getComputedStyle(document.querySelector(".command-rail")).zIndex)>0;
        }),`HP and finish-turn controls must stay clear at ${width}px`);
      }
      await page.setViewportSize({width:1440,height:900});
    }
    if(id==="alien-eggs"){
      assert.equal(await page.locator(".hud-burst,.hud-wound").count(),0);
      await page.locator(".fan-slot").nth(3).hover();
      await page.waitForFunction(()=>{
        const face=document.querySelector(".fan-slot.raised .fan-leaf");
        if(!face || face.getBoundingClientRect().height<face.offsetHeight*1.25)return false;
        return [...document.querySelectorAll(".enemy-unit .hp")].every(hp=>hp.getBoundingClientRect().bottom<face.getBoundingClientRect().top);
      });
      await page.mouse.move(1,1);
      // A second attack on the same target keeps the first number legible.
      await Promise.all([
        page.waitForSelector('.fan-flight.discard .fan-back',{state:"attached"}),
        page.waitForSelector('.fan-flight.draw .fan-back',{state:"attached"}),
        page.waitForSelector('.hud-burst.previous[data-for="tanjiro-kamado"][data-value="−8"]',{state:"attached"}),
        page.waitForSelector('.hud-burst[data-for="tanjiro-kamado"][data-value="−11"]',{state:"attached"}),
        page.keyboard.press("r")
      ]);
      assert.equal(await first(".energy-glass").getAttribute("aria-label"),"能量 5 / 5");
      assert.equal(await first('[data-unit="tanjiro-kamado"] .hp').getAttribute("aria-valuenow"),"73");
    }
    assert.equal(await saved(),original);
  }
  await click("practice-hub");
  await page.click('.trial-feature [data-page="films"]');
  await page.check('[name="cinematic"][value="portrait"]');
  await page.click("#journal [data-close]");
  await click("practice-battle");
  await card("釘書機反擊").click();
  assert.equal(await first(".combat-layout").evaluate(el=>getComputedStyle(el).opacity),"1","Do not fade the table on play.");
  const foe = first(".enemy-unit");
  await aim(card("零點狙擊"),foe);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.equal(await page.locator(".cast-trail,.drag-over,.aim-line").count(),0);
  await aim(card("零點狙擊"),foe);
  await page.mouse.up();
  assert.match(await first(".cut-in").innerText(),/零點狙擊/);
  assert.equal(await page.locator("video").count(),0);
  assert.equal(await page.locator(".enemy-unit.down").count(),1);
  await card("文件夾猛擊").click();
  await first(".end-turn").hover();
  assert.match(await first(".tactical-hint").textContent(),/結束回合/);
  await page.keyboard.press("r");
  for (const name of ["釘書機反擊","血統覺醒","流程整理"]) await card(name).click();
  await page.keyboard.press("q");
  await card("精神鏈接").click();
  await page.keyboard.press("r");
  await card("釘書機反擊").click();
  const [finish] = await Promise.all([
    page.waitForFunction(()=>{
      const hp = document.querySelector(".finishing .hp");
      return hp && [hp.getAttribute("aria-valuenow"),hp.querySelector("strong").textContent.split("/")[0]];
    }),
    card("血統覺醒").click()
  ]);
  assert.deepEqual(await finish.jsonValue(),["0","0"]);
  await first(".trial-result").waitFor();
  assert.equal(await page.locator(".trial-result .lit").count(),3);
  await click("practice-hub");
  await page.click("#hub-tab-shop");
  const flip = first(".shop-flip");
  await flip.click();
  assert.equal(await flip.getAttribute("aria-pressed"),"true");
  await click("buy-permanent");
  await reveal(/全隊刻印/);
  assert.equal(await page.locator(".infused").count(),1);
  await page.click('[data-store-page="deck"]');
  await page.click('[data-deck-filter="attack"]');
  assert.equal(await page.locator(".deck-row:visible").count(),2);
  assert.equal(await page.locator("[data-extract]:enabled").count(),0);
  await page.click("#hub-tab-growth");
  await page.hover('.attuned [data-amount="10"]');
  assert.match(await first(".attuned .future").innerText(),/95/);
  await page.click('.attuned [data-amount="10"]');
  await page.click('.attuned [data-amount="5"]');
  await reveal(/被動覺醒/);
  assert.equal(await first(".attuned .stat-value").innerText(),"100");
  assert.equal(await first(".attuned .future").innerText(),"");
  await page.click("#hub-tab-roster");
  await page.click('[data-roster-page="gear"]');
  const source = first(".choose-gear");
  const id = await source.getAttribute("data-gear");
  const zero = first('.equipment-console [data-holder="zero"]');
  await aim(source,zero);
  await page.mouse.up();
  assert.equal(await zero.getAttribute("data-current"),id);
  await reveal(/零點 · 已裝備/);
  await page.click("#hub-tab-deployment");
  await page.click('[data-action="practice-battle"][data-id="alien-queen"]');
  await first(".boss-seal").waitFor();
  for (const [width,height] of [[1280,720],[900,770],[667,375],[390,844],[320,640]]) {
    await page.setViewportSize({width,height});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  await page.click('[data-slide="1"]');
  await page.waitForFunction(()=>document.querySelector(".hand-card-grid").scrollLeft > 100);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForSelector('html[data-motion="reduced"]');
  assert.equal(await page.locator(".field-dust").count(),0);
  await click("practice-exit");
  await click("resume");
  await page.reload();
  assert.equal(await saved(),original);
  assert.equal(await first(".combat-layout").isVisible(),true);

  // A swipe must never play a card or consume the tap that follows.
  const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  phone.setDefaultTimeout(8000);
  phone.on("pageerror",e=>errors.push(e.message));
  await phone.goto(new URL("../index.html#formation",import.meta.url).href);
  await phone.waitForSelector('.squad-stage[data-ready="4"][data-head-ratio="2.5"]');
  await phone.locator('.top-tools [data-page="settings"]').tap();
  await phone.locator('[name="head-ratio"][value="3.5"]').check();
  await phone.locator("#journal [data-close]").tap();
  await phone.goto(new URL("../index.html?reopen#formation",import.meta.url).href);
  await phone.waitForSelector('.squad-stage[data-ready="4"][data-head-ratio="3.5"]');
  await phone.locator('.top-tools [data-page="settings"]').tap();
  await phone.locator('[name="head-ratio"][value="2.5"]').check();
  await phone.locator("#journal [data-close]").tap();
  await phone.waitForSelector('.squad-stage[data-head-ratio="2.5"]');
  const hand=phone.locator(".hand-card-grid .skill-card");
  const session=await phone.context().newCDPSession(phone);
  const [inspectX,y]=await center(hand.nth(1));
  const fire=(type,x)=>session.send("Input.dispatchTouchEvent",{
    type,touchPoints:x==null?[]:[{x,y,radiusX:4,radiusY:4}]
  });
  await fire("touchStart",inspectX);
  await phone.waitForSelector(".fan-reader");
  const peek=await phone.locator(".fan-reader").boundingBox();
  assert.ok(peek.x>=0 && peek.y>=0 && peek.x+peek.width<=390 && peek.y+peek.height<=844);
  await fire("touchEnd");
  await phone.waitForSelector(".fan-reader",{state:"detached"});
  assert.equal(await hand.count(),5,"Releasing a long press should not play a card.");
  assert.equal(await phone.locator(".energy-glass").getAttribute("data-energy"),"7");
  await hand.first().tap();
  assert.equal(await hand.count(),6);
  assert.equal(await phone.locator(".fan-flight,.fan-arc,.fan-spark,.fan-reader").count(),0);
  async function swipe(a,b) {
    await fire("touchStart",a);
    for(let n=1;n<=12;n++)await fire("touchMove",a+(b-a)*n/12);
    await fire("touchEnd");
  }
  await swipe(270,48);
  assert.ok(await phone.locator(".hand-card-grid").evaluate(row=>row.scrollLeft>100));
  await swipe(47,370);
  assert.equal(await hand.count(),6);
  const rowTop=await phone.locator(".hand-card-grid").evaluate(el=>el.getBoundingClientRect().top);
  await hand.first().tap();
  assert.equal(await hand.count(),5);
  assert.equal(await phone.locator(".enemy-unit .hp").first().getAttribute("aria-valuenow"),"234");
  assert.equal(await phone.locator(".energy-bank .power-cell.powered").count(),5);
  assert.equal(await phone.locator(".hud-flux,.impact-fx,.hud-glint,.hud-wound,.hud-chip,.hud-wave").count(),0);
  assert.equal(await phone.locator(".hand-card-grid").evaluate(el=>el.getBoundingClientRect().top),rowTop);
  assert.equal(await phone.locator('script[src$="queen-model.js"],video').count(),0);
  assert.equal(await phone.evaluate(()=>localStorage.getItem("main-god-card-mvp")),null);
  await phone.close();
  const game = new URL("../index.html", import.meta.url);
  await verifyHall(browser, game);
  await verifyHallMotion(browser, game);
  assert.deepEqual(errors,[]);
  console.log("Browser playtest passed. Lobby films, voice, signatures, routes, mobile swipe and tap, cast proportions, staggered hits, shields, energy refunds and overflow, skill movies, recruitment, story, Queen, purchases, growth, equipment, motion and save isolation verified.");
} finally {
  await browser.close();
}
