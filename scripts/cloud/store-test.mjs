// Deterministic and offline. Exercise the same merge, local write and
// scheduling code as the browser with a virtual clock and no network.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import vm from "node:vm";
import {loadFusions} from "../fusion-test.mjs";
import {exampleSlots} from "../save-test.mjs";

const source=name=>readFileSync(new URL("../../src/"+name+".js",import.meta.url),"utf8");

export async function verifyCloudStore() {
  await loadFusions();
  await import("../../src/game-save.js");
  const saves=globalThis.MainGodSave;
  const [home,battle,old]=exampleSlots(globalThis.MainGodCore).map(s=>JSON.stringify(s));
  const snapshot=(a=null,b=null,c=null)=>({schema:1,active:1,slots:[a,b,c]});
  const values=new Map([[saves.key(1),home]]);
  const storage={getItem:k=>values.get(k)??null,removeItem:k=>values.delete(k),setItem:(k,v)=>values.set(k,v)};
  const local={MainGodSave:saves, localStorage:storage};
  vm.runInNewContext(source("cloud-store"),local);
  const store=local.MainGodCloudStore;
  const pc=snapshot(home), phone=snapshot(battle), before=snapshot(old);
  // Strings stand in for their digests here. Only equality matters.
  const merge=(l,r,answers)=>store.reconcile(before,l,r,l,r,answers);
  assert.deepEqual(Array.from(merge(pc,phone).conflicts),[0]);
  const both=merge(pc,phone,{0:"both"});
  assert.equal(both.conflicts.length,0);
  assert.deepEqual(Array.from(both.snapshot.slots),[battle,home,null]);
  assert.equal(merge(pc,phone,{0:"local"}).snapshot.slots[0],home);
  assert.equal(merge(pc,phone,{0:"cloud"}).snapshot.slots[0],battle);
  assert.equal(merge(snapshot(home,battle,old),phone,{0:"both"}).conflicts.length,1);
  assert.equal(merge(snapshot(),phone).snapshot.slots[0],battle);
  assert.equal(merge(pc,snapshot()).snapshot.slots[0],home);
  assert.throws(()=>store.validate({...pc,schema:99}),/version/);
  assert.throws(()=>store.validate({...pc,slots:[home]}),/invalid/);
  assert.throws(()=>store.validate(snapshot('{"practice":true}')),/invalid/);
  assert.throws(()=>store.validate(snapshot(saves.pack([{slot:1,state:JSON.parse(home)}]))),/invalid/);
  const target={...snapshot(old,home,battle),active:2};
  let applied=false;
  const ui={safe:()=>true,validate:()=>true,apply:i=>applied=i};
  assert.throws(()=>store.localApply(pc,target,{...ui,safe:()=>false}),/busy/);
  assert.throws(()=>store.localApply(phone,target,ui),/changed/);
  assert.throws(()=>store.localApply(pc,target,{...ui,validate:()=>false}),/invalid/);
  const original=storage.setItem;
  storage.setItem=(k,v)=>{
    if (k==="main-god-active-slot") throw new Error("QuotaExceededError");
    original(k,v);
  };
  assert.throws(()=>store.localApply(pc,target,ui),/storage/);
  assert.equal(applied,false);
  assert.ok(store.same(store.read(),pc));
  assert.equal(values.size,1);
  storage.setItem=original;
  store.localApply(pc,target,ui);
  assert.equal(applied,2);
  assert.ok(store.same(store.read(),target));

  // A player makes one move per second for one hour, then goes idle.
  let time=1700000000000, ticket=0, version=0, cloud, lastUploaded, revision;
  const timers=new Map(), events={}, state=new Map(), writes=[];
  let checks=0, pairing=0, current=snapshot("0");
  const api={
    async get() {checks++; return null;},
    async put(prev,next,save) {
      assert.equal(prev??null,revision??null);
      revision=next;
      lastUploaded=save.slots[0];
      writes.push(time);
      return time;
    },
    async issue() {pairing++;return {};}
  };
  const listen=(e,fn)=>{events[e]=fn;};
  const context={
    document:{body:{},hidden:false,addEventListener:listen},addEventListener:listen,
    location:{hash:""},navigator:{onLine:true},Date:{now:()=>time},
    setTimeout(fn,n) { timers.set(++ticket,{fn,at:time+n}); return ticket; },
    clearTimeout(id) {timers.delete(id);},
    MainGodCloudView:{bind:v=>cloud=v,update(){}},
    MainGodCloudStore:{read:()=>current,validate(){},same:store.same,fingerprint:async s=>s,
      async access(k,v) { if (v===undefined) return state.get(k); state.set(k,v); }},
    MainGodCloudWire:{generate:()=>new Uint8Array(32),available:()=>true,rev:()=>String(++version),vault:async()=>api}
  };
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  async function advance(ms) {
    const target=time+ms;
    for (;;) {
      const next=[...timers.entries()].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];
      if (!next) break;
      const [id,t]=next;
      timers.delete(id);
      time=t.at;
      t.fn();
      await settle();
    }
    time=target;
  }
  vm.runInNewContext(source("game-cloud"),context);
  context.MainGodCloud.bind({practice:()=>false,warning:()=>false,safe:()=>true});
  await settle();
  context.MainGodCloud.changed();
  await advance(60000);
  assert.equal(writes.length+checks+pairing,0);
  await cloud.queue("start");
  assert.equal(pairing,1);
  assert.equal(writes.length,1);
  for (let i=1;i<=3600;i++) {
    current=snapshot(String(i));
    context.MainGodCloud.changed();
    await advance(1000);
  }
  await advance(15000);
  assert.equal(lastUploaded,"3600");
  const batches=writes.length-1;
  assert.ok(batches<=361 && batches>=350);
  assert.ok(writes.slice(1).every((t,i)=>t-writes[i]>=10000));
  assert.equal(checks,0);
  events.focus();
  await settle();
  await advance(20000);
  assert.equal(checks,2);
  await advance(3600000);
  assert.equal(checks,2);
  assert.equal(writes.length-1,batches);
  current=snapshot("3601");
  context.MainGodCloud.changed();
  context.document.hidden=true;
  events.visibilitychange();
  await settle();
  assert.equal(lastUploaded,"3601");
  assert.equal(cloud.status().mode,"synced");
  console.log("Verified cloud conflict choices, local rollback and opt-in. 3600 simulated moves in an hour:",batches,"ordinary PUTs. Idle hour: zero calls.");
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await verifyCloudStore();
