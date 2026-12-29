// Run after build-mobile.mjs. No public network, persistent profile or
// modifications of the published folder. BOOT_PREVIEW optionally stores PNGs.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

assert.ok(process.argv[2],"Usage: node scripts/boot-test.mjs <mobile build directory>");
const dir = resolve(process.argv[2]);
const read = name => readFileSync(join(dir,name));
const first = JSON.parse(read("release.json"));
const next = structuredClone(first);
const changed = "src/game-data.js", css = "src/invitation.css", movie = "src/assets/lobby/opening.mp4";
const optional = first.files.find(f=>!f.boot && f.url.endsWith(".webp")).url;
const body = new Map();
const digest = data => createHash("sha256").update(data).digest("hex");
next.version = digest(first.version).slice(0,16);
function replace(url,source) {
  const buffer = Buffer.from(source);
  body.set(url,buffer);
  Object.assign(next.files.find(f=>f.url===url),{hash:digest(buffer),size:buffer.length});
}
replace("index.html",read("index.html").toString().replace(first.version,next.version));
replace(changed,read(changed).toString()+"\nwindow.mgProbe = true;\n");
replace(css,read(css).toString()+"\n:root { --mg-probe: 2 }\n");

// One card-sized chunk is held until we've inspected visible progress.
const gate = Promise.withResolvers();
const prefix = "/Infinity/";
const paths = new Set(first.files.map(f=>f.url));
const types = {".js":"text/javascript",".css":"text/css",".html":"text/html",".webmanifest":"application/manifest+json",
  ".mp4":"video/mp4",".jpg":"image/jpeg",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".mp3":"audio/mpeg"};
const requests = [];
const movieTransfers = [];
let current = first, broken = false, unavailable = false;
const server = createServer(async (req,res)=>{
  if (unavailable) return req.socket.destroy();
  const path = new URL(req.url,"http://localhost").pathname;
  if (!path.startsWith(prefix)) return res.writeHead(404).end();
  const url = path.slice(prefix.length) || "index.html";
  requests.push(url);
  const headers = {"Content-Type":types[extname(url)] || "application/octet-stream","Cache-Control":"no-store"};
  if (url === "release.json") return res.writeHead(200,headers).end(JSON.stringify(current));
  if (url === "version.txt") return res.writeHead(200,headers).end(current.version);
  if (!paths.has(url) && url!=="sw.js") return res.writeHead(404).end();
  const data = current === next && body.has(url) ? body.get(url) : read(url);
  if (url === changed && broken) {
    const corrupt = Buffer.from(data);
    corrupt[0] ^= 1;
    return res.writeHead(200,headers).end(corrupt);
  }
  if (url === movie && req.headers.range) {
    const parts = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if (!parts) return res.writeHead(416).end();
    const start = Number(parts[1]), end = parts[2] ? Number(parts[2]) : data.length-1;
    movieTransfers.push([start,end]);
    res.writeHead(206,{...headers,"Content-Range":"bytes "+start+"-"+end+"/"+data.length,
      "Accept-Ranges":"bytes","Content-Length":end-start+1});
    return res.end(data.subarray(start,end+1));
  }
  res.writeHead(200,headers);
  if (url === changed && current === first) {
    res.write(data.subarray(0,65536));
    await gate.promise;
    res.end(data.subarray(65536));
  } else res.end(data);
});

