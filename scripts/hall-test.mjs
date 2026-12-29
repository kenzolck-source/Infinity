import assert from "node:assert/strict";

// A real save and all display preferences live only in this disposable context.
export async function verifyHall(browser, url) {
  const game = new URL(url);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }, reducedMotion: "reduce",
    hasTouch: true, offline: game.protocol === "file:"
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("requestfailed", request => {
      if (!request.failure()?.errorText?.includes("ABORTED")) errors.push(request.url());
    });

    const action = name => page.locator(`[data-action="${name}"]`).first();
    const menu = name => page.locator(`nav [data-destination="${name}"]`);
    const lead = () => page.locator("[data-lead]").getAttribute("data-lead");
    const scene = () => page.locator("[data-scene]").getAttribute("data-scene");
    const save = () => page.evaluate(() => localStorage.getItem("main-god-card-mvp"));
    const start = async hash => {
      // Both shortcuts run at startup. A hash-only navigation keeps the old document.
      game.searchParams.set("hall-test", hash || "save");
      game.hash = hash;
      await page.goto(game.href);
    };

    await start("");
    await page.click('[data-action="main-god-invite"][data-answer="yes"]');
    const original = await save();
    assert.ok(original, "Accepting the invitation should create a campaign slot");

    await start("lobby");
    const initial = await lead();
    await page.click('[data-step="1"]');
    const pinned = await lead();
    assert.notEqual(pinned, initial);
    await page.click("[data-favorite]");
    assert.equal(await page.locator("[data-favorite]").getAttribute("aria-pressed"), "true");
    const before = await scene();
    await page.click("[data-scene-swap]");
    const background = await scene();
    assert.notEqual(background, before);
    await menu("roster").click();
    const roster = page.locator("[data-focus-id]");
    const count = await roster.count();
    assert.ok(count > 0);
    await action("lobby-home").click();

    await menu("summon").click();
    await action("practice-draw").click();
    const offer = action("practice-accept");
    const recruit = await offer.getAttribute("data-character-id");
    await offer.click();
    assert.equal(await roster.count(), count + 1);
    assert.equal(await page.locator('[data-focus-id][aria-pressed="true"]').getAttribute("data-focus-id"), recruit);
    await action("lobby-home").click();

    await menu("gear").click();
    const gear = page.locator("[data-gear]").first();
    const item = await gear.getAttribute("data-gear");
    await gear.click();
    const member = page.locator(`[data-holder="${recruit}"]`);
    await member.locator("button:enabled").click();
    assert.equal(await member.getAttribute("data-current"), item);
    await action("lobby-home").click();
    assert.equal(await save(), original, "Recruitment and equipment must stay in practice");

    await menu("deployment").click();
    await action("route-trial").click();
    await action("recruit").click();
    await action("continue-scenario-intro").click();
    const enter = action("map-node");
    assert.match(await enter.getAttribute("data-node-id"), /^layer-1-lane-/);
    await action("route-exit").click();
    await action("route-trial").waitFor();
    assert.equal(await save(), original);

    await start("routes");
    const first = await enter.getAttribute("data-node-id");
    assert.match(first, /^layer-1-lane-/);
    const alternative = page.locator('[data-fork][aria-pressed="false"]').first();
    const lane = await alternative.getAttribute("data-fork");
    await alternative.click();
    assert.equal(await enter.getAttribute("data-node-id"), `layer-1-lane-${lane}`);
    assert.notEqual(await enter.getAttribute("data-node-id"), first);
    // A route uses the campaign engine but must never advertise a real save.
    await page.click('[data-page="settings"]');
    assert.equal(await page.locator('#journal [data-tab="saves"], #journal [data-tab="records"]').count(), 0);
    assert.equal(await page.locator("#journal [data-title]").innerText(), "離開演練");
    await page.click("#journal [data-close]");
    assert.equal(await page.locator("[data-preview]:visible").getAttribute("data-preview"), lane);
    await enter.click();
    await action("play-card").waitFor();
    assert.equal(await save(), original, "Taking an expedition route must preserve the campaign");
    await action("route-exit").click();
    await action("route-trial").waitFor();

    await page.setViewportSize({ width: 390, height: 844 });
    await start("lobby");
    assert.equal(await lead(), pinned);
    assert.equal(await scene(), background);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await menu("growth").tap();
    await page.locator('[data-growth-page="tags"]').tap();
    await page.locator('[data-growth="tags"]:visible').waitFor();
    await action("lobby-home").tap();
    assert.equal(await lead(), pinned);
    assert.equal(await save(), original);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

