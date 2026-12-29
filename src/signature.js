// One foil print for the dossier, inspection dialog and upgrade reward.
// The battle hand deliberately keeps its own layout and images.
(function (global) {
  "use strict";

  const core = global.MainGodCore;
  const wrapTitle = (name,esc) => esc(name).replace(/[·・]/g,"<wbr>$&<wbr>");
  const galleryButton = `<svg class="sigil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
    <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 6v8M6 10h8"/></svg>`;

  // The little enamel inlays and pen strokes belong to a specific card, including
  // its + version. No shared SVG ids, so a second impression can be open over it.
  const engravings = {
    "strategist-calculation":{
      mark:"grid",
      seal:`<path d="M16 1 30 9V23L16 31 2 23V9Z M2 9 16 17 30 9M16 17V31 M9 27V13L23 5M23 27V13L9 5"/>
        <path fill="currentColor" stroke="none" d="M16 5 23 9 16 13 9 9Z M5 15 8 17V22L5 20Z M27 15 24 17V22L27 20Z"/>`,
      // Chu Xuan
      ink:"M23 22C50 4 40 -4 17 14S2 47 25 30Q51 8 43 9Q38 9 25 35C42 16 35 34 40 30L48 23Q39 36 52 27L56 23Q49 35 64 24 M55 14Q71 5 77 35M87 6C73 14 74 28 47 40M84 23C74 36 86 28 89 24C85 32 92 28 95 24C100 19 103 26 96 28Q90 27 102 23Q98 30 106 24L112 20L109 25L118 20M8 44Q45 31 114 32Q64 37 43 46"
    },
    "blood-awakening":{
      mark:"fist",
      seal:`<path fill="currentColor" stroke="none" d="M3 10 8 7 10 15 6 18ZM9 5 15 3 17 13 12 15ZM17 3 22 3 24 11 19 13ZM24 5 28 6 30 12 26 11ZM16 15 26 13 30 15 27 24 24 26 20 20 15 19ZM6 20 13 16 13 21 19 22 23 29 12 30Z"/>
        <path d="M1 4 3 6M1 24 4 23M28 27 30 30"/>`,
      // Z. Zha
      ink:"M4 17C17 15 48 -3 45 8C42 16 14 30 11 37Q26 26 53 30 M6 27L38 20M34 34L36 33M42 18Q92 -1 79 9L40 41Q62 26 108 36M47 26L72 19M70 29Q82 6 93 6Q100 9 67 30Q85 15 81 23C76 38 90 19 96 22Q101 24 94 28Q84 30 100 20Q94 31 115 16M18 44Q63 32 116 40L86 46"
    },
    "mental-link":{
      mark:"wave",
      seal:`<path d="M1 16Q4 9 8 16T15 16Q20 4 24 16T31 16 M4 21Q7 18 11 22T20 21Q24 18 28 22 M9 26Q15 31 23 26"/>
        <path fill="currentColor" stroke="none" d="M16 0 Q6 10 16 12Q26 10 16 0M3 8Q6 1 11 4ZM21 4Q26 1 29 8Z"/>`,
      // Z. Lan
      ink:"M5 21Q18 5 43 12Q3 37 10 37Q29 28 37 33M10 26L34 21M40 33L41 32M44 22C61 31 98 -3 80 4C65 10 59 31 46 39C25 49 32 28 79 37S124 31 102 32M85 23C76 17 64 36 85 22Q78 35 94 21L91 28C101 19 104 18 102 23C100 28 110 24 115 20 M14 44Q50 33 93 42"
    },
    "sniper-line":{
      mark:"scope",
      seal:`<circle cx="16" cy="16" r="11.5"/><circle cx="16" cy="16" r="2" fill="currentColor"/>
        <path d="M16 0V11M16 21V32M0 16H11M21 16H32M8 8 11 11M21 21 24 24"/>`,
      // Zero
      ink:"M6 15L61 5Q43 11 9 39Q53 28 108 32M10 25L54 18M38 31C66 23 52 13 43 25C34 39 60 27 66 19L60 29C75 12 78 25 86 20C77 17 69 35 83 28Q97 17 84 19Q94 27 108 19M17 45L80 35M103 26L107 25M112 24L115 23"
    },
    "wind-arrow":{
      mark:"feather",
      seal:`<path d="M2 30 25 7M15 3 29 3 29 17 M5 21 5 14 14 6M11 27H18L26 19"/>
        <path fill="currentColor" stroke="none" d="M4 17 9 13 8 21 3 25ZM15 28 19 23 11 24 7 29ZM17 5 29 3 27 15 24 8Z"/>`,
      // Z. Heng
      ink:"M6 17Q21 6 39 8L9 36Q31 27 41 29M9 26L31 18M34 36L36 35M41 14Q68 -5 51 16L36 40M69 8L53 36M28 26Q60 16 79 16M62 29C82 21 71 15 64 25C57 35 72 29 80 21L76 29C91 15 85 25 87 27Q91 29 96 22Q105 17 103 22C100 33 87 30 106 20C92 44 83 49 77 44Q75 40 116 26M8 44L87 31L56 41"
    },
    "shadow-step":{
      mark:"blades",
      seal:`<path fill="currentColor" stroke="none" d="M1 1 5 10 22 24 24 22 10 5ZM31 1 22 5 17 11 21 15 27 10ZM11 16 8 21 10 23 15 19Z"/>
        <path d="M17 27 27 17M22 22 30 30M5 17 15 27M10 22 2 30"/>`,
      // Y. Kong
      ink:"M5 10C18 8 11 44 38 9C49 -6 28 26 18 39Q0 54 10 37Q18 29 39 23M31 34L33 33M42 15Q73 -10 53 16L36 41M76 6Q55 24 35 26Q50 21 64 35Q77 44 89 37M68 20C54 27 65 34 72 24Q74 19 68 20Q75 27 83 20L77 29Q91 14 88 25Q89 28 96 21C108 15 101 25 97 25Q89 26 104 19Q89 47 69 45Q61 40 117 22M22 43L105 31"
    }
  };
  const defaultEngraving = {
    mark:"orbit",
    seal:`<path d="M1 16C1 5 12 8 16 16S31 27 31 16 20 5 16 16 1 27 1 16Z"/>
      <path stroke="none" fill="currentColor" d="M16 0 18 5 23 6 18 8 16 13 14 8 9 6 14 5ZM16 21 19 26 16 31 13 26Z"/>`
  };
  const engraving = id => engravings[id] || defaultEngraving;
  const insignia = seal => `<svg class="foil-icon" viewBox="-1 -1 34 34" aria-hidden="true"
    fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">${seal}</svg>`;

  function card(current, artwork, tier) {
    const {mark,seal,ink} = engraving(current.id);
    return `<span class="foil-card foil-${current.type}" data-foil="${mark}" aria-hidden="true">
      <span class="foil-edge">${artwork}</span>
      <svg class="foil-detail" viewBox="0 0 160 200" fill="none" preserveAspectRatio="none">
        <path stroke="#ffefb9" stroke-width=".85" d="M6 29V8L9 5H151L154 8V192L151 195H9L6 192Z"/>
        <path stroke="#211424" stroke-width="1.4" d="M27 2.6H147L157.5 13V187M3 30V187L13 197.3H134"/>
        <g fill="#ffeba2" stroke="#29162c" stroke-width=".45" stroke-linejoin="round">
          <path d="M0 153 5 167 6 160 9 178 18 185 9 182 16 191 34 194 26 195 55 200H10L0 190Z"/>
          <path d="M100 0 127 5 120 7 133 11 149 27 153 40 155 33 160 60V11L149 0Z"/>
          <path d="M7 23 8 53 11 33 16 27 29 19 55 7 20 9Z M154 151 151 170 144 177 103 194 155 194Z"/>
        </g>
        <path fill="var(--deep)" d="M2 164 5 183 17 195 39 198H11L2 189Z M6 33 15 24 32 13 42 8 16 9Z M112 2 131 7 153 27 158 48V13L147 2Z"/>
        <path fill="var(--beam)" d="M13 198 2 187 2 178 22 198Z M114 3 130 3 135 7Z M157 30 157 47 153 24Z"/>
        <path stroke="#ffecb3" stroke-width=".55" d="M9 68V43L17 32 32 20 46 14H65 M150 39V57L152 64V86 M68 191H30L14 185 10 173 9 127"/>
        <path fill="#fffbdc" d="M5 167 7 182 19 188 7 187 4 196 4 187-4 184 4 183Z M150 32 152 48 158 51 151 52 150 65 149 52 143 51 149 50Z"/>
      </svg>
      <span class="foil-seal">${insignia(seal)}</span>
      ${ink ? `<svg class="foil-sign" viewBox="0 0 120 50" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="${ink}" stroke="#251630" stroke-width="3.7"/>
        <path d="${ink}" stroke="#ffdd80" stroke-width="2.1"/>
        <path d="${ink}" stroke="#fffede" stroke-width="1" transform="translate(-.3 -.35)"/>
      </svg>` : ""}
      <span class="foil-gem"><span>${current.unplayable?"!":Number(current.cost)}</span></span>
      <span class="foil-grade"><i>${tier}</i></span>
      <span class="foil-lens"><span class="foil-flash"></span></span>
    </span>`;
  }

  function panel(member, current, {escapeHtml:esc, icon, tier, type, artwork, upgraded, effect, film}) {
    const title = current.name;
    const cost = current.unplayable ? "不可打出" : `消耗 ${current.cost} 能量`;
    return `<section class="file-ability" data-foil="${engraving(current.id).mark}" data-skill="${esc(current.id)}" data-owner-name="${esc(member.name)}" data-enhanced="${upgraded}">
      <button class="signature-view" type="button" data-signature-view="${esc(current.id)}"
        aria-haspopup="dialog" aria-label="放大鑑賞${esc(title)}，${cost}，查看效果與升級對比">
        ${card(current,artwork,tier)}
        <span class="signature-zoom">${galleryButton} 鑑賞</span>
      </button>
      <div class="ability-main">
        <span class="ability-kind">${insignia(engraving(current.id).seal)}專屬牌 <b>${esc(type)}</b>${upgraded ? "<i>已強化</i>" : ""}</span>
        <strong class="${[...title].length>8 ? "multi" : ""}">${wrapTitle(title,esc)}</strong>
        <p>${esc(current.text)}</p>
        ${effect ? `<small>${icon("surge")}${esc(effect)}</small>` : ""}
        ${film ? `<button type="button" class="signature-play" data-ability="${esc(film.card)}">${icon("films")}重播技能影片</button>` : ""}
      </div>
    </section>`;
  }

  // Keep the light on the button, so a cloned print opens with a clean finish.
  function light(button) {
    button.onpointermove = event => {
      if(event.pointerType !== "mouse" || document.documentElement.dataset.motion !== "full" ||
        global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--light-x",`${Math.round((event.clientX - rect.left) * 100 / rect.width)}%`);
      button.style.setProperty("--light-y",`${Math.round((event.clientY - rect.top) * 100 / rect.height)}%`);
    };
    button.onpointerleave = button.onpointercancel = () => {
      button.style.removeProperty("--light-x");
      button.style.removeProperty("--light-y");
    };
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
    dialog.dataset.foil = engraving(cardId).mark;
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
        <span class="signature-owner">${insignia(engraving(cardId).seal)}${esc(owner)}　/　專屬牌</span>
        <h2 id="signature-heading">${wrapTitle(enhanced?improved.name:original.name,esc)}</h2>
        ${diff.length ? `<dl aria-label="強化前後數值">${diff.map(({label,from,to})=>`<div><dt>${esc(label)}</dt>
          <dd><span>${esc(from)}</span> ${icon("next")} <b>${esc(to)}</b></dd></div>`).join("")}</dl>` : ""}
        ${compare(original,"初始效果",!enhanced)}
        ${compare(improved,"強化效果",enhanced)}
      </div>
    </article>`;
    const zoom = dialog.querySelector("[data-art-view]");
    zoom.prepend(print);
    light(zoom);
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
      light(button);
      button.onclick = () => inspect(button.closest(".file-ability"),helpers);
    });
  }

  global.MainGodSignature = {card,panel,bind,ink:id=>engravings[id]?.ink};
})(globalThis);
