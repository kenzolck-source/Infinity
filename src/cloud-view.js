(function(global) {
  "use strict";
  const labels={local:"雲端存檔",pending:"待同步",syncing:"同步中",synced:"已同步",offline:"未連線",conflict:"進度衝突",error:"檢查存檔",paused:"已暫停"};
  const details={
    browser:"請在新版 Safari、Chrome 或 Edge 開啟遊戲，並允許本機儲存。",
    code:"請輸入配對畫面上的 20 個英文字母及數字。",
    expired:"配對碼已失效或曾使用。請在原裝置產生新碼。",
    linked:"這部裝置已連接雲端。如要換另一份進度，請先解除連接。",
    slow:"同步次數較密，請稍候一分鐘再試。本機仍會存檔。",
    offline:"暫時無法連線。進度會留在本機，連線後再試。",
    service:"雲端暫時未能回應。已保存的本機進度會在稍後重試。",
    missing:"雲端已找不到這份存檔。本機進度已保留，解除連接後可重新啟用。",
    version:"存檔格式較新，請先更新遊戲。原進度未變。",
    invalid:"無法驗證其中一個欄位，已暫停同步。請保留備份並檢查遊戲版本。",
    unsaved:"本頁有未成功儲存的進度。先到設定下載本頁備份，再重新載入。",
    storage:"請確認有足夠空間並允許儲存資料，再試一次。",
    busy:"待目前的畫面操作完成，便會繼續同步。",
    changed:"進度有新變動，正在重新核對。",
    stale:"進度剛有變動，請重新核對再決定。",
    large:"存檔超過本次可同步的容量，本機存檔仍然保留。",
    practice:"模擬期間暫停同步，離開後繼續。"
  };
  const cloud='<svg aria-hidden="true" viewBox="0 0 32 26" width="26" height="22" fill="none"><path d="M9 21H7A6 6 0 0 1 6 9a10 10 0 0 1 19-1 6.7 6.7 0 0 1 0 13h-2" stroke="currentColor" stroke-linecap="square" stroke-width="2.7"/><path d="M17.5 6 9 17h5l-1.5 9L23 13h-6Z" fill="currentColor"/></svg>';
  const devices='<svg class="link-devices" viewBox="0 0 140 75" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M9 10h66v43H9zm33 43v9m-14 1h30m41 4h29V13H99zm9-48h11m-8 42h5"/><path d="M21 19v24h44V19Zm82 5v31h21V24Z" fill="currentColor" opacity=".2" stroke="none"/><path d="M34 29h57l-6-7m32 20H60l6 7" stroke="#08101c" stroke-width="11"/><path d="M33 29h58l-6-7m31 20H60l6 7" stroke="var(--cloud-accent)" stroke-width="5"/></svg>';
  const text=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  let api, dialog, timer, toast, countdown, page, draft="", busy=false, message="", reviewed;
  let phase="local";
  const badge = (inside=false) => `<span data-cloud-status>${phase==="local" && inside?"只存本機":labels[phase]}</span>`;
  function button(compact=false) {
    return `<button type="button" class="nav-tool cloud-button${compact?" icon-only":""}" data-cloud-open data-cloud-state="${phase}" aria-label="雲端存檔" title="雲端存檔">${cloud}${badge()}</button>`;
  }
  function entry() {
    return `<button type="button" class="cloud-entry" data-cloud-open data-cloud-state="${phase}">${cloud}<strong>雲端存檔</strong>${badge()}<i aria-hidden="true">↗</i></button>`;
  }
  function action(id,label,classes="") {
    return `<button type="button" data-cloud-op="${id}" class="${classes}">${label}</button>`;
  }
  function date(stamp) {
    return stamp?new Date(stamp).toLocaleString("zh-HK",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}):"等待首次同步";
  }
  function describe(raw) {
    if (!raw) return "空白欄位";
    try {
      const s=global.MainGodSave.read(raw);
      const name=s.playerProfile?.name || s.onboarding?.draft?.name || s.teamName || "輪迴者";
      const scenario=global.MainGodCore.scenariosById[s.run?.scenarioId]?.name || (s.campaign.tutorialComplete?"主神空間":"序章");
      const place=s.screen==="combat"?"第 "+s.turn+" 回合":s.run?.currentLayer!=null?"第 "+(s.run.currentLayer+1)+" 層":"";
      return `<strong>${text(name)}</strong>${text(scenario)} ${text(place)} · ${Number(s.rewardPoints).toLocaleString("en-US")} 點`;
    } catch { return "無法讀取"; }
  }
  function slots() {
    let snapshot;
    try { snapshot=global.MainGodCloudStore.read(); } catch { return ""; }
    return `<div class="cloud-slots">${snapshot.slots.map((raw,i)=>
      `<div class="${snapshot.active===i+1?"current":""}"><b>0${i+1}</b><span>${describe(raw)}</span></div>`).join("")}</div>`;
  }
  function paired(s) {
    return `<div class="cloud-heading"><div><h3>隨時接續遊戲</h3><p>上次同步　${date(s.stamp)}</p></div>${devices}</div>
      ${slots()}
      <div class="cloud-actions">${s.reason==="missing"?"":action("issue","配對新裝置","primary")+action("sync","立即同步")}</div>
      <p class="cloud-tip">換裝置前請等候「已同步」，或按「立即同步」。</p>
      ${action("manage","管理連接","quiet")}`;
  }
  function disconnected(s) {
    return `<div class="cloud-heading"><div><h3>換部機，接住玩</h3><p>從目前的回合和手牌繼續。</p></div>${devices}</div>
      ${slots()}
      <p>啟用後，三個正式欄位會加密上傳到 Cloudflare，之後自動同步。離線仍可在本機存檔。</p>
      <div class="cloud-actions">${s.reason==="browser"?"":action("start","啟用雲端存檔","primary")+action("enter","輸入配對碼")}</div>
      <p class="cloud-tip">只在自己的裝置啟用。清除所有已配對裝置的資料後，將無法取回雲端進度。</p>`;
  }
  function pairing() {
    return `<h3>連接已有進度</h3>
      <p>在原裝置開啟「雲端存檔」，按「配對新裝置」。</p>
      <label class="cloud-field">一次性配對碼
        <input autofocus data-cloud-code maxlength="36" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off" value="${text(draft)}" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX">
      </label>
      <p class="cloud-alert">配對會雙向同步三個欄位，包括這部裝置已有的進度。只可使用你自己產生的配對碼。</p>
      <div class="cloud-actions">${action("join","確認連接","primary")}${action("back","返回")}</div>`;
  }
  function showCode(issue) {
    const code=issue.code.match(/.{4}/g).join("-");
    // Encode entirely on this device. Never put a private URL in an image request.
    const qr=global.MainGodQR.qrcode(0,"M");
    qr.addData(issue.url);
    qr.make();
    return `<div class="cloud-pair"><div class="cloud-qr" role="img" aria-label="只供自己裝置使用的配對碼">${qr.createSvgTag({cellSize:5,margin:20,scalable:true})}</div>
      <div><h3>用另一部機掃描</h3><p>掃碼後按「確認連接」。已加入主畫面，可在遊戲內輸入下方配對碼。</p>
      <strong class="cloud-time">限用一次　<span data-countdown></span></strong></div></div>
      <output class="cloud-code">${code}</output>
      <p class="cloud-alert">私人配對碼，請勿轉發。邀請朋友試玩請用標題頁的分享圖示。</p>
      <div class="cloud-actions">${action("done","完成","primary")}${action("cancel","停用配對碼","quiet")}</div>`;
  }
  function review(c) {
    return `<h3>兩邊都玩過，保留哪一份？</h3><p>確認前，兩份進度都會備份在本機。下次處理衝突時會更新備份。</p>
      ${c.slots.map(i=>`<fieldset class="cloud-review"><legend>存檔 0${i+1}</legend>
        ${[["local","保留本機",c.local],["cloud","保留雲端",c.remote]].map(([value,label,copy])=>
          `<label><input type="radio" name="slot-${i}" value="${value}"><span><b>${label}${value==="cloud"?" · "+date(c.stamp):""}</b>${describe(copy.slots[i])}</span></label>`).join("")}
        ${c.free.length?`<label><input type="radio" name="slot-${i}" value="both"><span><b>兩份都保留</b>本機進度另存空欄，原欄接續雲端。</span></label>`:""}
      </fieldset>`).join("")}
      <div class="cloud-actions">${action("solve","確認並同步","primary")}${action("done","稍後決定")}</div>
      ${action("manage","管理連接","quiet")}`;
  }
  function manage(s) {
    if (page==="erase" || page==="unlink") {
      const erase=page==="erase";
      return `<h3>${erase?"刪除雲端存檔？":"解除本機連接？"}</h3>
        <p>${erase?"三個欄位都會從雲端刪除，所有配對裝置會停止同步。各裝置的本機存檔仍會保留。":"這部裝置會保留本機進度。請確認還有另一部已連接的裝置，否則無法再取回同一份雲端存檔。"}</p>
        <div class="cloud-actions">${action("back","取消")}${action(erase?"eraseNow":"unlinkNow",erase?"確定刪除雲端":"確定解除連接","danger")}</div>`;
    }
    return `<h3>管理連接</h3><p>解除連接只影響這部裝置。若配對過的裝置已遺失，可刪除雲端存檔，再由本機重新啟用。</p>
      <div class="cloud-actions">${action("unlink","解除本機連接")}${s.registered && s.reason!=="missing" && !s.conflict?action("erase","刪除雲端存檔","danger"):""}</div>
      ${action("back","返回","quiet")}`;
  }
  function previous() {
    return `<details class="cloud-backups"><summary>上次解決衝突的本機備份</summary>
      <p>下載後可在「切換存檔」還原至其他欄位。</p>
      ${action("saveLocal","本機版 JSON")}${action("saveCloud","雲端版 JSON")}${action("clear","移除備份","quiet")}</details>`;
  }
  function tick() {
    const el=dialog?.querySelector("[data-countdown]");
    if (!el) return;
    const time=Math.ceil(((api.status().issue?.expires||0)-Date.now())/1000);
    if (time<=0) { page="main"; message="配對碼已到期，請重新產生。"; paint(); return; }
    el.textContent=Math.floor(time/60)+":"+String(time%60).padStart(2,"0");
  }
  function paint() {
    if (!dialog?.open) return;
    clearInterval(countdown);
    const s=api.status();
    const admin=s.linked && ["manage","unlink","erase"].includes(page);
    if (page==="erase") reviewed=api.revision();
    const content=admin?manage(s):s.conflict?review(s.conflict):
      s.linked?page==="code" && s.issue && s.issue.expires>Date.now()?showCode(s.issue):paired(s):
      page==="join"?pairing():disconnected(s);
    dialog.dataset.cloudState=s.mode;
    dialog.innerHTML=`<header>${cloud}<h2 id="cloud-title">雲端存檔</h2>${badge(true)}${action("done",'<span aria-label="關閉">×</span>',"close")}</header>
      <div class="cloud-body">${content}
        <p role="status" data-cloud-message>${text(message||details[s.reason]||"")}</p>
        ${s.recovery && !s.conflict && (page==="main" || page==="manage")?previous():""}
      </div>`;
    if (dialog.querySelector("[data-countdown]")) { tick(); countdown=setInterval(tick,1000); }
    dialog.querySelector(".close").setAttribute("aria-label","關閉");
    const focus=dialog.querySelector("[data-cloud-code],.cloud-actions button")||dialog.querySelector(".close");
    focus?.focus({preventScroll:true});
  }
  function notice(msg,persistent=false) {
    if (dialog?.open) return;
    clearTimeout(timer);
    toast?.remove();
    toast=document.createElement("button");
    toast.type="button";
    toast.className="cloud-toast";
    toast.setAttribute("data-cloud-open","");
    toast.setAttribute("role","status");
    toast.textContent=msg;
    document.body.append(toast);
    timer=setTimeout(()=>toast?.remove(),persistent?8500:3200);
  }
  function update(s) {
    phase=s.mode;
    for (const el of document.querySelectorAll("[data-cloud-open],dialog.cloud-panel")) {
      el.dataset.cloudState=phase;
      const label=el.querySelector("[data-cloud-status]");
      if (label) label.textContent=phase==="local" && el===dialog?"只存本機":labels[phase];
      if (el.matches(".cloud-button")) el.title="雲端存檔 · "+labels[phase];
    }
    if (dialog?.open && !busy) {
      const now=dialog.querySelector("[data-cloud-message]");
      if (now) now.textContent=message||details[s.reason]||"";
      if (s.conflict && !dialog.querySelector(".cloud-review") && page==="main") paint();
      if (s.mode==="synced" && page==="main" && !dialog.querySelector("details[open]")) paint();
    }
  }
  async function select(id) {
    if (busy) return;
    const s=api.status();
    message="";
    if (id==="done") { dialog.close(); return; }
    if (id==="enter") page="join";
    else if (id==="back") { page="main"; draft=""; }
    else if (["erase","unlink","manage"].includes(id)) page=id;
    else {
      let data;
      if (id==="join") {
        draft=dialog.querySelector("[data-cloud-code]").value;
        data=draft;
      }
      if (id==="solve") {
        data={};
        let count=0;
        for (const i of s.conflict.slots) {
          data[i]=dialog.querySelector('input[name="slot-'+i+'"]:checked')?.value;
          if (!data[i] || data[i]==="both" && ++count>s.conflict.free.length) {
            dialog.querySelector("[data-cloud-message]").textContent=data[i]?"空白欄位不足，請為部分欄位只選一份進度。":"請為每個欄位選擇要保留的進度。";
            return;
          }
        }
      }
      busy=true;
      dialog.setAttribute("aria-busy","true");
      for (const b of dialog.querySelectorAll("button,input")) b.disabled=true;
      try {
        if (id==="saveLocal" || id==="saveCloud") await api.backup(id==="saveLocal"?"local":"cloud");
        else if (id==="clear") {
          if (global.confirm("移除上次衝突的兩份本機備份？目前存檔會保留。")) await api.queue("clearBackup");
        } else if (id==="eraseNow") await api.queue("erase",reviewed);
        else if (id==="unlinkNow") await api.queue("unlink");
        else {
          await api.queue(id,data);
        }
        const next=api.status();
        page=!next.linked && id==="join"?"join":
          next.mode==="synced" && next.issue && (id==="issue" || id==="start")?"code":"main";
        if (next.linked) draft="";
        if (id==="join" && next.mode==="synced") message="已連接，關閉視窗即可繼續遊戲。";
        if (id==="cancel") message=next.issue?"暫時未能停用，配對碼會在產生後五分鐘失效。":"已停用這組配對碼。";
      } catch { message="暫時未能處理，請重試。"; }
      finally {
        dialog.removeAttribute("aria-busy");
        busy=false;
      }
    }
    paint();
  }
  function open(code) {
    if (!api || busy) return;
    toast?.remove();
    const s=api.status();
    message=code && s.linked?details.linked:"";
    draft=!s.linked && code?code.slice(0,36):"";
    page=draft?"join":"main";
    if (!dialog) {
      dialog=document.createElement("dialog");
      dialog.className="cloud-panel";
      dialog.setAttribute("aria-labelledby","cloud-title");
      document.body.append(dialog);
      dialog.addEventListener("close",()=>{
        clearInterval(countdown);
        draft="";
        dialog.replaceChildren();
      });
      dialog.addEventListener("click",e=>{
        const b=e.target.closest("[data-cloud-op]");
        if (b) select(b.dataset.cloudOp);
      });
      dialog.addEventListener("keydown",e=>{
        if (e.key==="Enter" && !e.isComposing && e.target.matches("[data-cloud-code]")) {e.preventDefault();select("join");}
      });
    }
    if (!dialog.open) dialog.showModal();
    paint();
  }
  function bind(adapter) {
    api=adapter;
    document.addEventListener("click",e=>{if(e.target.closest?.("[data-cloud-open]")) open();});
  }
  global.MainGodCloudView={bind,button,entry,open,update,notice};
})(typeof window==="undefined"?globalThis:window);
