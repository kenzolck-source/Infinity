// node scripts/cloud/worker-test.mjs [--live]
// Uses a temporary account and opaque test data. Never reads a player's browser.
import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {randomBytes} from "node:crypto";
import {fileURLToPath} from "node:url";
import worker from "./worker.mjs";

export const endpoint = "https://infinity-saves-v1.monday-wife-ig-cloud-publisher.workers.dev";
const origin = "https://kenzolck-source.github.io";
const rev = () => randomBytes(16).toString("hex");
const token = () => randomBytes(32).toString("base64url");

export async function memoryWorker() {
  const {DatabaseSync} = await import("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("schema.sql",import.meta.url),"utf8"));
  const ok = {limit:async ()=>({success:true})};
  const env = {TRAFFIC:ok, ENROLL:ok, DB:{prepare(sql) {
    const stmt = db.prepare(sql);
    return {bind: (...args)=>({first:()=>stmt.get(...args), run:()=>stmt.run(...args)})};
  }}};
  return {db,env,fetch:async(url,opts)=>worker.fetch(new Request(url,opts),env)};
}

async function test(live) {
  const fake = live ? null : await memoryWorker();
  const transport = fake?.fetch || fetch;
  const bearer = token(), first = rev(), second = rev(), claim = token();
  const one = randomBytes(3100).toString("base64url");
  const two = randomBytes(4096).toString("base64url");
  const envelope = randomBytes(60).toString("base64url");
  const call = async (method, path="save", headers={}, body, key=bearer) =>
    transport(endpoint+"/v1/"+path,{method, headers:{Origin:origin,Authorization:"Bearer "+key,...headers},body,redirect:"error",signal:AbortSignal.timeout(12000)});
  const expect = async (status,promise) => {
    const r=await promise;
    assert.equal(r.status,status,"HTTP "+r.status+" (expected "+status+")");
    if (status!==403) assert.equal(r.headers.get("Access-Control-Allow-Origin"),origin);
    return r;
  };
  const match = t=>({"If-Match":'"'+t+'"'});
  const create = {"If-None-Match":"*","X-Next":first};
  const replace = {"X-Next":second,...match(first)};
  const link = {"X-Claim":claim};
  let created = false;
  try {
    await expect(204,call("OPTIONS"));
    await expect(404,call("GET"));
    await expect(204,call("PUT","save",create,one));
    created = true;
    await expect(412,call("PUT","save",create,two));
    const saved = await expect(200,call("GET"));
    assert.equal(saved.headers.get("ETag"),'"'+first+'"');
    assert.ok(Number(saved.headers.get("X-Saved"))>0);
    assert.ok(await saved.text()===one);
    await expect(304,call("GET","save",{"If-None-Match":'"'+first+'"'}));
    await expect(204,call("POST","link",link,envelope));
    const paired = await expect(200,call("POST","claim",{},undefined,claim));
    assert.ok(await paired.text()===envelope);
    await expect(404,call("POST","claim",{},undefined,claim));
    await expect(204,call("POST","link",link,envelope));
    await expect(204,call("DELETE","link",link));
    await expect(404,call("POST","claim",{},undefined,claim));
    const writers = await Promise.all([call("PUT","save",replace,two),call("PUT","save",{...replace,"X-Next":rev()},two)]);
    assert.deepEqual(writers.map(r=>r.status).sort(),[204,412]);
    await expect(412,call("DELETE","save",match(first)));
    const latest = await expect(200,call("GET"));
    assert.ok(await latest.text()===two);
    if (fake) {
      await expect(403,call("GET","save",{Origin:"https://example.org"}));
      await expect(401,call("GET","save",{Authorization:""}));
      await expect(404,call("GET","save",{},undefined,token()));
      await expect(400,call("POST","link",link,"test"));
      await expect(428,call("PUT","save",{},one));
      await expect(413,call("PUT","save",replace,"a".repeat(786433)));
      await expect(204,call("POST","link",link,envelope));
      fake.db.exec("UPDATE infinity_v1 SET expires=1");
      await expect(404,call("POST","claim",{},undefined,claim));
      const previous=fake.env.TRAFFIC;
      fake.env.TRAFFIC={limit:async()=>({success:false})};
      await expect(429,call("GET"));
      fake.env.TRAFFIC=previous;
    }
  } finally {
    if (created) {
      const current = await call("GET");
      const tag=current.headers.get("ETag");
      assert.ok(current.ok && tag);
      await expect(204,call("DELETE","save",{"If-Match":tag}));
      await expect(404,call("GET"));
    }
    fake?.db.close();
  }
  console.log((live?"Live":"Local")+" save API passed: conditional read, write race, one-time claim, cancel, cleanup.");
}
if (process.argv[1]===fileURLToPath(import.meta.url)) await test(process.argv.includes("--live"));
