(function(global) {
  "use strict";
  const store=global.MainGodCloudStore;
  const wire=global.MainGodCloudWire;
  let ui, view, retry, follow, chain=Promise.resolve(), autoQueued=false, ready=false;
  let link=null, conflict=null, recovery=false, mode="local", issue=null, reason="";
  const uploadSpacing=10000;
  let last=0, lastPush=0, failed=0, dirtyAt=0, pausedUntil=0;

  function status() {
    return {linked:Boolean(link), stamp:link?.stamp||0, mode, reason, conflict, issue, recovery,
      active:link?.base?.active, registered:Boolean(link?.revision)};
  }
  function show(state,error="") {
    mode=state;
    reason=error;
    view?.update(status());
  }
  function schedule(delay) {
    clearTimeout(retry);
    retry=setTimeout(()=>auto(),Math.max(delay,pausedUntil-Date.now()));
  }
  function mark() {
    if ((!link && ready) || conflict || (reason==="missing" && link && !link.creating)) return;
    dirtyAt=dirtyAt||Date.now();
    if (link) show("pending");
    // Save every move locally. During a run, batch ordinary cloud writes
    // into at most one per ten seconds. Leaving the tab flushes early.
    const now=Date.now();
    const settle=Math.min(1150,Math.max(0,2500-(now-dirtyAt)));
    schedule(Math.max(settle,uploadSpacing-(now-lastPush)));
  }
  async function reload() {
    const current=await store.access("link");
    if (current?.id!==link?.id) {
      issue=conflict=null;
      failed=pausedUntil=0;
    }
    if (current && (current.schema!==1 || current.master?.byteLength!==32)) throw new Error("storage");
    link=current;
  }
  async function persist(changes) {
    const next={...link,...changes};
    await store.access("link",next);
    link=next;
  }
  async function connect(master,creating) {
    if (link) throw new Error("linked");
    await persist({schema:1,id:wire.rev(),master,creating,stamp:0,base:null,revision:null,pending:null});
  }
  async function detach() {
    await store.access("link",null);
    link=conflict=issue=null;
    failed=dirtyAt=pausedUntil=lastPush=0;
    clearTimeout(retry);
    clearTimeout(follow);
    show("local");
  }
  function usable() {
    if (ui.practice()) throw new Error("practice");
    if (ui.warning()) throw new Error("unsaved");
  }
  async function push(api,snapshot,digest) {
    store.validate(snapshot);
    const revision=wire.rev();
    // Persist the proposed version before the request. If the acknowledgement
    // was lost, the next GET can recognize our own already committed move.
    await persist({pending:{revision,base:digest}});
    const stamp=await api.put(link.revision,revision,snapshot);
    lastPush=Date.now();
    await persist({revision,stamp,creating:false,base:digest,pending:null});
  }
  async function reconcile(api,remote,choice) {
    const {snapshot,stamp,revision}=remote;
    store.validate(snapshot,ui.validate);
    const local=store.read();
    const [left,right]=await Promise.all([store.fingerprint(local),store.fingerprint(snapshot)]);
    const verified=choice && conflict && conflict.revision===revision && store.same(conflict.local,local);
    const plan=store.reconcile(link.base,local,snapshot,left,right,verified?choice:{});
    if (plan.conflicts.length) {
      if (!store.same(store.read(),local)) throw new Error("changed");
      const notify=!conflict;
      conflict={revision,local,remote:snapshot,stamp,slots:plan.conflicts,free:plan.free};
      show("conflict",choice?"stale":"");
      if (notify) view.notice("兩部裝置都有新進度，請選擇保留的存檔。",true);
      return false;
    }
    if (verified) {
      // Both copies are recoverable in this browser, even if the player
      // explicitly replaces a progress slot or closes the page mid-sync.
      await store.access("recovery",{local,cloud:snapshot,time:Date.now()});
      recovery=true;
    }
    usable();
    if (!store.same(store.read(),local)) throw new Error("changed");
    const incoming=!store.same(local,plan.snapshot);
    store.localApply(local,plan.snapshot,ui);
    await persist({revision,stamp,creating:false,base:right,pending:null});
    conflict=null;
    if (incoming) view.notice("已接續存檔 0"+plan.snapshot.active);
    if (!store.same(plan.snapshot,snapshot)) {
      const digest=await store.fingerprint(plan.snapshot);
      if (!store.same(store.read(),plan.snapshot)) throw new Error("changed");
      await push(api,plan.snapshot,digest);
    }
    return true;
  }
  async function exchange(api,choice) {
    usable();
    const local=store.read();
    const digest=await store.fingerprint(local);
    const changed=!link.base || !store.same(link.base,digest);
    // Local storage can disappear independently of IndexedDB. Never
    // interpret an empty slot as an instruction to erase a remote run.
    const restore=link.base?.slots.some((old,i)=>old && digest.slots[i]===null);
    if (!link.pending && !restore && (link.creating || link.revision && changed && !conflict)) {
      await push(api,local,digest);
      return true;
    }
    let remote;
    try { remote=await api.get(conflict || restore?null:link.revision); }
    catch(error) {
      if (error.message!=="missing" || !link.creating) throw error;
      await push(api,local,digest);
      return true;
    }
    if (!remote || remote.revision===link.pending?.revision) {
      if (remote) {
        store.validate(remote.snapshot);
        const acknowledged=await store.fingerprint(remote.snapshot);
        if (!store.same(link.pending.base,acknowledged)) throw new Error("invalid");
        await persist({revision:remote.revision,base:acknowledged,stamp:remote.stamp,creating:false,pending:null});
        if (acknowledged.slots.some((old,i)=>old && digest.slots[i]===null)) return reconcile(api,remote,choice);
      } else if (link.pending) await persist({pending:null});
      if (!store.same(store.read(),local)) throw new Error("changed");
      if (!store.same(link.base,digest)) await push(api,local,digest);
      return true;
    }
    return reconcile(api,remote,choice);
  }
  async function execute(action,data) {
    if (!wire.available()) throw new Error("browser");
    await reload();
    if (action==="init") {
      recovery=Boolean(await store.access("recovery"));
      ready=true;
    }
    if (action==="clearBackup") {
      await store.access("recovery",null);
      recovery=false;
      return show(mode,reason);
    }
    if (action==="unlink") return detach();
    if (action==="start" || action==="join") {
      usable();
      if (link) throw new Error("linked");
      store.validate(store.read());
      show("syncing");
      await connect(action==="start"?wire.generate():await wire.redeem(data),action==="start");
    }
    if (!link) return show("local");
    const api=await wire.vault(link.master);
    if (action==="cancel") {
      if (issue) await api.cancel(issue.code);
      issue=null;
      return show(mode,reason);
    }
    if (action==="erase") {
      // Only the revision the user reviewed can be removed.
      if (!link.revision || link.revision!==data) throw new Error("stale");
      await api.remove(data);
      return detach();
    }
    if ((action==="auto" || action==="init") && (conflict || ui.practice())) {
      return show(conflict?"conflict":"paused");
    }
    if (action==="solve" && !conflict) throw new Error("stale");
    show("syncing");
    if (Date.now()<pausedUntil) throw new Error("slow");
    let completed=false;
    for (let turn=0;turn<3;turn++) {
      try {
        if (!await exchange(api,action==="solve"?data:null)) return;
        completed=true;
        break;
      } catch(error) {
        if (error.message!=="race" && error.message!=="changed") throw error;
      }
    }
    if (!completed) throw new Error("changed");
    last=Date.now();
    failed=0;
    pausedUntil=0;
    dirtyAt=0;
    if (action==="issue" || action==="start") issue=await api.issue();
    const fresh=await store.fingerprint(store.read());
    if (!store.same(fresh,link.base)) mark();
    else show("synced");
  }
  function report(error) {
    const code=error?.message||"offline";
    if (code==="slow") pausedUntil=Date.now()+61000;
    if (code==="changed" || code==="busy") {
      show("pending",code);
      schedule(1700);
    } else if (code==="practice") show("paused");
    else if (code==="race" || code==="stale") show("error","stale");
    else if (["invalid","version","large","unsaved","missing","storage","browser","expired","linked","code"].includes(code)) {
      show("error",code);
    } else {
      show("offline",code==="slow"?"slow":code==="service"?"service":"offline");
      if (link && failed<4 && navigator.onLine!==false) schedule(5000*2**failed++);
    }
  }
  function queue(action,data) {
    const run=()=>execute(action,data);
    chain=chain.then(()=>global.navigator?.locks?.request?
      navigator.locks.request("infinity-cloud-v1",run):run()).catch(report);
    return chain;
  }
  function auto() {
    if (autoQueued || !link || conflict || ui.practice() || reason==="missing") return;
    // An open editor or a long cut-in can block application indefinitely.
    // Retry the local readiness check without repeatedly fetching the same save.
    if (reason==="busy" && !ui.safe()) { schedule(2500); return; }
    if (navigator.onLine===false) return show("offline","offline");
    clearTimeout(retry);
    autoQueued=true;
    queue("auto").finally(()=>{autoQueued=false;});
  }
  function foreground() {
    if (document.hidden || !link || ui.practice()) return;
    if (Date.now()-last>1200 || mode==="offline" || mode==="paused") auto();
    // One follow-up covers a final batched move on another screen. Never
    // poll indefinitely when a game has been left open or is in the background.
    clearTimeout(follow);
    follow=setTimeout(()=>{
      if (!document.hidden && !dirtyAt && mode==="synced" && Date.now()-last>9000) auto();
    },uploadSpacing+1800);
  }
  function consumeLink() {
    if (global.location.hash!=="#cloud" && !global.location.hash.startsWith("#join=")) return false;
    const pending=global.location.hash.slice(6);
    try { global.history.replaceState(null,"",global.location.href.split("#")[0]); } catch {}
    view.open(pending);
    return true;
  }
  async function backup(side) {
    if (side!=="local" && side!=="cloud") return;
    const entry=await store.access("recovery");
    if (!entry) throw new Error("storage");
    store.validate(entry[side]);
    const entries=[];
    entry[side].slots.forEach((raw,i)=>{if (raw) entries.push({slot:i+1,state:JSON.parse(raw)});});
    global.MainGodSave.download(global.MainGodSave.pack(entries),"main-god-"+side);
  }
  function bind(adapter) {
    if (ui || !global.MainGodCloudView || !global.addEventListener || !document.body) return;
    ui=adapter;
    view=global.MainGodCloudView;
    view.bind({status,queue,backup,revision:()=>link?.revision});
    if (!wire.available()) { show("error","browser"); consumeLink(); return; }
    queue("init").then(()=>{
      consumeLink();
      if (link && !document.hidden && mode==="synced") foreground();
    });
    global.addEventListener("hashchange",consumeLink);
    global.addEventListener("online",()=>{failed=last=0;foreground();});
    global.addEventListener("focus",foreground);
    global.addEventListener("pageshow",e=>{if(e.persisted) foreground();});
    global.addEventListener("pagehide",()=>{if(dirtyAt) auto();});
    document.addEventListener("visibilitychange",()=>{
      if (!document.hidden) foreground();
      else if (dirtyAt) auto();
    });
    // Same-origin tabs share storage. Existing game guards stop stale writes.
    global.addEventListener("storage",e=>{
      if (e.key?.startsWith("main-god-card-mvp") || e.key==="main-god-active-slot") {
        if (!link) return;
        ui.refresh();
        schedule(900);
      }
    });
  }
  global.MainGodCloud={bind,changed:mark,resume:foreground};
})(typeof window==="undefined"?globalThis:window);
