// A single opaque envelope per player. Neither a name nor a slot number is
// an account identifier. The browser holds the encryption key, never D1.
const site = "https://kenzolck-source.github.io";
const revPattern = /^[0-9a-f]{32}$/;
const keyPattern = /^[A-Za-z0-9_-]{43}$/;
const maxSave = 768 * 1024;
const encoder = new TextEncoder();

async function lookup(scope, token) {
  const data = encoder.encode("infinity/" + scope + "/" + token);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256",data));
  return Array.from(hash,b=>b.toString(16).padStart(2,"0")).join("");
}

// Bound both fixed and chunked requests. Encrypted data is unpadded Base64url.
async function body(request, limit) {
  const n = Number(request.headers.get("Content-Length") || 0);
  if (n > limit || !request.body || request.headers.has("Content-Encoding")) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  const fragments = [];
  let length = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) { await reader.cancel(); return ""; }
    fragments.push(decoder.decode(value));
  }
  const raw = fragments.join("");
  return raw.length >= 40 && /^[\w-]+$/.test(raw) ? raw : "";
}

async function handle(req, env) {
  const url = new URL(req.url);
  const origin = req.headers.get("Origin");
  // No cookies or ambient credentials. A local file may explicitly pair via
  // its own bearer secret. Never reflect arbitrary origins or allow credentials.
  if (origin && origin !== site && origin !== "null") return new Response(null,{status:403});
  const headers = new Headers({
    "Access-Control-Allow-Origin":origin === "null" ? "*" : site,
    "Access-Control-Allow-Methods":"GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":"Authorization, Content-Type, If-Match, If-None-Match, X-Next, X-Claim",
    "Access-Control-Expose-Headers":"ETag, X-Saved, Retry-After",
    "Access-Control-Max-Age":"3600",
    "Cache-Control":"private, no-store, no-transform",
    "X-Content-Type-Options":"nosniff",
    "Content-Type":"text/plain; charset=utf-8",
    "Vary":"Origin"
  });
  const send = (status,text=null)=>new Response(text,{status,headers});
  const {pathname:path} = url;
  const method = req.method;
  if (url.search || !["/v1/save","/v1/link","/v1/claim"].includes(path)) return send(404);
  if (method === "OPTIONS") return send(204);
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ") || !keyPattern.test(auth.slice(7))) return send(401);
  const owner = await lookup(path==="/v1/claim"?"link":"save",auth.slice(7));
  const now = Date.now();
  const creating = method==="PUT" && req.headers.get("If-None-Match")==="*";
  const limited = async (binding,key)=>!(await binding.limit({key})).success;
  // Rate-limit unauthenticated operations independently of in-game writes.
  const peer = req.headers.get("CF-Connecting-IP") || "local";
  if (await limited(env.TRAFFIC,peer) ||
      (creating && await limited(env.ENROLL,peer)) ||
      (path==="/v1/claim" && await limited(env.ENROLL,"claim:"+peer))) {
    headers.set("Retry-After","60");
    return send(429);
  }
  const db = env.DB;
  if (path==="/v1/claim" && method==="POST") {
    // One conditional write consumes a code even if two phones scan together.
    const row = await db.prepare("UPDATE infinity_v1 SET challenge=NULL, expires=0 WHERE challenge=? AND expires>? RETURNING envelope")
      .bind(owner,now).first();
    return row ? send(200,row.envelope) : send(404);
  }
  if (path==="/v1/link" && (method==="POST" || method==="DELETE")) {
    const claim = req.headers.get("X-Claim") || "";
    if (!keyPattern.test(claim)) return send(400);
    const challenge = await lookup("link",claim);
    if (method==="DELETE") {
      await db.prepare("UPDATE infinity_v1 SET challenge=NULL, envelope=NULL, expires=0 WHERE owner=? AND challenge=?")
        .bind(owner,challenge).run();
      return send(204);
    }
    const wrapped = await body(req,80);
    if (wrapped.length!==80) return send(400);
    const changed = await db.prepare("UPDATE infinity_v1 SET challenge=?, envelope=?, expires=? WHERE owner=? RETURNING revision")
      .bind(challenge,wrapped,now+300000,owner).first();
    return send(changed ? 204 : 404);
  }
  if (path!=="/v1/save") return send(405);
  if (method==="GET") {
    const tag = req.headers.get("If-None-Match") || "";
    const row = await db.prepare("SELECT revision,saved,CASE WHEN revision=? THEN NULL ELSE payload END AS payload FROM infinity_v1 WHERE owner=?")
      .bind(tag.slice(1,-1),owner).first();
    if (!row) return send(404);
    headers.set("ETag",'"'+row.revision+'"');
    headers.set("X-Saved",String(row.saved));
    return row.payload===null ? send(304) : send(200,row.payload);
  }
  const expected = req.headers.get("If-Match") || "";
  if (!creating && !/^"[0-9a-f]{32}"$/.test(expected)) return send(428);
  const before = expected.slice(1,-1);
  if (method==="DELETE") {
    const removed = await db.prepare("DELETE FROM infinity_v1 WHERE owner=? AND revision=? RETURNING revision")
      .bind(owner,before).first();
    return send(removed ? 204 : 412);
  }
  if (method!=="PUT") return send(405);
  const next = req.headers.get("X-Next") || "";
  if (!revPattern.test(next) || next===before || (creating && expected)) return send(400);
  const payload = await body(req,maxSave);
  if (!payload) return send(413);
  const changed = creating
    ? await db.prepare("INSERT INTO infinity_v1 (owner,revision,saved,payload) VALUES(?,?,?,?) ON CONFLICT(owner) DO NOTHING RETURNING revision")
        .bind(owner,next,now,payload).first()
    : await db.prepare("UPDATE infinity_v1 SET revision=?,saved=?,payload=? WHERE owner=? AND revision=? RETURNING revision")
        .bind(next,now,payload,owner,before).first();
  if (!changed) return send(412);
  headers.set("ETag",'"'+next+'"');
  headers.set("X-Saved",String(now));
  return send(204);
}

export default {
  async fetch(request,env) {
    try { return await handle(request,env); }
    catch {
      // Never log request URLs, headers, identifiers or payloads.
      console.error(JSON.stringify({event:"save.unavailable"}));
      return new Response(null,{status:503,headers:{"Cache-Control":"no-store",
        "Access-Control-Allow-Origin":request.headers.get("Origin")==="null"?"*":site}});
    }
  }
};