// Run with real HTML media, including the handoff back to idle. Instrument
// detached audio samples without replacing playback or changing media policy.
export async function verifyHallMotion(browser, url) {
  const game = new URL(url);
  game.hash = "chu";
  const page = await browser.newPage({
    viewport:{width:1366,height:768}, reducedMotion:"no-preference", hasTouch:true
  });
  try {
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    await page.addInitScript(() => {
      localStorage.setItem("main-god-lobby-lead-1","zhan-lan");
      localStorage.setItem("main-god-lobby-scene-1","city");
      const play = HTMLMediaElement.prototype.play;
      window.linesPlayed = [];
      HTMLMediaElement.prototype.play = function (...args) {
        if (/\/voice-[a-z]+\.wav$/.test(this.src)) window.linesPlayed.push(this);
        return play.apply(this, args);
      };
    });
    await page.goto(game.href);
    const hero = page.locator(".rift-inspect");
    const ready = () => page.waitForFunction(() => {
      const idle = document.querySelector(".film-ready .lobby-idle");
      return idle?.loop && idle.muted && !idle.paused && idle.currentTime > .05;
    });
    const count = () => page.evaluate(() => window.linesPlayed.length);
    await ready();
    await page.keyboard.press("Shift");
    const box = await hero.boundingBox();
    await page.mouse.move(box.x+box.width/2, box.y+box.height/2);
    await page.mouse.move(4,5);
    await page.waitForTimeout(445);
    assert.equal(await count(),0);
    assert.equal(await page.locator(".is-replying").count(),0,"Crossing the actor should not trigger a line");
    await hero.hover();
    await page.waitForFunction(() => {
      const reply = document.querySelector(".has-line .lobby-reply");
      const sound = window.linesPlayed[0];
      return reply && !reply.paused && reply.videoWidth === 1920 && sound && !sound.paused && sound.currentTime > .1 && sound.volume > 0;
    });
    assert.equal(await page.locator(".rift-subtitle").innerText(),"凡人的智慧啊……");
    await page.waitForSelector(".rift-home:not(.is-replying)");
    await ready();
    assert.equal(await count(),1);
    await page.click("[data-voice]");
    await page.waitForFunction(() => window.linesPlayed.length === 2 && !window.linesPlayed[1].paused);
    await hero.click();
    assert.equal(await page.locator(".lobby-film").count(),0);
    assert.ok(await page.evaluate(() => window.linesPlayed.every(el=>el.paused)));
    await page.click("[data-signature-view]");
    const detail = page.locator("dialog.signature-gallery[open]");
    assert.match(await detail.innerText(),/楚軒推演/);
    await detail.locator("[data-art-view]").click();
    assert.equal(await detail.locator("[data-art-view]").getAttribute("aria-pressed"),"true");
    await page.keyboard.press("Escape");
    await page.click("[data-action=lobby-home]");
    assert.match(await page.locator(".cross-home img").getAttribute("src"),/platform\.webp$/);
    await ready();
    // Simulate a decode error delivered after the user has requested the reply.
    // A rejected play promise and an error event must produce one voice cue.
    await page.locator(".lobby-reply").evaluate(movie => {
      movie.play = () => new Promise((_, reject) => setTimeout(() => {
        movie.dispatchEvent(new Event("error"));
        reject(new DOMException("Unavailable", "NotSupportedError"));
      }, 40));
    });
    await page.click("[data-voice]");
    await page.waitForSelector(".has-line .rift-subtitle");
    assert.equal(await count(),3);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForSelector(".lobby-film", {state:"detached"});
    await page.click("[data-page=settings]");
    const slider = page.locator('#journal [data-bus="voice"]');
    await slider.press("Home");
    assert.equal(await slider.inputValue(),"0");
    await page.click("#journal [data-close]");
    await page.setViewportSize({width:390,height:844});
    await page.locator("[data-voice]").tap();
    await page.waitForSelector(".has-line .rift-subtitle");
    assert.equal(await count(),3,"Voice muted separately from the score");
    assert.equal(await page.locator(".lobby-film").count(),0);
    const gesture = await page.context().newCDPSession(page);
    for (const [type,x] of [["touchStart",234],["touchMove",196],["touchMove",137],["touchEnd",0]]) {
      await gesture.send("Input.dispatchTouchEvent",{type,touchPoints:x?[{x,y:165}]:[]});
    }
    await page.waitForSelector(".rift-home [data-lead=zhan-lan]");
    const speak = page.locator("[data-voice]");
    assert.equal(await speak.getAttribute("data-voice"),"zhan-lan");
    await speak.tap();
    await page.waitForSelector(".has-line .rift-subtitle");
    assert.equal(await page.locator(".rift-subtitle").innerText(),"求你陪我一起活下去吧……");
    assert.equal(await count(),3,"Switching leads must preserve the muted voice channel");
    assert.equal(await page.locator(".lobby-film").count(),0);
    await page.click("[data-page=settings]");
    await slider.press("End");
    await page.click("#journal [data-close]");
    await page.emulateMedia({reducedMotion:"no-preference"});

    // Exercise the other plates through the same controls used by the player.
    // The voice bus can reuse a sample, so count distinct live players.
    async function playLine(id, name, line, duration = 4, hover = false) {
      await ready();
      assert.equal(await speak.getAttribute("data-voice"),id);
      assert.equal(await page.locator(".orb-rim").count(),0);
      const before = await count();
      if (hover) await hero.hover();
      else await speak.tap();
      await page.waitForFunction(n => {
        const sound = window.linesPlayed[n];
        const reply = document.querySelector(".has-line .lobby-reply");
        return reply && !reply.paused && sound && !sound.paused && sound.currentTime > .05;
      },before);
      const clip = name === "burst" ? "zheng-burst" : name + "-reply";
      const result = await page.evaluate(() => {
        const movie = document.querySelector(".lobby-reply");
        const live = new Set(window.linesPlayed.filter(sound=>!sound.paused));
        return [movie.src.split("/").pop(),movie.duration,movie.muted,window.linesPlayed.at(-1).src.split("/").pop(),live.size];
      });
      assert.deepEqual(result,[clip+".mp4",duration,true,"voice-"+name+".wav",1]);
      assert.equal(await page.locator(".rift-subtitle").innerText(),line);
      assert.equal(await count(),before + 1);
    }
    async function nextLead() {
      await page.locator('[data-step="1"]').tap();
      assert.ok(await page.evaluate(() => window.linesPlayed.every(sound=>sound.paused)));
    }
    await playLine("zhan-lan","zhan","求你陪我一起活下去吧……");
    await nextLead();
    await playLine("zheng-zha","zheng","無論如何，我們也一定要活下去！",4,true);
    await page.mouse.move(0,0);
    const duringReply = await count();
    await speak.tap();
    assert.equal(await count(),duringReply,"Tapping during a reply cannot start the burst early");
    await page.waitForSelector(".rift-home:not(.is-replying)");
    await playLine("zheng-zha","burst","爆炸！");
    await page.click("[data-line]");
    await playLine("zheng-zha","zheng","無論如何，我們也一定要活下去！");
    await nextLead();
    await playLine("zero","zero","我沒名字，你們還是叫我零點吧。");
    await nextLead();
    await playLine("zhang-heng","heng","二矢……爆裂箭！",5);
    await nextLead();
    await playLine("zhao-yingkong","ying","這段記憶……是你偽造的吧？",6);
    const firstLine = await count();
    await page.waitForFunction(() => document.querySelector(".has-line .rift-subtitle")?.textContent === "嗯，是我偽造的。");
    assert.equal(await count(),firstLine,"Both exchanges share one soundtrack");
    await page.locator("[data-scene-swap]").tap();
    assert.equal(await page.locator(".lobby-film").count(),0);
    assert.ok(await page.evaluate(() => window.linesPlayed.every(sound=>sound.paused)));
    assert.deepEqual(await page.evaluate(() => [
      localStorage.getItem("main-god-card-mvp"), localStorage.getItem("main-god-lobby-lead-1"), localStorage.getItem("main-god-lobby-scene-1")
    ]),[null,"zhan-lan","city"]);
    assert.deepEqual(errors,[]);
  } finally {
    await page.close();
  }
}
