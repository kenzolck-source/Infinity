// node scripts/build-mobile.mjs <dedicated output directory>
// Only the output directory is public. Its adjacent cache is an optional
// conversion accelerator, never a substitute for verifying the output bytes.
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import vm from "node:vm";

const execute = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const read = name => readFileSync(join(root, name));
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const check = (ok, message) => { if (!ok) throw new Error(message); };
const assets = "src/assets/";
const generated = assets + "generated/";
const opening = assets + "lobby/opening.mp4";
const openingScore = assets + "audio/score-rift.mp3";
const metadata = ["sw.js", "release.json", "version.txt"];
const chunkSize = 512 * 1024;
const bootArt = new Set(["main-god-space.svg", "fan-back.svg",
  ...["train-panels", "threshold", "zheng-zha", "platform", "carriage"].map(name => "lobby/" + name + ".webp")
].map(name => assets + name));

function startup(source) {
  const replacements = {
    MG_RELEASE: '<meta name="mg-release" content="__MG_VERSION__" />\n    <link rel="manifest" href="./src/app.webmanifest" />\n    <link rel="apple-touch-icon" href="./src/assets/app/apple-touch-icon.png" />\n    <link rel="stylesheet" href="./src/boot.css" />',
    MG_CSS: '<template id="mg-css">', "/MG_CSS": "</template>",
    MG_GAME: '<template id="mg-game">', "/MG_GAME": "</template>",
    MG_BOOT: '<script src="./src/boot.js"></script>'
  };
  for (const [name, value] of Object.entries(replacements)) {
    const marker = "<!-- " + name + " -->";
    check(source.split(marker).length === 2, "Missing or duplicated startup marker " + marker);
    source = source.replace(marker, value);
  }
  return source;
}

// This covers template literals, suffixes appended to computed IDs, filename
// fields in data packs and CSS URLs. The artwork resolvers still accept PNG
// references in old saves, while all paths they emit point to the new files.
export function rewriteArt(source) {
  return source.replace(/assets\/app\/[\w-]+\.png\b|\\\.png\b|\.png\b/gi, match =>
    match.startsWith("assets/") ? match : match.startsWith("\\") ? "\\.(?:webp|png)" : ".webp");
}

function assertPublicText(url, text) {
  check(!/(?:file:\/\/\/(?:[a-z]:|home\/|Users\/)|[a-z]:[\\/]+(?:Users|Documents and Settings|InfinityPreview-|Temp)[\\/\w-]|\/(?:home|Users)\/[^/\s]+\/)/i.test(text),
    "Local machine path in " + url);
}

