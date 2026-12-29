// Presentation checks use the same isolated trial links as public demos.
// Set DISPLAY_PREVIEW to an external folder to retain rendered screenshots.
import {strict as assert} from "node:assert";
import {mkdirSync} from "node:fs";
import {join} from "node:path";
import {createRequire} from "node:module";
const site=process.argv.includes("--site");
const engine=process.argv.includes("--webkit")?"webkit":"chromium";
const play=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||"playwright");
const url=site?"https://kenzolck-source.github.io/Infinity/":new URL("../index.html",import.meta.url).href;
const out=process.env.DISPLAY_PREVIEW;
const sizes=[[1440,900],[800,880],[390,844],[844,390],[320,640],[960,768]];
const browser=await play[engine].launch(engine==="webkit"?{}:{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:["--mute-audio","--use-angle=d3d11","--enable-gpu"]});
const issues=[];
try {
  if (out) mkdirSync(out,{recursive:true});
  const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:"reduce"});
  p.on("pageerror",e=>issues.push(e.message));
  p.on("request",r=>{if (new URL(r.url()).hostname.endsWith(".workers.dev")) issues.push("Unexpected sync during trial");});
  p.setDefaultTimeout(site?60000:9400);
  const visit=async (hash,target)=>{
    // A unique query also exercises navigation between trials in the same tab.
    await p.goto(url+"?preview="+hash+"#"+hash,{waitUntil:"domcontentloaded"});
    await p.locator(target).first().waitFor();
    await p.waitForSelector(".mg-boarding",{state:"detached"});
    await p.mouse.move(3,3);
  };
  const shot=async(label,selector,dimensions=sizes)=>{
    for (const [width,height] of dimensions) {
      const name=engine+"-"+label+"-"+width;
      await p.setViewportSize({width,height});
      await p.evaluate(()=>{scrollTo(0,0);document.querySelectorAll("dialog[open]").forEach(d=>d.scrollTop=0);});
      await p.waitForTimeout(site?350:190);
      const errors=await p.evaluate(sel=>{
        const problems=[];
        const note=document.querySelector(".topbar .brand p:has(.trial-name)");
        if (note && (!note.clientWidth || note.scrollWidth>note.clientWidth+1 || !note.innerText.includes("不存檔"))) problems.push("trial warning");
        if (document.documentElement.scrollWidth>innerWidth+1) problems.push("horizontal scroll");
        for (const el of document.querySelectorAll(sel)) {
          const box=el.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          if (box.left<-3 || box.right>innerWidth+3) problems.push("out of viewport "+el.className);
          if (el.matches(".prize,.contract-list small,.cloud-panel") && el.scrollWidth>el.clientWidth+2)
            problems.push("overflow "+el.className);
          if (box.bottom<innerHeight && box.top>0 && el.matches("button:enabled") &&
              !el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))) problems.push("covered "+el.className);
        }
        return problems;
      },selector);
      if (errors.length) issues.push(name+": "+errors.join(", "));
      if (out) await p.screenshot({path:join(out,name+".png"),animations:"disabled"});
    }
  };
  await visit("cloud","dialog.cloud-panel[open]");
  await shot("cloud",".cloud-panel,.cloud-actions button",[sizes[0],sizes[2],sizes[4]]);
  await p.locator(".cloud-panel .close").click();
  await visit("lobby",".rift-home");
  await shot("hall",".rift-top .prize,.rift-top button,.sortie-captain");
  await visit("bonds","[data-show-bond]");
  await shot("bonds",".prize-strip .prize,.top-tools button,.bx-tabs button");
  await p.locator("[data-bx-tab]").last().click();
  await shot("need",".bx-tabs button",[sizes[0],sizes[2]]);
  await visit("legend",".cap-compare");
  assert.match(await p.locator(".cap-compare").textContent(),/燃命拳/);
  await shot("compare",".cap-compare article",[sizes[0],sizes[1],sizes[2]]);
  await p.locator('[data-cap-inspect="2"]').click();
  await shot("legend",".ly-viewer,.ly-exit");
  await visit("arrival",".intro-action");
  await shot("arrival",".prize-strip .prize,.top-tools button,.contract-list small,.intro-action");
  await p.locator('[data-action="contract"][data-id="haste"]').click();
  assert.equal(await p.locator('[data-id="haste"]').getAttribute("aria-pressed"),"true");
  await p.locator('[data-action="continue-scenario-intro"]').click();
  await p.locator("[data-fork]").first().waitFor();
  await shot("map",".prize-strip .prize,.top-tools button,[data-action=map-node]");
  assert.equal(await p.evaluate(()=>localStorage.getItem("main-god-card-mvp")),null,"Demo changed progress");
  assert.deepEqual(issues,[]);
  console.log(engine,site?"published":"local","passed cloud, lobby, bonds, legend, projection and map trials. No writes or cloud calls.");
} finally {await browser.close();}
