// node scripts/mobile-build-test.mjs <dedicated output directory>
// Builds incrementally and checks the actual public bytes, without a network,
// browser profile, local save, or copying any tooling into the package.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { buildMobile, rewriteArt } from "./build-mobile.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const roots = ["https://example.test/Infinity/", "file:///test/Infinity/"];

function dimensions(bytes) {
  assert.equal(bytes.toString("ascii",0,4), "RIFF");
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  assert.equal(bytes.toString("ascii",8,12), "WEBP");
  const kind = bytes.toString("ascii",12,16);
  if (kind === "VP8X") return [bytes.readUIntLE(24,3)+1, bytes.readUIntLE(27,3)+1];
  if (kind === "VP8L") {
    const packed = bytes.readUInt32LE(21);
    return [(packed & 16383)+1, (packed >>> 14 & 16383)+1];
  }
  assert.equal(kind,"VP8 ");
  return [bytes.readUInt16LE(26) & 16383, bytes.readUInt16LE(28) & 16383];
}

function verifyOpening(folder, sources) {
  const name = "src/assets/lobby/opening.mp4";
  const film = readFileSync(join(folder,name));
  const metadata = film.indexOf("moov");
  assert.ok(metadata > 0 && metadata < film.indexOf("mdat"),"Opening must support progressive playback");
  const inspect = base => {
    const raw = execFileSync("ffprobe", ["-v","error","-select_streams","v:0","-show_entries",
      "stream=duration,width,height,codec_name,pix_fmt,level","-of","json",join(base,name)],{windowsHide:true});
    return JSON.parse(raw).streams[0];
  };
  const original = inspect(root);
  const clip = inspect(folder);
  assert.ok(clip.width <= 1280 && clip.height <= 720);
  assert.equal(clip.codec_name,"h264");
  assert.equal(clip.pix_fmt,"yuv420p");
  assert.ok(Math.abs(Number(original.duration)-Number(clip.duration)) < .05);
  assert.match(sources.get("src/game-invitation.js"), /<video(?=[^>]*\bmuted\b)(?=[^>]*\bplaysinline\b)/);
}

// Simulate two independent installations. Stop on a real three-choice event
// settlement because its filename persists in the save, unlike most UI art.
function checkTransfer(from,to,extension,requireFile) {
  const game = from.MainGodCore;
  const id = "cyberpunk-edgerunners-night-city";
  let state = game.answerMainGodInvite(game.createInitialState(),"yes");
  state = game.setPlayerName(state,"QA");
  state = game.setPlayerGender(state,"male");
  state = game.setPlayerProfession(state,"emergency-medic");
  state = game.confirmPlayerCreation(game.setPlayerPersonality(state,"calm"));
  state.screen = "hub";
  state.pending = null;
  state.campaign.tutorialComplete = true;
  state.campaign.firstAlienRecruitBonus = false;
  state.campaign.unlockedScenarios.push(id);
  state.party = state.party.filter(member=>member.id === "player-avatar");
  for (const key of ["zheng-zha","zhan-lan","zero"]) {
    const ally = game.charactersById[key];
    state.party.push({...ally,hp:ally.maxHp,block:0,active:true});
  }
  state = game.beginScenario(state,id);
  if (state.screen === "recruit") state = game.chooseRecruit(state,state.pending.candidates[0]);
  if (state.screen === "scenario-intro") state = game.continueScenarioIntro(state);
  const node = state.run.map.layers.flat().find(n=>n.type === "event");
  state.run.currentLayer = node.layer-1;
  state.run.currentLane = node.lane;
  state = game.chooseMapNode(state,node.id);
  const route = state.pending.choices.find(item=>item.imageFile).routeId;
  for (let i=0;i<3;i++) {
    const choice = state.pending.choices.find(item=>item.routeId === route) || state.pending.choices[0];
    state = game.resolveEvent(state,choice.id);
  }
  assert.equal(state.screen,"event-result");
  const save = from.MainGodSave.pack([{slot:2,state}]);
  const [loaded] = to.MainGodSave.unpack(save);
  const memory = new Map();
  const store = {getItem:k=>memory.get(k) ?? null, setItem:(k,v)=>memory.set(k,v)};
  to.MainGodSave.write(store,1,null,loaded.state);
  const imported = to.MainGodSave.read(memory.get(to.MainGodSave.key(1)));
  const old = "./src/assets/generated/" + imported.pending.result.imageFile;
  const image = to.MainGodArt.resolve(old);
  assert.ok(image.endsWith(extension) && image !== old,old);
  if (extension === ".webp") requireFile(image);
  else assert.ok(existsSync(join(root,image)),image);
  assert.equal(imported.rewardPoints,state.rewardPoints);
  assert.equal(to.MainGodCore.continueEventResult(imported).screen,"map");
}

