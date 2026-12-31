// Copied to the game root on release. All keys, including the cache name,
// are scoped so multiple games on one Pages origin can coexist.
"use strict";
const root = new URL(self.registration.scope);
const bucket = "infinity-files-v1:" + root.pathname;
const key = suffix => new URL(".mg/" + suffix,root).href;
const activeKey = key("active");
const fileKey = row => key("blob/" + row.hash);
const catalogs = new Map(), pins = new Map(), inFlight = new Map();
const chunkSize = 512*1024;
const artwork = new Map([
  ["src/assets/lobby/carriage.webp","carriage"],
  ["src/assets/lobby/train-panels.webp","panels"]
]);
let queue = Promise.resolve();

self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));

function manifest(raw) {
  if (!raw || !/^[a-f0-9]{16}$/.test(raw.version) || !Array.isArray(raw.files)) throw Error("catalog");
  const paths = new Map();
  for (const row of raw.files) {
    const url = new URL(row.url,root);
    if (!row.url || !url.href.startsWith(root.href) || url.search || url.hash ||
      paths.has(url.pathname) || !Number.isSafeInteger(row.size) || row.size < 0 ||
      !/^[a-f0-9]{64}$/.test(row.hash)) throw Error("catalog");
    if (row.chunks && (!Array.isArray(row.chunks) || row.chunks.length !== Math.ceil(row.size/chunkSize) ||
      row.chunks.some(hash=>!/^[a-f0-9]{64}$/.test(hash)))) throw Error("catalog");
    paths.set(url.pathname,row);
  }
  if (!paths.get(root.pathname+"index.html")?.boot) throw Error("catalog");
  return {...raw,paths};
}

async function readCatalog(cache,version) {
  if (!version) return null;
  if (!catalogs.has(version)) {
    const saved = await cache.match(key("catalog/"+version));
    if (!saved) return null;
    catalogs.set(version,manifest(await saved.json()));
  }
  return catalogs.get(version);
}

async function installed(cache) {
  const pointer = await cache.match(activeKey);
  return pointer ? readCatalog(cache,await pointer.text()) : null;
}

// Opening another tab can activate a new release. Keep existing tabs on their
// own catalog, including after the browser evicts the idle worker process.
async function pin(cache,id,version) {
  if (!id || pins.get(id) === version) return;
  await cache.put(key("tab/"+id),new Response(version));
  pins.set(id,version);
}

async function forTab(cache,id) {
  if (id && !pins.has(id)) {
    const saved = await cache.match(key("tab/"+id));
    if (saved) pins.set(id,await saved.text());
  }
  return id && pins.has(id) ? readCatalog(cache,pins.get(id)) : installed(cache);
}

async function metadata(path,timeout) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),timeout);
  try {
    const res = await fetch(new URL(path,root),{cache:"no-store",signal:controller.signal});
    if (!res.ok) throw Error("network");
    return await res.text();
  } finally { clearTimeout(timer); }
}

// Count decoded file bytes, matching the release manifest even when the
// web server uses gzip/Brotli or sends no Content-Length.
async function download(cache,row,onBytes,part) {
  const controller = new AbortController();
  let timer;
  function deadline() {
    clearTimeout(timer);
    timer = setTimeout(()=>controller.abort(),30000);
  }
  deadline();
  try {
    const request = {cache:"no-store",signal:controller.signal};
    if (part) request.headers = {Range:`bytes=${part.start}-${part.start+part.size-1}`};
    const response = await fetch(new URL(row.url,root),request);
    // Static hosts without byte serving may reply 200 to a Range. Verify
    // their complete response once and keep it as a single cache entry.
    const entry = part && response.status === 206 ? part : row;
    if (response.status !== 200 && entry === row) throw Error("network");
    const bytes = new Uint8Array(entry.size);
    let offset = 0;
    function receive(chunk) {
      if (offset+chunk.length > bytes.length) throw Error("integrity");
      bytes.set(chunk,offset);
      offset += chunk.length;
      if (onBytes) onBytes(chunk.length);
    }
    if (response.body) {
      const reader = response.body.getReader();
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        receive(value);
        deadline();
      }
    } else receive(new Uint8Array(await response.arrayBuffer()));
    if (offset !== entry.size) throw Error("integrity");
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
    if (Array.from(hash,b=>b.toString(16).padStart(2,"0")).join("") !== entry.hash) throw Error("integrity");
    const headers = {
      "Content-Type":response.headers.get("Content-Type") || "application/octet-stream",
      "Content-Length":String(bytes.length),"Accept-Ranges":"bytes"
    };
    try { await cache.put(fileKey(entry),new Response(bytes,{headers})); }
    catch (err) {
      // An optional movie may still play when the cache is full. The launch
      // set, in contrast, must all be durable before changing the pointer.
      if (row.boot) throw err;
    }
    return {bytes,headers};
  } finally { clearTimeout(timer); }
}

