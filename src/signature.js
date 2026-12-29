// One foil print for the dossier, inspection dialog and upgrade reward.
// The battle hand deliberately keeps its own layout and images.
(function (global) {
  "use strict";

  const core = global.MainGodCore;
  const wrapTitle = (name,esc) => esc(name).replace(/[·・]/g,"<wbr>$&<wbr>");
  const galleryButton = `<svg class="sigil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
    <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 6v8M6 10h8"/></svg>`;

  function card(current, artwork, tier) {
    return `<span class="foil-card foil-${current.type}" aria-hidden="true">
      <span class="foil-edge">${artwork}<span class="foil-flash"></span></span>
      <svg class="foil-detail" viewBox="0 0 160 200" fill="none" preserveAspectRatio="none">
        <path stroke="#ffefb9" stroke-width=".95" d="M6 29V8L9 5H151L154 8V192L151 195H9L6 192Z"/>
        <path stroke="#26202c" stroke-width="1.4" d="M27 2.6H147L157.5 13V187M3 30V187L13 197.3H134"/>
        <path fill="#ffeea7" d="M137 0H160V24L155 17L154 9L148 5L143 5ZM0 177L6 185V191L11 195L23 200H0Z"/>
        <path fill="#100d1c" d="M149 0L160 11V0ZM0 189L11 200H0Z"/>
        <path fill="white" d="M151 3L153 7L157 9L153 10L151 15L150 10L145 9L150 8Z"/>
      </svg>
      <span class="foil-gem"><span>${current.unplayable?"!":Number(current.cost)}</span></span>
      <span class="foil-grade"><i>${tier}</i></span>
    </span>`;
  }

  function panel(member, current, {escapeHtml:esc, icon, tier, type, artwork, upgraded, effect, film}) {
    const title = current.name;
    const cost = current.unplayable ? "不可打出" : `消耗 ${current.cost} 能量`;
    return `<section class="file-ability" data-skill="${esc(current.id)}" data-owner-name="${esc(member.name)}" data-enhanced="${upgraded}">
      <button class="signature-view" type="button" data-signature-view="${esc(current.id)}"
        aria-haspopup="dialog" aria-label="放大鑑賞${esc(title)}，${cost}，查看效果與升級對比">
        ${card(current,artwork,tier)}
        <span class="signature-zoom">${galleryButton} 鑑賞</span>
      </button>
      <div class="ability-main">
        <span class="ability-kind">專屬牌 <b>${esc(type)}</b>${upgraded ? "<i>已強化</i>" : ""}</span>
        <strong class="${[...title].length>8 ? "multi" : ""}">${wrapTitle(title,esc)}</strong>
        <p>${esc(current.text)}</p>
        ${effect ? `<small>${icon("surge")}${esc(effect)}</small>` : ""}
        ${film ? `<button type="button" class="signature-play" data-ability="${esc(film.card)}">${icon("films")}重播技能影片</button>` : ""}
      </div>
    </section>`;
  }

  function inspect(section, {escapeHtml:esc,icon,replay}) {
    const cardId = section.dataset.skill;
    const original = core.cardsById[cardId];
    const improved = core.effectiveCard({cardId,upgraded:true});
    const enhanced = section.dataset.enhanced === "true";
    const owner = section.dataset.ownerName;
    const diff = core.upgradeChanges(original,improved);
    const dialog = document.createElement("dialog");
    dialog.className = "signature-gallery";
    dialog.setAttribute("aria-labelledby","signature-heading");
    const print = section.querySelector(".foil-card").cloneNode(true);
    const film = section.querySelector("[data-ability]");
    const compare = (model,label,current) => `<section class="signature-level${current?" selected":""}">
      <h3>${label}${current?"<b>目前</b>":""}<span>費用 ${model.cost}</span></h3>
      <p>${esc(model.text)}</p>
    </section>`;
    dialog.innerHTML = `<article>
      <button type="button" class="signature-close" aria-label="關閉鑑賞" autofocus>${icon("close")}</button>
      <button type="button" data-art-view aria-pressed="false" aria-label="只看原畫">
        <span>${galleryButton}<b>只看原畫</b></span>
      </button>
      <div class="signature-read">
        <span class="signature-owner">${esc(owner)}　/　專屬牌</span>
        <h2 id="signature-heading">${wrapTitle(enhanced?improved.name:original.name,esc)}</h2>
        ${compare(original,"初始效果",!enhanced)}
        ${compare(improved,"強化效果",enhanced)}
        ${diff.length ? `<dl>${diff.map(({label,from,to})=>`<div><dt>${esc(label)}</dt>
          <dd>${esc(from)} ${icon("next")} <b>${esc(to)}</b></dd></div>`).join("")}</dl>` : ""}
      </div>
    </article>`;
    const zoom = dialog.querySelector("[data-art-view]");
    zoom.prepend(print);
    zoom.onclick = () => {
      const direct = dialog.classList.toggle("art-only");
      const text = direct ? "返回詳情" : "只看原畫";
      zoom.setAttribute("aria-pressed",String(direct));
      zoom.setAttribute("aria-label",text);
      zoom.querySelector("b").textContent = text;
    };
    if(film) {
      const button = film.cloneNode(true);
      button.onclick = () => replay(film.dataset.ability);
      dialog.querySelector(".signature-read").append(button);
    }
    dialog.querySelector(".signature-close").onclick = () => dialog.close();
    dialog.addEventListener("click",event=>{if(event.target===dialog) dialog.close();});
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
    global.MainGodAudio?.play("card.turn");
  }

  function bind(app,helpers) {
    app.querySelectorAll("[data-signature-view]").forEach(button=>{
      button.onclick = () => inspect(button.closest(".file-ability"),helpers);
    });
  }

  global.MainGodSignature = {card,panel,bind};
})(globalThis);
