import assert from "node:assert/strict";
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
  await page.fill("#player-name-input","星河");
  for (const action of ["player-name","player-gender","player-profession","player-personality","confirm-player","story-option"]) {
    await click(action);
  }
  const original = await saved();
  assert.equal(JSON.parse(original).screen,"combat");
  await click("title");
  await click("practice");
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
  for (const [width,height] of [[1280,720],[390,844],[320,640]]) {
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
  assert.deepEqual(errors,[]);
  console.log("Browser playtest passed. Combat, purchases, growth, equipment, motion and save isolation verified.");
} finally {
  await browser.close();
}