function checkGameAssets(scripts, sources, requireFile) {
  const core = scripts.indexOf("src/game-core.js");
  assert.ok(core > 0);
  function runtime(read) {
    const ctx = vm.createContext({structuredClone});
    for (const url of [...scripts.slice(0,core+1), "src/game-art.js","src/game-save.js","src/audio-manifest.js"]) {
      vm.runInContext(read(url),ctx,{filename:url});
    }
    return ctx;
  }
  const ctx = runtime(url=>sources.get(url));
  const desktop = runtime(url=>readFileSync(join(root,url),"utf8"));
  checkTransfer(ctx,desktop,".png",requireFile);
  checkTransfer(desktop,ctx,".webp",requireFile);
  const d = ctx.MainGodData;
  const art = ctx.MainGodArt;
  const keys = new Set();
  for (const [kind,rows] of Object.entries({skill:d.cards, enemy:d.enemies, character:d.characters,
    equipment:d.equipment, scenario:d.scenarios, "source-cover":d.cardSources})) {
    for (const {id} of rows) {
      if (kind !== "scenario" || id !== "tutorial") keys.add(kind + "-" + id);
    }
  }
  for (const person of d.playerProfessions) {
    for (const sex of ["male","female"]) keys.add("character-player-" + person.id + "-" + sex);
  }
  for (const key of keys) {
    const dest = art.path(key);
    assert.match(dest,/^\.\/src\/assets\/generated\/[\w-]+\.webp$/);
    requireFile(dest);
    assert.equal(art.resolve("./src/assets/generated/" + key + ".png"),dest,"Legacy save: " + key);
    assert.equal(art.resolve("./src/assets/generated/" + key + ".webp"),dest,"Current art: " + key);
  }
  const generated = "./src/assets/generated/";
  for (const [key] of art.frames) {
    const path = generated + key;
    assert.ok(art.framing(path+".webp"),"Missing crop for " + key);
    assert.equal(art.framing(path+".png"),art.framing(path+".webp"));
  }
  for (const {id} of d.characters) requireFile("./src/assets/fighters/" + id + ".js");
  for (const source of d.characterSources) requireFile(generated + (source.heroFileName || "roster-hero-" + source.id + ".webp"));
  for (const group of Object.values(ctx.MainGodAudioManifest)) {
    for (const cue of Object.values(group)) requireFile(cue.src);
  }
  for (const item of JSON.stringify(d).matchAll(/"([\w-]+\.webp)"/g)) requireFile(generated+item[1]);
  for (const item of JSON.stringify(d).matchAll(/"(\.\/src\/assets\/[\w./-]+\.webp)"/g)) requireFile(item[1]);
  for (const [_,card,filename] of sources.get("src/game-cinematics.js").matchAll(/card:\s*"([\w-]+)",\s*file:\s*"([\w-]+\.mp4)"/g)) {
    requireFile("./src/assets/cinematics/" + filename);
    requireFile("./src/assets/cinematics/" + card + ".webp");
  }
  const movieNames = ["chu","zheng","zhan","zero","ying","heng"];
  for (const id of movieNames) for (const take of ["idle","reply"]) requireFile("./src/assets/lobby/" + id + "-" + take + ".mp4");
  requireFile("./src/assets/lobby/zheng-burst.mp4");
  for (const key of ["brood","guard","queen","outbreak"]) requireFile("./src/assets/creatures/" + key + ".webp");
  return keys.size;
}

