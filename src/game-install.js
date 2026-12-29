(function (global) {
  "use strict";

  // Keep story IDs, trial mode, slot numbers and save data out of a shared URL.
  const url = "https://kenzolck-source.github.io/Infinity/";
  const name = "無限恐怖";
  const ios = /iP(ad|hone|od)/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(navigator.userAgent);
  const isApp = () => navigator.standalone || global.matchMedia?.("(display-mode:standalone)").matches;
  const icon = '<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="square" stroke-width="2"><path d="M6 8H3v13h18V8h-3M12 15V2m-5 5 5-5 5 5"/></svg>';
  const label = () => isApp() ? "分享試玩" : "加入主畫面";
  let sheet;
  const onWeb = () => ["http:", "https:"].includes(location.protocol);
  function button() {
    return '<button type="button" class="nav-tool mg-share-game" data-mg-install aria-label="' + (isApp() ? "分享試玩" : "加入主畫面及分享連結") +
      '" title="' + label() + '">' + icon + '<span>' + label() + '</span></button>';
  }
  function entry() {
    return '<section class="mg-install-entry"><h3>隨身遊玩</h3><button data-mg-install type="button">' +
      icon + label() + '</button><p>分享遊戲連結不會傳送你的存檔。</p></section>';
  }
  function installHelp() {
    if (isApp()) return "遊戲已經由主畫面開啟。";
    if (!onWeb()) return "用手機開啟下方網址。iPhone 在 Safari 點「分享」，Android 在 Chrome 選單加入主畫面。";
    if (ios) return "在 Safari 點「分享」，選「加入主畫面」。如有「打開為網頁 App」選項，請開啟後點「加入」。";
    if (android) return "用 Chrome 開啟，點右上角 ⋮，選「安裝應用程式」或「加到主畫面」，再確認安裝。";
    return "用手機開啟試玩網址。iPhone 用 Safari「分享」加入主畫面，Android 用 Chrome 選單安裝。";
  }
  function open() {
    if (sheet?.open) return;
    const view = document.createElement("dialog");
    sheet = view;
    view.className = "mg-install-sheet";
    view.setAttribute("aria-labelledby", "mg-share-title");
    view.innerHTML = `
      <div class="mg-install-head">
        <img src="./src/assets/app/icon-192.png" alt="" width="56" height="56">
        <div><small>INFINITE HORROR</small><h2 id="mg-share-title">${label()}</h2></div>
        <button type="button" data-cancel aria-label="關閉">×</button>
      </div>
      <div class="mg-install-body">
        <div><strong>無限恐怖 <i>／</i> 主神空間</strong>
          <p data-help>${installHelp()}</p>
          <button type="button" data-native hidden>安裝遊戲</button>
          <p class="mg-save-tip">新裝置想接續進度，在原裝置啟用「雲端存檔」，再於主畫面 App 輸入一次性配對碼。</p>
        </div>
        <figure><img src="./src/assets/app/play-qr.png" alt="手機掃描開啟遊戲" width="164" height="164"><figcaption>掃碼試玩</figcaption></figure>
      </div>
      <div class="mg-install-link"><input aria-label="試玩網址" readonly value="${url}">
        <button type="button" data-copy>複製連結</button>
        ${navigator.share ? '<button type="button" data-share>分享</button>' : ""}
      </div>
      <div class="mg-install-bottom">
        <a data-invite-image href="./src/assets/app/invite.jpg" download="無限恐怖-試玩邀請.jpg" target="_blank" rel="noopener">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v13M7 10l5 5 5-5M3 15v6h18v-6"/></svg>下載邀請圖
        </a>
        <div class="mg-install-feedback" role="status"></div>
      </div>`;
    document.body.append(view);
    const q = sel => view.querySelector(sel);
    const status = text => { q("[role=status]").textContent = text };
    q("[data-native]").hidden = !global.__mgInstallPrompt || isApp();
    q("[data-native]").onclick = async () => {
      const intent = global.__mgInstallPrompt;
      if (!intent) return;
      global.__mgInstallPrompt = null;
      q("[data-native]").hidden = true;
      try {
        const result = await intent.prompt();
        const choice = result || await intent.userChoice;
        if (choice?.outcome === "accepted") status("已接受安裝，請查看系統提示。");
      } catch { status("請改用瀏覽器選單加入主畫面。") }
    };
    q("[data-cancel]").onclick = () => view.close();
    q("input").onclick = event => event.target.select();
    q("[data-copy]").onclick = async () => {
      try { await navigator.clipboard.writeText(url); status("已複製試玩網址。") }
      catch {
        const box = q("input");
        box.focus(); box.select(); box.setSelectionRange(0, url.length);
        status("網址已選取，請按「複製」。");
      }
    };
    q("[data-share]")?.addEventListener("click",async()=>{
      try { await navigator.share({title:name,url}) }
      catch (err) { if (err.name !== "AbortError") status("可用「複製連結」分享。") }
    });
    view.onclose = () => { if (sheet === view) sheet = null; view.remove() };
    view.addEventListener("click",event=>{if (event.target === view) {
      const b = view.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) view.close();
    }});
    view.showModal();
  }
  global.addEventListener("beforeinstallprompt",e=>{
    e.preventDefault();
    global.__mgInstallPrompt = e;
    const native = sheet?.querySelector("[data-native]");
    if (native && !isApp()) native.hidden = false;
  });
  global.addEventListener("appinstalled",()=>{
    global.__mgInstallPrompt = null;
    if (sheet?.open) {
      sheet.querySelector("[data-native]").hidden = true;
      sheet.querySelector("[data-help]").textContent = "安裝完成，可從主畫面開啟。";
      sheet.querySelector("[role=status]").textContent = "";
    }
  });
  document.addEventListener("click", e => { if (e.target.closest?.("[data-mg-install]")) open() });
  global.MainGodInstall = {button,entry,open};
})(globalThis);
