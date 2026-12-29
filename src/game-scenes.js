(function (global) {
  "use strict";
  const core=global.MainGodCore, data=global.MainGodData;
  const html=val=>String(val??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  const reduced=()=>document.documentElement?.dataset.motion==="reduced";

  // Replays only read the roster. No new draw, grant, or save is involved.
  function entrance(members,art,manual=false) {
    if (!members.length || reduced() && !manual || document.querySelector("dialog[open]")) return;
    const dialog=document.createElement("dialog");
    const sound=global.MainGodAudio;
    const {characterArt,skillArt,image,crest,icon}=art;
    let timer, muted=false;
    dialog.className="arrival-film";
    dialog.setAttribute("aria-labelledby","arrival-name");
    const cast=members.map(m=>`<button aria-label="查看${html(m.name)}登場" data-star="${html(m.id)}">
      ${image(characterArt(m.id),"","arrival-face",false)}<strong>${html(m.name)}</strong></button>`).join("");
    dialog.innerHTML=`<div class="arrival-stage"></div>
      <footer class="arrival-controls">
        ${members.length>1 ? `<div class="arrival-cast" aria-label="同行隊員">${cast}</div>` : ""}
        <button class="arrival-skip" autofocus aria-label="${manual ? "關閉" : "跳過"}">${icon(manual ? "close" : "next")}</button>
      </footer>`;
    document.body.append(dialog);
    const stage=dialog.querySelector(".arrival-stage");
    const buttons=dialog.querySelectorAll("[data-star]");
    function feature(member) {
      const card=core.cardsById[member.signatureCardId];
      const rare=data.legendaryRecruitmentPool.includes(member.id);
      const movie=global.MainGodMovies?.match(member.id,card.id);
      const name=html(member.name);
      const size=member.name.length>11 ? "long" : member.name.length>6 ? "medium" : "";
      dialog.classList.toggle("legendary",rare);
      stage.innerHTML=`
        <div class="arrival-beam"></div>
        <div class="arrival-shadow">${image(skillArt(card.id),"","arrival-skill-art",false)}</div>
        <div class="arrival-orbit">${crest()}</div>
        <div class="arrival-portrait">${image(characterArt(member.id),"","arrival-hero",false)}</div>
        <div class="arrival-copy">
          <div class="arrival-rank">${icon(rare?"boss":"elite")}${rare?"傳說降臨":"輪迴者集結"}</div>
          <h2 class="${size}" id="arrival-name">${name}</h2>
          <p>${html(member.role)}</p>
          <div class="arrival-signature">${image(skillArt(card.id),"","arrival-card",false)}
            <div><span>專屬技</span><strong>${html(card.name)}</strong></div>
            ${movie ? `<button type="button" class="arrival-preview" data-watch-skill="${movie.card}" aria-label="播放${html(card.name)}的技能影片">影片</button>` : ""}
          </div>
        </div>
        <div class="arrival-dust" aria-hidden="true">${Array.from({length:23},(_,i)=>
          `<i style="--x:${(i*31+16)%99}%;--y:${(i*47+12)%96}%;--d:${(i*19)%14/10}s"></i>`).join("")}</div>`;
      buttons.forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.star===member.id)));
      if (!muted) sound?.play("story.arrival");
    }
    function end() {
      clearTimeout(timer);
      muted=true;
      dialog.remove();
    }
    dialog.addEventListener("close",end,{once:true});
    dialog.addEventListener("click",e=>{
      const star=e.target.closest("[data-star]");
      const preview=e.target.closest("[data-watch-skill]");
      if (!star && !preview) return dialog.close();
      clearTimeout(timer);
      dialog.classList.remove("timed");
      const closeButton=dialog.querySelector(".arrival-skip");
      closeButton.setAttribute("aria-label","關閉");
      closeButton.innerHTML=icon("close");
      if (preview) {
        sound?.unlock?.();
        global.MainGodMovies.replay(preview.dataset.watchSkill);
        return;
      }
      feature(members.find(m=>m.id===star.dataset.star));
    });
    feature(members[0]);
    dialog.showModal();
    if (!manual) {
      dialog.classList.add("timed");
      timer=setTimeout(()=>dialog.close(),members.length>1?3600:2950);
    }
  }

  const portraits = new Map(data.characters.map(c => [c.name, c.id]));

  function dialogue(lines, party, art) {
    const pages = (lines || []).filter(v => v?.line);
    if (!pages.length) return "";
    const { characterArt, image, icon } = art;
    return `<section class="transmission" aria-label="隊內對話" data-dialogue>
      <div class="transmission-lines" aria-live="polite">${pages.map((entry, index) => {
        const id = entry.id || party.find(v => v.name === entry.speaker)?.id || portraits.get(entry.speaker);
        const portrait = id ? characterArt(id) : "./src/assets/generated/ui-main-god-nexus.webp";
        return `<div class="radio-line"${index ? " hidden" : ""}>${image(portrait,"","speaker-face",false)}
          <div><strong>${html(entry.speaker || "通訊")}</strong><p>${html(entry.line)}</p></div></div>`;
      }).join("")}</div>
      ${pages.length > 1 ? `<div class="radio-nav">
        <button type="button" data-read="prev" aria-label="上一句">${icon("next")}</button>
        <span><b>1</b> / ${pages.length}</span>
        <button type="button" data-read="next" aria-label="下一句">${icon("next")}</button>
        <button type="button" data-read="auto" aria-label="自動播放對話" aria-pressed="false">自動</button>
      </div>` : ""}
    </section>`;
  }

  let stopPlayback = () => {};
  function bindDialogue(app) {
    stopPlayback();
    const stage = app.querySelector?.("[data-dialogue]");
    if (!stage) return;
    const lines = stage.querySelectorAll(".radio-line");
    const auto = stage.querySelector('[data-read="auto"]');
    if (!auto) return;
    let index = 0, timeout;
    const show = next => {
      lines[index].hidden = true;
      index = (next + lines.length) % lines.length;
      lines[index].hidden = false;
      stage.querySelector(".radio-nav b").textContent = index + 1;
    };
    const stop = () => {
      clearTimeout(timeout);
      auto.setAttribute("aria-pressed", "false");
      auto.textContent = "自動";
    };
    const play = () => {
      auto.setAttribute("aria-pressed", "true");
      auto.textContent = "暫停";
      timeout = setTimeout(() => {
        if (!stage.isConnected || index === lines.length - 1) return stop();
        if (!document.hidden && !document.querySelector("dialog[open]")) show(index + 1);
        play();
      }, Math.max(2900, 450 + lines[index].innerText.length * 115));
    };
    stopPlayback = stop;
    stage.addEventListener("click", event => {
      const button = event.target.closest("[data-read]");
      if (!button) return;
      global.MainGodAudio?.play("story.decision",{gain:.72});
      const wasAuto = auto.getAttribute("aria-pressed") === "true";
      stop();
      if (button === auto) {
        if (wasAuto) return;
        if (index === lines.length - 1) show(0);
        play();
      } else show(index + (button.dataset.read === "prev" ? -1 : 1));
    });
  }

  global.MainGodScenes = { entrance, dialogue, bindDialogue };
})(globalThis);