const require = createRequire(import.meta.url);
const { chromium,webkit } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const useWebkit = process.env.BOOT_BROWSER === "webkit";
const browser = useWebkit ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,args:["--mute-audio"]
});
try {
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base = "http://127.0.0.1:" + server.address().port + prefix;
  const context = await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  // This WebKit port fails navigations before dispatching fetch events in
  // offline emulation. Drop every TCP connection at the origin instead.
  const offline = async flag => {
    unavailable = flag;
    if (!useWebkit) await context.setOffline(flag);
  };
  const errors = [];
  context.setDefaultTimeout(18000);
  context.on("page",page=>page.on("pageerror",err=>errors.push(err.message)));
  const page = await context.newPage();
  const ready = async (p,version) => {
    await p.waitForSelector("meta[name=mg-release][content='"+version+"']",{state:"attached"});
    await p.waitForSelector("#app > *");
    await p.waitForSelector(".mg-boarding",{state:"detached"});
    assert.equal(await p.evaluate(()=>!!navigator.serviceWorker.controller),true);
  };
  async function shot(p,name,width,height) {
    await p.setViewportSize({width,height});
    const info = await p.locator(".mg-boarding").evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
    if (process.env.BOOT_PREVIEW) {
      mkdirSync(process.env.BOOT_PREVIEW,{recursive:true});
      await p.screenshot({path:join(process.env.BOOT_PREVIEW,name+(useWebkit?"-webkit":"")+".png"),animations:"disabled"});
    }
    assert.ok(info[0]<=1,name+" overflows horizontally "+info);
  }
  await page.goto(base);
  await page.waitForSelector(".mg-illustrated .mg-progress[aria-valuenow]");
  const boot = first.files.filter(r=>r.boot);
  const bootPaths = new Set(boot.map(r=>r.url));
  const bootSize = boot.reduce((n,r)=>n+r.size,0);
  const video = read(movie), chunk = 512*1024;
  assert.equal(bootPaths.has(movie),false);
  const total = first.files.reduce((n,r)=>n+r.size,0);
  const size = n => n<1e9 ? (n/1e6).toFixed(2)+" MB" : (n/1e9).toFixed(2)+" GB";
  assert.equal(await page.textContent("[data-boot]"),size(bootSize));
  assert.equal(await page.textContent("[data-opening]"),size(video.length));
  assert.equal(await page.textContent("[data-demand]"),size(total-bootSize));
  assert.equal(await page.textContent("[data-total]"),size(total));
  await page.waitForFunction(()=>parseInt(document.querySelector(".mg-progress").getAttribute("aria-valuenow"))>0);
  assert.ok(Number(await page.getAttribute(".mg-progress","aria-valuenow"))<100);
  assert.equal(await page.evaluate(()=>{
    const event = new Event("beforeinstallprompt",{cancelable:true});
    window.dispatchEvent(event);
    const saved = window.__mgInstallPrompt === event && event.defaultPrevented;
    delete window.__mgInstallPrompt;
    return saved;
  }),true);
  await shot(page,"boot-desktop",1440,900);
  await shot(page,"boot-phone",390,844);
  await shot(page,"boot-compact",320,568);
  await shot(page,"boot-landscape",844,390);
  gate.resolve();
  await ready(page,first.version);
  if (!useWebkit) {
    // Under a Pages project URL, the installed app identity and scope must
    // both refer to this directory, not the root shared by other projects.
    const session = await context.newCDPSession(page);
    const manifest = await session.send("Page.getAppManifest");
    assert.deepEqual(manifest.errors,[]);
    assert.equal(manifest.parsed.scope,base);
    assert.equal(manifest.manifest.startUrl,base);
    assert.equal(manifest.manifest.id,base);
    // Chromium's standalone headless shell has no installed app registry.
    // The full browser additionally exposes it via Page.getAppId.
    const { appId } = await session.send("Page.getAppId");
    if (appId!==undefined) assert.equal(appId,base);
    await session.detach();
  }
  await page.setViewportSize({width:390,height:844});
  await page.waitForSelector('[data-action="main-god-invite"]');
  assert.equal(requests.includes(movie),false,"Reduced motion must not preload the movie");
  assert.equal(requests.includes(optional),false);
  await page.locator("[data-mg-install]").first().click();
  const invite = page.locator(".mg-install-sheet a[data-invite-image]");
  const file = "src/assets/app/invite.jpg";
  assert.equal(await invite.getAttribute("href"),"./"+file);
  assert.equal(await invite.getAttribute("download"),"無限恐怖-試玩邀請.jpg");
  assert.equal(requests.some(r=>r===file||r==="src/assets/app/cover.jpg"),false);
  if (!useWebkit) {
    const [download] = await Promise.all([page.waitForEvent("download"),invite.click()]);
    assert.equal(download.suggestedFilename(),"無限恐怖-試玩邀請.jpg");
    assert.equal(digest(readFileSync(await download.path())),digest(read(file)));
  }
  await page.locator(".mg-install-sheet [data-cancel]").click();
  const fetchSize = (p,url) => p.evaluate(async path=>(await (await fetch(path)).arrayBuffer()).byteLength,url);
  const wanted = first.files.find(r=>r.url===optional).size;
  assert.equal(await fetchSize(page,optional),wanted);
  assert.equal(await fetchSize(page,optional),wanted);
  assert.equal(requests.filter(url=>url===optional).length,1);

  // Use a real save from the game. Keep identity and a spare slot across
  // offline loads, a corrupt newer app, a rollback and a successful update.
  await page.click('[data-action="main-god-invite"]');
  await page.waitForFunction(()=>!!localStorage.getItem("main-god-card-mvp"));
  const save = await page.evaluate(()=>{
    const text = localStorage.getItem("main-god-card-mvp");
    localStorage.setItem("main-god-card-mvp-3",text);
    return text;
  });
  const sameSave = async p => assert.deepEqual(await p.evaluate(()=>["","-3"].map(id=>localStorage.getItem("main-god-card-mvp"+id))),[save,save]);
  async function ranges(p) {
    for (const [range,start,end] of [["0-1",0,2],[(video.length-17)+"-",video.length-17,video.length],
      ["-8",video.length-8,video.length],[(chunk-8)+"-"+(chunk+8),chunk-8,chunk+9],
      ["8-7"],[video.length+"-"],["-0"]]) {
      const {status,data,header} = await p.evaluate(async ([url,range])=>{
        const r = await fetch(url,{headers:{Range:"bytes="+range}});
        return {status:r.status,data:r.status===206?[...new Uint8Array(await r.arrayBuffer())]:[],header:r.headers.get("Content-Range")};
      },[movie,range]);
      assert.equal(status,start===undefined?416:206,range);
      assert.equal(header,"bytes "+(start===undefined?"*":start+"-"+(end-1))+"/"+video.length);
      if (start!==undefined) assert.deepEqual(data,[...video.subarray(start,end)]);
    }
  }
  await ranges(page);
  assert.equal(requests.filter(url=>url===movie).length,3);
  assert.equal(movieTransfers.length,3);
  assert.ok(movieTransfers.every(([a,b])=>a%chunk===0 && b-a+1<=chunk));
  // Other videos deliberately use a host that ignores Range and returns 200.
  // They should download just once and serve subsequent probes from cache.
  const other = first.files.find(r=>r.chunks?.length>1 && !r.boot && r.url!==movie && r.url.endsWith(".mp4"));
  const probe = async p => p.evaluate(async url=>{
    const res = await fetch(url,{headers:{Range:"bytes=0-1"}});
    return [res.status,...new Uint8Array(await res.arrayBuffer())];
  },other.url);
  const expected = [206,...read(other.url).subarray(0,2)];
  assert.deepEqual(await probe(page),expected);
  assert.equal(await fetchSize(page,other.url),other.size);
  assert.equal(requests.filter(url=>url===other.url).length,1);
  await offline(true);
  await page.reload();
  await ready(page,first.version);
  await sameSave(page);
  await ranges(page);
  assert.equal(await fetchSize(page,optional),wanted);
  await offline(false);

  current = next;
  broken = true;
  const second = await context.newPage();
  requests.length = 0;
  await second.goto(base);
  await second.waitForSelector(".mg-actions:not([hidden]) [data-installed]:visible");
  await shot(second,"boot-retry",390,844);
  assert.equal(await second.locator("#app > *").count(),0);
  await second.click("[data-installed]");
  await ready(second,first.version);
  assert.equal(await second.evaluate(()=>window.mgProbe),undefined);
  await sameSave(second);
  await second.reload();
  await second.waitForSelector(".mg-actions:not([hidden])");
  broken = false;
  await second.click("[data-retry]");
  await ready(second,next.version);
  assert.equal(await second.evaluate(()=>window.mgProbe),true);
  await sameSave(second);
  assert.equal(await fetchSize(page,changed),read(changed).length);
  assert.equal(await fetchSize(second,changed),body.get(changed).length);
  const requested = requests.filter(url=>bootPaths.has(url));
  assert.ok(requested.every(url=>body.has(url)),"Unexpected unchanged requests: "+requested);
  assert.ok(requested.includes(changed) && requested.includes(css));
  assert.equal(requested.filter(url=>url===css).length,1,"Completed files must survive retry");
  requests.length = 0;
  await second.reload();
  await ready(second,next.version);
  assert.ok(!requests.some(url=>bootPaths.has(url) || url==="release.json"),"Warm load: "+requests);
  await page.close();
  await second.close();
  await offline(true);
  const cold = await context.newPage();
  await cold.goto(base);
  await ready(cold,next.version);
  await sameSave(cold);
  await ranges(cold);
  assert.deepEqual(await probe(cold),expected);
  assert.equal(await fetchSize(cold,optional),wanted);
  await offline(false);
  await context.close();
  const restricted = await browser.newPage({reducedMotion:"no-preference"});
  await restricted.addInitScript(()=>{
    Object.defineProperty(window,"caches",{value:{
      keys:()=>Promise.reject(new DOMException("Storage disabled","SecurityError"))
    }});
    Object.defineProperty(navigator,"connection",{value:{saveData:true}});
  });
  await restricted.goto(base);
  await restricted.waitForSelector('[data-action="main-god-invite"]');
  assert.equal(await restricted.locator(".mg-boarding").count(),0);
  assert.equal(await restricted.locator(".era-show video").getAttribute("src"),null);
  await restricted.close();
  const local = await browser.newPage();
  for (const url of [new URL("../index.html",import.meta.url),pathToFileURL(join(dir,"index.html"))]) {
    await local.goto(url.href);
    await local.waitForSelector('[data-action="main-god-invite"]');
    assert.equal(await local.locator(".mg-boarding").count(),0);
  }
  assert.deepEqual(errors,[]);
  console.log("Verified streamed startup, offline reload, video ranges, interrupted update, per-tab versions, save continuity and file previews.",{bootSize,total});
} finally {
  gate.resolve();
  server.closeAllConnections();
  server.close();
  await browser.close();
}