async function resource(cache,row) {
  const cached = await cache.match(fileKey(row));
  if (cached) return cached;
  if (!inFlight.has(row.hash)) {
    inFlight.set(row.hash,download(cache,row).finally(()=>inFlight.delete(row.hash)));
  }
  const {bytes,headers} = await inFlight.get(row.hash);
  return new Response(bytes,{headers});
}

function interval(value,size) {
  if (!value) return {start:0,end:size-1};
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!match || !match[1] && !match[2]) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]));
  const end = !match[1] || !match[2] ? size-1 : Math.min(size-1,Number(match[2]));
  return start > end || start >= size ? null : {start,end};
}

// A video element can probe bytes 0–1, jump to the end, or cancel the stream
// at any moment. Fetch and authenticate only the chunks the player reads.
async function media(cache,row,request) {
  const range = request.headers.get("Range");
  const bounds = interval(range,row.size);
  if (!bounds) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+row.size}});
  const {start,end} = bounds;
  const stream = row.chunks && !row.boot && typeof ReadableStream === "function";
  const complete = stream ? await cache.match(fileKey(row)) : await resource(cache,row);
  if (complete && !range) return complete;
  const headers = {"Accept-Ranges":"bytes","Content-Length":String(end-start+1)};
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${row.size}`;
  const init = {status:range ? 206 : 200,headers};
  if (complete) {
    const blob = await complete.blob();
    headers["Content-Type"] = blob.type;
    return new Response(blob.slice(start,end+1),init);
  }
  const types = {mp4:"video/mp4",webm:"video/webm",mp3:"audio/mpeg",ogg:"audio/ogg"};
  headers["Content-Type"] = types[row.url.split(".").at(-1)] || "application/octet-stream";
  let pos = start, whole, stopped = false;
  async function next() {
    const index = Math.floor(pos/chunkSize);
    const first = index*chunkSize;
    const last = Math.min(end+1,first+chunkSize);
    const part = {hash:row.chunks[index],start:first,size:Math.min(row.size-first,chunkSize)};
    if (whole) return whole.slice(pos,last);
    const saved = await cache.match(fileKey(part));
    let bytes;
    if (saved) bytes = new Uint8Array(await saved.arrayBuffer());
    else {
      if (!inFlight.has(part.hash)) {
        inFlight.set(part.hash,download(cache,row,null,part).finally(()=>inFlight.delete(part.hash)));
      }
      bytes = (await inFlight.get(part.hash)).bytes;
      if (bytes.length === row.size) {
        whole = bytes;
        return bytes.slice(pos,last);
      }
    }
    return bytes.slice(pos-first,last-first);
  }
  // Fail before sending 206 if the very first chunk is not available.
  const first = await next();
  return new Response(new ReadableStream({
    async pull(controller) {
      const chunk = pos === start ? first : await next();
      if (stopped) return;
      pos += chunk.length;
      controller.enqueue(chunk);
      if (pos > end) controller.close();
    },
    cancel() { stopped = true; }
  }),init);
}

async function serve(event,url) {
  const req = event.request;
  let cache;
  try { cache = await caches.open(bucket); }
  catch { return fetch(req); }
  const navigation = req.mode === "navigate" &&
    (url.pathname === root.pathname || url.pathname === root.pathname+"index.html");
  const release = navigation ? await installed(cache) : await forTab(cache,event.clientId);
  const row = release?.paths.get(navigation ? root.pathname+"index.html" : url.pathname);
  if (!row) return fetch(req);
  if (navigation) {
    const page = await cache.match(fileKey(row));
    if (!page) return fetch(req);
    await pin(cache,event.resultingClientId,release.version);
    return page;
  }
  return row.chunks || req.headers.has("Range") ? media(cache,row,req) : resource(cache,row);
}

self.addEventListener("fetch",event=>{
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(root.href)) return;
  const url = new URL(req.url);
  if (url.pathname !== root.pathname && url.pathname !== root.pathname+"index.html" &&
    !url.pathname.startsWith(root.pathname+"src/")) return;
  event.respondWith(serve(event,url).catch(()=>new Response("Game asset unavailable",{status:503})));
});

// Garbage-collect only this game's unreferenced files after a successful
// release. Never touch IndexedDB, localStorage or another application's caches.
async function sweep(cache,current) {
  const windows = await self.clients.matchAll({type:"window",includeUncontrolled:true});
  const clients = new Set(windows.filter(w=>w.url.startsWith(root.href)).map(w=>w.id));
  const live = new Set([current.version]);
  for (const id of clients) {
    const record = await forTab(cache,id);
    if (record) live.add(record.version);
  }
  const hashes = new Set();
  for (const version of live) {
    const record = await readCatalog(cache,version);
    record?.files.forEach(row=>{
      hashes.add(row.hash);
      row.chunks?.forEach(hash=>hashes.add(hash));
    });
  }
  for (const request of await cache.keys()) {
    const [type,id] = request.url.slice(key("").length).split("/");
    if (type === "tab" && !clients.has(id)) {
      pins.delete(id);
      await cache.delete(request);
    } else if (type === "catalog" && !live.has(id)) {
      catalogs.delete(id);
      await cache.delete(request);
    } else if (type === "blob" && !hashes.has(id)) await cache.delete(request);
  }
}

async function stage(cache,release,send,offline) {
  // Identical files at different paths need one download and one cache entry.
  const unique = new Map(), needed = [];
  let boot = 0, demand = 0;
  for (const row of release.files) {
    if (row.boot) {
      boot += row.size;
      unique.set(row.hash,row);
    } else demand += row.size;
  }
  const rows = [...unique.values()].sort((a,b)=>Number(artwork.has(b.url))-Number(artwork.has(a.url)));
  const found = await Promise.all(rows.map(row=>cache.match(fileKey(row))));
  const art = async (row,res) => {
    const slot = artwork.get(row.url);
    if (slot && res) send("art",{slot,blob:await res.blob()});
  };
  for (const [i,row] of rows.entries()) {
    if (!found[i]) needed.push(row);
    else if (artwork.has(row.url)) await art(row,found[i]);
  }
  const need = needed.reduce((n,row)=>n+row.size,0);
  const opening = release.paths.get(root.pathname+"src/assets/lobby/opening.mp4");
  send("plan",{boot,demand,need,offline,version:release.version,opening:opening?.boot ? 0 : opening?.size || 0});
  if (needed.length && offline) throw Error("incomplete");
  let error, received = 0, notified = 0;
  const progress = n => {
    received += n;
    if (Date.now()-notified < 60 && received !== need) return;
    notified = Date.now();
    send("progress",{received});
  };
  async function worker() {
    while (!error && needed.length) {
      const row = needed.shift();
      try {
        await download(cache,row,progress);
        if (artwork.has(row.url)) await art(row,await cache.match(fileKey(row)));
      } catch (err) { error ||= err; }
    }
  }
  await Promise.all(Array.from({length:Math.min(5,needed.length)},worker));
  if (error) throw error;
  send("verified",{received});
}

async function launch(event) {
  const port = event.ports[0];
  const send = (type,data={}) => port.postMessage({type,...data});
  let previous;
  try {
    const cache = await caches.open(bucket);
    previous = await installed(cache);
    let release = previous, offline = !!event.data.installed;
    if (offline && !previous) throw Error("incomplete");
    if (!offline) {
      try {
        const next = previous ? (await metadata("version.txt",4500)).trim() : "";
        if (!previous || next !== previous.version) {
          release = manifest(JSON.parse(await metadata("release.json",20000)));
          if (next && release.version !== next) throw Error("catalog");
        }
      } catch (error) {
        if (!previous || error.message === "catalog" || error instanceof SyntaxError) throw error;
        release = previous;
        offline = true;
      }
    }
    await stage(cache,release,send,offline);
    if (previous?.version !== release.version) {
      const {version,files} = release;
      await cache.put(key("catalog/"+version),new Response(JSON.stringify({version,files})));
      catalogs.set(version,release);
      // The only commit point. A failed update leaves the old pointer intact.
      await cache.put(activeKey,new Response(version));
    }
    if (event.data.page === release.version) await pin(cache,event.source.id,release.version);
    send("ready",{version:release.version,offline});
    if (previous?.version !== release.version || catalogs.size > 1) {
      await sweep(cache,release).catch(()=>{});
    }
  } catch (error) {
    const restricted = ["SecurityError","NotSupportedError","NotAllowedError","InvalidStateError"].includes(error.name);
    const reason = error.name === "QuotaExceededError" ? "storage" : restricted ? "restricted" : error.message;
    send("failed",{previous:previous?.version || "",reason});
  } finally { port.close(); }
}

self.addEventListener("message",event=>{
  if (event.data?.type !== "mg-launch" || !event.ports[0] || !event.source?.id) return;
  // Serialize commits when two tabs open during a release.
  queue = queue.catch(()=>{}).then(()=>launch(event));
  event.waitUntil(queue);
});
