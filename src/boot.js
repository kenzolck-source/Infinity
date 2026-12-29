// The release build wraps the normal scripts and styles in inert templates.
// No game code executes until the complete launch set has been verified.
(function () {
  "use strict";
  const page = document.querySelector('meta[name="mg-release"]')?.content;
  const scripts = document.getElementById("mg-game");
  const styles = document.getElementById("mg-css");
  if (!page || !scripts || !styles) return;
  // Installation can become available before the main game scripts load.
  window.addEventListener("beforeinstallprompt",event=>{
    event.preventDefault();
    window.__mgInstallPrompt = event;
  },{once:true});
  const node = document.createElement("section");
  node.className = "mg-boarding";
  node.setAttribute("aria-label","啟動無限恐怖");
  node.innerHTML = `
    <div class="mg-track" aria-hidden="true"></div>
    <div class="mg-strip" aria-hidden="true"><i></i><i></i></div>
    <header class="mg-banner">
      <div><svg viewBox="0 0 84 50" aria-hidden="true">
        <path fill="currentColor" d="M36 11Q22 0 11 11C-9 29 8 53 29 39L56 17C67 8 78 24 66 31Q60 34 51 27l-7 6q18 19 32 2C91 14 68-2 52 10L24 32C12 41 6 20 19 16q6-1 11 3Z"/>
        <path fill="#ff1d40" d="m56 0-17 19 4 1-19 30 25-26-6-1z"/></svg>主神空間</div>
      <span>中洲隊　／　輪迴列車</span>
    </header>
    <div class="mg-emblem">
      <span>劇本遠征</span>
      <h1 aria-label="無限恐怖">無限<b>恐怖</b></h1>
      <i>INFINITE HORROR</i>
    </div>
    <div class="mg-readout">
      <div class="mg-status">
        <div><h2 role="status">正在連接主神空間</h2><span class="mg-transfer"></span></div>
        <strong class="mg-percent"></strong>
      </div>
      <div role="progressbar" aria-label="本次下載進度" aria-valuemin="0" aria-valuemax="100" class="mg-progress"><i></i></div>
      <div class="mg-actions" hidden>
        <p role="alert"></p>
        <button type="button" data-retry>重新連線</button>
        <button type="button" data-installed>進入已下載版本</button>
      </div>
      <footer class="mg-breakdown" hidden>
        <dl>
          <div><dt>首頁</dt><dd data-boot></dd></div>
          <div><dt>按需素材</dt><dd data-demand></dd></div>
          <div><dt>完整遊戲</dt><dd data-total></dd></div>
        </dl>
        <p>按需素材含片頭 <b data-opening></b>，遊玩時下載。按原檔計算。</p>
      </footer>
    </div>`;
  document.documentElement.classList.add("mg-start");
  document.body.append(node);
  const find = selector => node.querySelector(selector);
  find(".mg-strip i:last-child").append(find(".mg-banner svg").cloneNode(true));
  const message = find("h2"), meter = find(".mg-progress"), percent = find(".mg-percent");
  const bytes = find(".mg-transfer"), actions = find(".mg-actions"), back = find("[data-installed]");
  const art = new Map();
  let need = null, update = false, mounting = false;

  // Decimal units match the file sizes on the published package.
  function size(n) {
    if (n < 1000) return n+" B";
    if (n < 1e6) return (n/1e3).toFixed(1)+" KB";
    if (n < 1e9) return (n/1e6).toFixed(2)+" MB";
    return (n/1e9).toFixed(2)+" GB";
  }
  function progress(received) {
    const value = need ? Math.min(100,Math.floor(received/need*100)) : 100;
    meter.setAttribute("aria-valuenow",String(value));
    meter.style.setProperty("--mg-pct",value+"%");
    percent.textContent = need ? value+"%" : "";
    bytes.textContent = need ? "已收 "+size(received)+" ／ 本次 "+size(need) : "已在本機　／　本次下載 0 B";
  }
  function report(data) {
    if (data.type === "art") {
      const url = URL.createObjectURL(data.blob);
      if (art.has(data.slot)) URL.revokeObjectURL(art.get(data.slot));
      art.set(data.slot,url);
      node.style.setProperty("--mg-"+data.slot,"url("+url+")");
      if (data.slot === "panels") node.classList.add("mg-illustrated");
    }
    if (data.type === "plan") {
      need = data.need;
      update = data.version !== page;
      find("[data-boot]").textContent = size(data.boot);
      find("[data-opening]").textContent = size(data.opening);
      find("[data-demand]").textContent = size(data.demand);
      find("[data-total]").textContent = size(data.boot+data.demand);
      find(".mg-breakdown").hidden = false;
      message.textContent = data.offline ? "正在讀取離線版本" :
        need ? (update ? "正在下載更新" : "正在下載首頁") : "正在讀取已下載版本";
      progress(0);
    }
    if (data.type === "progress") progress(data.received);
    if (data.type === "verified") {
      progress(data.received);
      message.textContent = update ? "正在切換版本" : "正在開啟主神空間";
    }
  }

  function attach(el) {
    return new Promise((resolve,reject)=>{
      el.onload = resolve;
      el.onerror = ()=>reject(Error("entry"));
      document.head.append(el);
    });
  }
  async function enter() {
    mounting = true;
    const css = [...styles.content.querySelectorAll("link[rel=stylesheet]")];
    await Promise.all(css.map(el=>attach(el.cloneNode(true))));
    // Script elements from template content are inert. Re-create each and
    // preserve the order in index.html, including any future modules.
    for (const el of scripts.content.querySelectorAll("script[src]")) {
      const script = document.createElement("script");
      for (const attr of el.attributes) script.setAttribute(attr.name,attr.value);
      await attach(script);
    }
    styles.remove();
    scripts.remove();
    node.remove();
    art.forEach(url=>URL.revokeObjectURL(url));
    document.documentElement.classList.remove("mg-start");
  }

  async function worker() {
    const sw = navigator.serviceWorker;
    const url = new URL("./sw.js",location.href);
    // A previously installed worker can launch immediately, even on a train
    // without network. Let the browser update its code in the background.
    if (sw.controller?.scriptURL === url.href) {
      sw.getRegistration().then(reg=>reg?.update()).catch(()=>{});
      return sw.controller;
    }
    await sw.register(url,{scope:"./",updateViaCache:"none"});
    if (sw.controller?.scriptURL !== url.href) {
      await new Promise((resolve,reject)=>{
        function changed() {
          if (sw.controller?.scriptURL !== url.href) return;
          clearTimeout(timer);
          sw.removeEventListener("controllerchange",changed);
          resolve();
        }
        const timer = setTimeout(()=>{
          sw.removeEventListener("controllerchange",changed);
          reject(Error("worker"));
        },10000);
        sw.addEventListener("controllerchange",changed);
        changed();
      });
    }
    return sw.controller;
  }

  function prepare(controller,installed) {
    return new Promise((resolve,reject)=>{
      const channel = new MessageChannel();
      let timer;
      function resetTimeout() {
        clearTimeout(timer);
        timer = setTimeout(()=>{
          channel.port1.close();
          reject(Error("timeout"));
        },60000);
      }
      resetTimeout();
      channel.port1.onmessage = ({data})=>{
        resetTimeout();
        if (data.type === "ready" || data.type === "failed") {
          clearTimeout(timer);
          channel.port1.close();
          if (data.type === "failed") reject(Object.assign(Error(data.reason),{previous:data.previous}));
          else resolve(data);
        } else report(data);
      };
      controller.postMessage({type:"mg-launch",page,installed},[channel.port2]);
    });
  }

  async function start(installed=false) {
    actions.hidden = true;
    message.textContent = installed ? "正在讀取離線版本" : "正在核對版本";
    bytes.textContent = "";
    percent.textContent = "";
    meter.removeAttribute("aria-valuenow");
    meter.style.removeProperty("--mg-pct");
    try {
      // file:// previews and non-secure LAN test servers cannot install a SW.
      if (!/^https?:$/.test(location.protocol) || !window.isSecureContext ||
        !("serviceWorker" in navigator) || !("caches" in window)) return await enter();
      // Private or restricted browsers can expose these APIs but reject use.
      // Bootstrap from the ordinary page if there is no local install.
      let result;
      try { await caches.keys(); }
      catch { return await enter(); }
      try {
        const controller = await worker();
        result = await prepare(controller,installed);
      } catch (error) {
        if ((!error.previous && error.message === "restricted") ||
          ["SecurityError","NotSupportedError","NotAllowedError","InvalidStateError"].includes(error.name) ||
          (error.name === "TypeError" && !navigator.serviceWorker?.controller)) {
          return await enter();
        }
        throw error;
      }
      if (result.version !== page) {
        // Reload the verified HTML instead of injecting newer files into an
        // older page. Reload keeps this URL, its hash and the existing origin.
        location.reload();
        return;
      }
      await enter();
    } catch (error) {
      const reason = error.message;
      meter.removeAttribute("aria-valuenow");
      meter.style.removeProperty("--mg-pct");
      percent.textContent = "";
      message.textContent = reason === "integrity" ? "檔案驗證失敗" : "未能完成載入";
      actions.querySelector("p").textContent = ({
        storage:"裝置空間不足。請騰出空間後重試。",
        restricted:"瀏覽器暫時無法存取離線檔案，請檢查儲存設定。",
        catalog:"新版本仍在發佈，稍後再試。",
        integrity:"檔案與版本不符，請重新下載。",
        incomplete:"離線檔案未齊，請連上網絡再試。",
        entry:"無法開啟遊戲，請重新載入。",
        worker:"未能啟用離線功能，請重新載入。"
      })[reason] || "未能完成下載。請檢查網絡，已核對的檔案會保留。";
      back.hidden = !error.previous || mounting || installed;
      actions.hidden = false;
      find("[data-retry]").focus({preventScroll:true});
    }
  }
  find("[data-retry]").onclick = ()=>mounting ? location.reload() : start();
  back.onclick = ()=>start(true);
  start();
})();