// Load the same data packs and in the same order as the game. Do not include
// abandoned audio, generated contact sheets, tooling, captures or extra files
// merely because somebody put them somewhere under src/.
function inventory() {
  const html = startup(read("index.html").toString());
  assertPublicText("index.html",html);
  const entry = new Map();
  const add = (src, url = src, bytes) => {
    check(/^(?:src\/[\w./-]+|sw\.js)$/.test(url) && !url.includes(".."), "Invalid URL " + url);
    check(!entry.has(url) || entry.get(url).src === src, "Two inputs produce " + url);
    if (!entry.has(url)) entry.set(url, {src, url, bytes});
  };
  const sources = [...html.matchAll(/(?:href|src)="\.\/(src\/[\w-]+\.(?:css|js|webmanifest))"/g)].map(m => m[1]);
  const ctx = vm.createContext({});
  const main = sources.indexOf("src/game-core.js");
  check(main > 0, "Missing core script");
  const code = new Map(sources.map(url => [url, read(url).toString()]));
  for (const url of sources) {
    const text = code.get(url);
    assertPublicText(url, text);
    add(url, url, Buffer.from(rewriteArt(text)));
    if ((url.endsWith(".js") && sources.indexOf(url) < main && url !== "src/boot.js") ||
        ["src/game-art.js", "src/audio-manifest.js"].includes(url)) {
      vm.runInContext(text, ctx, {filename:url});
    }
  }
  const d = ctx.MainGodData;
  const art = new Set(Object.values(ctx.MainGodArt.illustrations));
  for (const [kind, list] of Object.entries({character:d.characters, skill:d.cards, enemy:d.enemies,
    equipment:d.equipment, scenario:d.scenarios, "source-cover":d.cardSources, "roster-hero":d.characterSources})) {
    for (const {id} of list) if (kind !== "scenario" || id !== "tutorial") art.add(kind + "-" + id);
  }
  for (const person of d.playerProfessions) {
    for (const sex of ["male","female"]) art.add("character-player-" + person.id + "-" + sex);
  }
  const runtime = [html, ...code.values()].join("\n");
  const text = [runtime,JSON.stringify(d)].join("\n").replaceAll(/assets\/app\/[\w-]+\.png/g, "");
  for (const m of text.matchAll(/([\w-]+)\.png\b/g)) art.add(m[1]);
  for (const m of text.matchAll(/assets\/generated\/([\w-]+)\.webp\b/g)) art.add(m[1]);
  for (const m of text.matchAll(/\b(skill|equipment|character|enemy|scenario)Art\(["']([\w-]+)["']\)/g)) {
    art.add(m[1] + "-" + m[2]);
  }
  for (const key of art) {
    const png = generated + key + ".png", webp = generated + key + ".webp";
    const original = existsSync(join(root,png));
    check(!(original && existsSync(join(root,webp))),"Both PNG and WebP would publish as " + webp);
    add(original ? png : webp, webp);
  }
  for (const item of d.characters) add(assets + "fighters/" + item.id + ".js");
  for (const group of Object.values(ctx.MainGodAudioManifest)) {
    for (const sound of Object.values(group)) add(sound.src.replace(/^\.\//,""));
  }
  for (const name of ["main-god-space.svg", "fan-back.svg", "queen-model.js"]) add(assets + name);
  for (const name of ["armory-display.woff2", "armory-digits.woff2", "OFL.txt"]) add(assets + "fonts/" + name);
  // Keep both direct URLs and the computed <actor>-<take> and <id>.webp
  // names. Exclude unused renders even when they have a playable extension.
  for (const folder of ["app","lobby","cinematics","creatures"]) {
    const dir = assets + folder + "/";
    for (const name of readdirSync(join(root, dir))) {
      if (folder === "app") {
        if (/^(?:icon-\d+|apple-touch-icon|maskable-\d+|favicon-\d+|play-qr)\.png$/.test(name)) add(dir + name);
        continue;
      }
      const id = /^([\w-]+)\.(?:mp4|webm|webp)$/.exec(name)?.[1];
      if (!id) continue;
      const take = /^([\w-]+)-(?:idle|reply|burst|cut)$/.exec(id)?.[1];
      const mentioned = key => runtime.includes('"' + key + '"') || runtime.includes("'" + key + "'");
      if (runtime.includes(name) || mentioned(id) || take && mentioned(take)) add(dir + name);
    }
  }
  for (const image of ["cover.jpg","invite.jpg"]) add(assets + "app/" + image);
  add("src/boot-sw.js", "sw.js");
  const lower = new Set();
  for (const {src, url} of entry.values()) {
    check(!lower.has(url.toLowerCase()), "Case-insensitive path collision " + url);
    lower.add(url.toLowerCase());
    check(existsSync(join(root,src)) && lstatSync(join(root,src)).isFile(), "Missing runtime file " + src);
  }
  for (const url of bootArt) check(entry.has(url), "Missing boot asset " + url);
  return {html:rewriteArt(html), files:[...entry.values()].sort((a,b) => a.url < b.url ? -1 : 1)};
}

const ffmpeg = args => execute("ffmpeg", ["-nostdin","-hide_banner","-loglevel","error","-threads","1", ...args],
  {windowsHide:true, encoding:"buffer", maxBuffer:16 * 1024 * 1024});

function imageArgs(input) {
  // Keep fine detail in large scene backgrounds. Portraits and card faces
  // rarely occupy more than 400 CSS pixels on a phone, even in landscape.
  const wide = input.readUInt32BE(16) > input.readUInt32BE(20) * 1.25;
  const [w,h] = wide ? [1440,864] : [800,864];
  const scale = `scale=w='min(${w},iw)':h='min(${h},ih)':force_original_aspect_ratio=decrease:flags=lanczos`;
  return ["-vf", scale, "-map_metadata","-1", "-threads","1", "-c:v","libwebp", "-compression_level","4",
    "-quality","85", "-frames:v","1", "-f","webp","pipe:1"];
}

async function mobileOpening(src, original, tempFile) {
  const {stdout} = await execute("ffprobe", ["-v","error","-select_streams","v:0","-show_entries",
    "stream=width,height","-of","json",src], {windowsHide:true});
  const [stream] = JSON.parse(stdout).streams;
  if (stream.width <= 1280 && stream.height <= 720) return original;
  try {
    await ffmpeg(["-i",src, "-map","0:v:0","-map","0:a?", "-map_metadata","-1",
      "-vf","scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos",
      "-c:v","libx264","-pix_fmt","yuv420p","-profile:v","high","-level:v","3.1",
      "-crf","22","-maxrate","3200k","-bufsize","4M","-g","48","-preset","medium","-threads","4",
      "-c:a","aac","-b:a","160k","-movflags","+faststart",tempFile]);
    return readFileSync(tempFile);
  } finally {
    if (existsSync(tempFile)) unlinkSync(tempFile);
  }
}

function atomic(file, bytes) {
  const temp = file + ".mg-" + process.pid;
  writeFileSync(temp, bytes, {flag:"wx"});
  try { renameSync(temp, file); }
  finally { if (existsSync(temp)) unlinkSync(temp); }
}

function inspect(folder, prefix = "") {
  const result = [];
  for (const file of readdirSync(folder, {withFileTypes:true})) {
    const path = prefix + file.name;
    check(!file.isSymbolicLink(), "Do not use a symlink in the output: " + path);
    if (file.isDirectory()) result.push(...inspect(join(folder,file.name),path + "/"));
    else result.push(path);
  }
  return result;
}

export async function buildMobile(destination) {
  check(destination, "Usage: node scripts/build-mobile.mjs <dedicated output directory>");
  const out = resolve(destination);
  check(out !== dirname(out) && !root.startsWith(out + sep) && !((out + sep).startsWith(join(root,"src") + sep)),
    "Choose a dedicated output directory outside the source tree");
  const {html, files} = inventory();
  const cacheFile = out + ".mobile-cache.json";
  const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile,"utf8")) : {format:1, outputs:{}};
  check(cache.format === 1 && cache.outputs, "Unexpected build cache format");
  mkdirSync(out, {recursive:true});
  check(!lstatSync(out).isSymbolicLink(), "Output must be a dedicated directory");
  const existing = inspect(out);
  const allowed = new Set([...files.map(row=>row.url), "index.html", ...metadata]);
  const expired = existing.filter(url => !allowed.has(url));
  for (const url of expired) {
    check(cache.outputs[url]?.hash === hash(readFileSync(join(out,url))), "Unmanaged file in output directory: " + url);
  }
  if (existing.length && !existsSync(cacheFile)) {
    check(existing.includes("release.json") && existing.includes("version.txt"), "Use an empty directory for the first build");
  }
  const saveCache = () => atomic(cacheFile, JSON.stringify(cache));
  saveCache();
  let changed = 0, converted = 0, index = 0;
  const manifest = [];
  function emit(url, bytes, source, present) {
    const file = join(out,url);
    // Git may normalize CRLF on upload. Hash the exact LF bytes we publish
    // so the worker sees the same content on Windows and on GitHub Pages.
    if (/\.(?:html|js|css|svg|webmanifest)$/.test(url) && url !== "sw.js" && bytes.includes(13)) {
      bytes = Buffer.from(bytes.toString("utf8").replaceAll("\r\n","\n"));
    }
    const digest = hash(bytes);
    if (digest !== (present ?? (existsSync(file) ? hash(readFileSync(file)) : ""))) {
      mkdirSync(dirname(file), {recursive:true});
      atomic(file,bytes);
      changed++;
    }
    cache.outputs[url] = {source,hash:digest};
    if (metadata.includes(url)) return;
    const boot = url === "index.html" || /^src\/[\w-]+\.(?:js|css|webmanifest)$/.test(url) ||
      bootArt.has(url) || url === openingScore || (url.startsWith(assets + "app/") && url.endsWith(".png"));
    const row = {url, size:bytes.length, hash:digest, boot};
    // Safari probes the first bytes, then seeks. Each fetched range is
    // verifiable without buffering the whole opening or a character movie.
    if (/\.(?:mp4|webm|mp3|ogg)$/.test(url)) {
      row.chunks = [];
      for (let i=0; i<bytes.length; i+=chunkSize) row.chunks.push(hash(bytes.subarray(i,i+chunkSize)));
    }
    manifest.push(row);
  }
  async function processNext() {
    while (index < files.length) {
      const {src,url,bytes} = files[index++];
      const input = bytes || read(src);
      const image = src !== url && src.endsWith(".png");
      if (!image && url !== opening) {
        if (!bytes && /\.(?:svg|js)$/.test(src)) assertPublicText(src,input.toString());
        emit(url,input);
        continue;
      }
      const args = image ? imageArgs(input) : ["720p-crf22-high-v3"];
      const fingerprint = hash(input) + ":" + hash(JSON.stringify(args));
      const saved = cache.outputs[url];
      const file = join(out,url);
      const previous = existsSync(file) ? readFileSync(file) : null;
      const digest = previous ? hash(previous) : "";
      let result = previous;
      if (!previous || saved?.source !== fingerprint || saved.hash !== digest) {
        const source = join(root,src);
        result = image ? (await ffmpeg(["-i",source,...args])).stdout :
          await mobileOpening(source,input,out + ".opening-" + process.pid + ".mp4");
        check(!image || result.toString("ascii",8,12)==="WEBP", "Conversion failed: " + src);
        converted++;
      }
      emit(url,result,fingerprint,digest);
      if (converted && converted % 200 === 0 && result !== previous) saveCache();
    }
  }
  const workers = Array.from({length:Math.min(6,Math.max(1,availableParallelism()-1))}, processNext);
  const results = await Promise.allSettled(workers);
  saveCache();
  const failed = results.find(r => r.status==="rejected");
  if (failed) throw failed.reason;
  manifest.sort((a,b) => a.url < b.url ? -1 : 1);
  // Version the unfilled template, SW and ordered file descriptors. Hash the
  // real index *after* filling that version, with no circular digest.
  const template = html.replaceAll("\r\n","\n");
  const version = hash(JSON.stringify([template, cache.outputs["sw.js"].hash, manifest])).slice(0,16);
  emit("index.html", Buffer.from(template.replace("__MG_VERSION__",version)));
  emit("release.json", Buffer.from(JSON.stringify({version,files:manifest})));
  emit("version.txt", Buffer.from(version));
  for (const url of expired) {
    unlinkSync(join(out,url));
    delete cache.outputs[url];
  }
  saveCache();
  const total = rows => rows.reduce((sum,f) => sum + f.size,0);
  return {version, files:manifest.length, bytes:total(manifest), bootBytes:total(manifest.filter(f=>f.boot)), changed, converted};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const info = await buildMobile(process.argv[2]);
  console.log(JSON.stringify(info));
}
