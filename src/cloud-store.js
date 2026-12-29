// IndexedDB is separate from the three normal save keys and from JSON
// exports. Only a device explicitly paired by the player has a link.
(function(global) {
  "use strict";
  const wire = global.MainGodCloudWire;
  const saves = global.MainGodSave;
  const slotKey = "main-god-active-slot";
  const keys = [1,2,3].map(saves.key);
  const fail = message=>{ throw new Error(message); };
  const same = (a,b)=>a.active===b.active && a.slots.every((x,i)=>x===b.slots[i]);
  let database;
  async function storage() {
    if (database) return database;
    return new Promise((resolve,reject)=>{
      const req=global.indexedDB.open("infinity-cloud-v1",1);
      req.onupgradeneeded=()=>req.result.createObjectStore("state");
      req.onsuccess=()=>{
        const db=database=req.result;
        db.onversionchange=()=>{ db.close(); database=null; };
        db.onclose=()=>{ database=null; };
        resolve(db);
      };
      req.onerror=req.onblocked=()=>reject(new Error("storage"));
    });
  }
  async function access(name,value) {
    try {
      const db=await storage();
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction("state",value===undefined?"readonly":"readwrite");
        const store=tx.objectStore("state");
        const req=value===undefined?store.get(name):value===null?store.delete(name):store.put(value,name);
        tx.oncomplete=()=>resolve(req.result);
        tx.onabort=tx.onerror=()=>reject(tx.error);
      });
    } catch { fail("storage"); }
  }
  function read() {
    try {
      const active=Number(localStorage.getItem(slotKey));
      return {schema:1, active:[1,2,3].includes(active)?active:1, slots:keys.map(k=>localStorage.getItem(k))};
    } catch { fail("storage"); }
  }
  function validate(snapshot,render) {
    if (snapshot?.schema!==1) fail("version");
    if (![1,2,3].includes(snapshot.active) || !Array.isArray(snapshot.slots) || snapshot.slots.length!==3) fail("invalid");
    for (const raw of snapshot.slots) {
      if (raw===null) continue;
      let game;
      try {
        // Apply the same strict tree, version, references and practice checks
        // as file import. Each slot is a raw game, never a backup wrapper.
        const entries=saves.unpack(raw);
        if (entries.length!==1 || entries[0].slot!==null) fail("invalid");
        game=entries[0].state;
      } catch { fail("invalid"); }
      if (render && !render(game)) fail("invalid");
    }
  }
  async function fingerprint(snapshot) {
    return {active:snapshot.active, slots:await Promise.all(snapshot.slots.map(raw=>raw===null?null:wire.hash(raw)))};
  }
  function localApply(before,after,ui) {
    if (same(before,after)) return;
    if (!ui.safe()) fail("busy");
    validate(after,ui.validate);
    if (!same(read(),before)) fail("changed");
    // No awaits between the comparison and writes. Grow slots last in case
    // the browser is nearly full. Roll back only our own writes on failure.
    const items=keys.map((key,i)=>[key,before.slots[i],after.slots[i]])
      .filter(([,a,b])=>a!==b && b!==null)
      .sort((a,b)=>(a[2].length-(a[1]?.length||0))-(b[2].length-(b[1]?.length||0)));
    if (before.active!==after.active) items.push([slotKey,localStorage.getItem(slotKey),String(after.active)]);
    const done=[];
    try {
      for (const item of items) {
        if (localStorage.getItem(item[0])!==item[1]) fail("changed");
        localStorage.setItem(item[0],item[2]);
        done.push(item);
      }
    } catch (error) {
      for (const [key,old,value] of done.reverse()) {
        if (localStorage.getItem(key)!==value) continue;
        if (old===null) localStorage.removeItem(key);
        else localStorage.setItem(key,old);
      }
      fail(error.message==="changed"?"changed":"storage");
    }
    ui.apply(after.active);
  }

  // Three-way, per slot. An empty device can never wipe an occupied slot.
  // A conflict can preserve both runs if a free third slot exists.
  function reconcile(base,local,remote,left,right,answers={}) {
    const free=[], conflicts=[], copies=[];
    for (let i=0;i<3;i++) if (!left.slots[i] && !right.slots[i]) free.push(i);
    const slots=local.slots.map((raw,i)=>{
      const l=left.slots[i], r=right.slots[i], old=base?.slots[i]??null;
      if (l===r || r===null || r===old && l!==null) return raw;
      if (l===null || l===old) return remote.slots[i];
      if (answers[i]==="local") return raw;
      if (answers[i]==="cloud") return remote.slots[i];
      if (answers[i]==="both" && copies.length<free.length) {
        copies.push([free[copies.length],raw]);
        return remote.slots[i];
      }
      conflicts.push(i);
      return raw;
    });
    for (const [target,raw] of copies) slots[target]=raw;
    let active=remote.active;
    if (base && (local.active!==base.active && remote.active===base.active ||
        local.slots[local.active-1] && left.slots[local.active-1]!==base.slots[local.active-1] &&
        answers[local.active-1]!=="cloud" && answers[local.active-1]!=="both")) active=local.active;
    if (!base && !remote.slots[active-1] && local.slots[local.active-1]) active=local.active;
    return {snapshot:{schema:1,active,slots},conflicts,free};
  }
  global.MainGodCloudStore={access,read,validate,same,fingerprint,localApply,reconcile};
})(typeof window==="undefined"?globalThis:window);