export function verifyMobile(destination) {
  const folder = resolve(destination);
  const read = name => readFileSync(join(folder,name));
  const readText = name => read(name).toString("utf8");
  const {version,files} = JSON.parse(readText("release.json"));
  assert.match(version,/^[0-9a-f]{16}$/);
  assert.equal(readText("version.txt"),version);
  const html = readText("index.html");
  assert.ok(html.includes('name="mg-release" content="' + version + '"'));
  assert.doesNotMatch(html,/MG_(?:VERSION|RELEASE|CSS|GAME|BOOT)/);
  const expected = new Map(files.map(row=>[row.url,row]));
  const requireFile = (path, from = "index.html") => {
    for (const base of roots) {
      const resolved = new URL(path,new URL(from,base));
      assert.ok(resolved.href.startsWith(base),"Escaped base path: " + path);
      const url = resolved.href.slice(base.length).split(/[?#]/)[0];
      assert.ok(expected.has(url), from + " references missing " + url);
    }
  };
  assert.equal(expected.size,files.length);
  assert.equal(new Set([...expected.keys()].map(k=>k.toLowerCase())).size,files.length);
  const disk = readdirSync(folder,{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory())
    .map(f=>join(f.parentPath,f.name).slice(folder.length+1).replaceAll("\\","/"));
  assert.deepEqual(disk.sort(),[...expected.keys(),"sw.js","version.txt","release.json"].sort());
  const sources = new Map();
  let images = 0, total = 0, boot = 0;
  for (const {url,hash,size,boot:essential,chunks} of files) {
    const font = url.startsWith("src/assets/fonts/");
    if (font) assert.match(url,/^src\/assets\/fonts\/(?:armory-(?:display|digits)\.woff2|OFL\.txt)$/);
    else assert.match(url,/^(?:index\.html|src\/[\w./-]+\.(?:js|css|svg|webmanifest|mp4|webm|webp|png|jpg|wav|mp3|ogg))$/);
    assert.doesNotMatch(url,/(?:\.\.|-sheet(?:-\d+)?\.|\/tmp\/|\/scripts\/|\/test\/|\/node_modules\/|\.mjs|boot-sw\.js)/i);
    const bytes = read(url);
    if (font) {
      assert.equal(essential,false,url);
      assert.deepEqual(bytes,readFileSync(join(root,url)));
      if (url.endsWith(".woff2")) assert.equal(bytes.toString("ascii",0,4),"wOF2",url);
    }
    assert.equal(size,bytes.length,url);
    assert.equal(hash,digest(bytes),url);
    if (/\.(?:mp4|webm|mp3|ogg)$/.test(url)) {
      const part = 524288;
      assert.equal(chunks.length,Math.ceil(bytes.length/part));
      chunks.forEach((key,index) => assert.equal(key,digest(bytes.subarray(index*part,(index+1)*part)),url));
    } else assert.equal(chunks,undefined);
    assert.equal(typeof essential,"boolean");
    total+=size;
    if (essential) boot+=size;
    if (url.endsWith(".jpg")) {
      assert.match(url,/^src\/assets\/app\/(?:cover|invite)\.jpg$/);
      assert.equal(essential,false,url);
      assert.equal(hash,digest(readFileSync(join(root,url))),url);
      assert.equal(bytes.readUInt16BE(0),0xffd8,url);
    } else if (url.includes("/assets/app/") || !url.includes("/assets/")) assert.ok(essential,url);
    if (/\/(fighters|generated|audio|cinematics)\//.test(url)) {
      assert.equal(essential,url === "src/assets/audio/score-rift.mp3",url);
    }
    if (url.endsWith(".png")) {
      assert.ok(url.startsWith("src/assets/app/"));
      assert.deepEqual(bytes,readFileSync(join(root,url)));
    } else if (url.endsWith(".webp")) {
      const [w,h] = dimensions(bytes);
      assert.ok(w > 0 && h > 0,url);
      const src = join(root,url.replace(/\.webp$/,".png"));
      if (url.startsWith("src/assets/generated/") && existsSync(src)) {
        const input = readFileSync(src);
        const ow = input.readUInt32BE(16), oh = input.readUInt32BE(20);
        assert.ok(w <= ow && h <= oh && Math.abs(w/ow - h/oh) <= .003,url + " aspect");
        assert.ok(Math.min(ow,oh,475) <= Math.min(w,h),url + " resolution");
        images++;
      } else assert.equal(hash,digest(readFileSync(join(root,url))),url);
    } else if (/\.(?:js|css|webmanifest|html|svg)$/.test(url)) {
      const text = bytes.toString("utf8");
      assert.ok(!text.includes("\r\n"),"Unstable line endings in " + url);
      if (url.endsWith(".js")) new vm.Script(text,{filename:url});
      assert.doesNotMatch(text,/(?:\b[a-z]:[\\/]+Users[\\/]|\/Users\/|\/home\/|file:\/\/\/|InfinityPreview-)/i,url);
      if (!url.includes("/assets/")) {
        sources.set(url,text);
        assert.doesNotMatch(text.replaceAll(/assets\/app\/[\w-]+\.png/g,""), /\.png\b/i,url + " stale PNG");
        for (const item of text.matchAll(/\.\/src\/assets\/[\w./-]+\.(?:svg|js|png|jpg|webp|mp4|wav|mp3)\b/g)) requireFile(item[0]);
        if (url.endsWith(".css")) {
          for (const item of text.matchAll(/url\(["']?([^)"'\s]+)["']?\)/g)) {
            // Encoded SVG fragments can themselves contain url(%23filter).
            if (!/^(?:#|%23|data:|var\()/.test(item[1])) requireFile(item[1],url);
          }
        }
      }
    }
  }
  const sw = read("sw.js");
  requireFile("./src/assets/fonts/OFL.txt");
  assert.deepEqual(sw,readFileSync(join(root,"src/boot-sw.js")));
  new vm.Script(sw.toString(),{filename:"sw.js"});
  const withoutIndex = files.filter(row=>row.url!=="index.html");
  assert.equal(digest(JSON.stringify([html.replace(version,"__MG_VERSION__"),digest(sw),withoutIndex])).slice(0,16),version);
  const manifest = JSON.parse(sources.get("src/app.webmanifest"));
  for (const icon of manifest.icons) requireFile(icon.src,"src/app.webmanifest");
  for (const base of roots) {
    for (const url of [manifest.start_url,manifest.scope]) assert.equal(new URL(url,base+"src/app.webmanifest").href,base);
  }
  for (const tag of html.matchAll(/(?:href|src)="([^"]+)"/g)) requireFile(tag[1]);
  const blocks = [...html.matchAll(/<template id="mg-(css|game)">([\s\S]*?)<\/template>/g)];
  assert.deepEqual(blocks.map(m=>m[1]), ["css","game"]);
  const scripts = [...blocks[1][2].matchAll(/<script src="\.\/(src\/[^"]+\.js)"/g)].map(m=>m[1]);
  assert.equal(scripts.at(-1),"src/game-ui.js");
  assert.equal((html.replaceAll(/<template[^>]*>[\s\S]*?<\/template>/g,"").match(/<script\b/g)||[]).length,1);
  assert.ok(html.includes('<script src="./src/boot.js">'));
  for (const name of ["train-panels.webp","carriage.webp","zheng-zha.webp","platform.webp","threshold.webp"]) {
    assert.ok(expected.get("src/assets/lobby/" + name)?.boot,name);
  }
  assert.equal(expected.get("src/assets/lobby/opening.mp4")?.boot,false);
  assert.ok(expected.get("src/assets/audio/score-rift.mp3")?.boot);
  assert.ok(expected.get("src/assets/app/play-qr.png")?.boot);
  const publicSite = "https://kenzolck-source.github.io/Infinity/";
  assert.ok(html.includes('property="og:url" content="'+publicSite+'"'));
  assert.ok(html.includes('property="og:image" content="'+publicSite+'src/assets/app/cover.jpg"'));
  for (const image of ["cover.jpg","invite.jpg"]) {
    assert.equal(expected.get("src/assets/app/"+image)?.boot,false);
  }
  const keys = checkGameAssets(scripts,sources,requireFile);
  verifyOpening(folder,sources);
  return {version,images,keys,files:files.length,total,boot};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const destination = process.argv[2];
  assert.equal(rewriteArt("assets/app/icon-192.png id.png .png \\.png$"),
    "assets/app/icon-192.png id.webp .webp \\.(?:webp|png)$");
  const first = await buildMobile(destination);
  const second = await buildMobile(destination);
  assert.equal(second.version,first.version,"Unstable release");
  assert.equal(second.changed,0,"Warm build wrote public files");
  assert.equal(second.converted,0,"Warm build re-encoded assets");
  console.log(JSON.stringify(verifyMobile(destination)));
}
