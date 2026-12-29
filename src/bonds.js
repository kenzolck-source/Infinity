(function (global) {
  "use strict";
  const data = global.MainGodData;
  const core = global.MainGodCore;
  const actors = data.characters.filter(c => !c.playerOnly && !c.tutorialOnly);
  const name = id => core.charactersById[id]?.name || id;
  // Amon has two different partner bonuses with the same title. Keep the
  // original title in the poster, but distinguish the choices and swap log.
  const titles = new Map();
  for (const {name} of data.bonds) titles.set(name,(titles.get(name)||0)+1);
  const partner = bond => titles.get(bond.name)>1 ? bond.sourceMembers?.at(-1) : null;
  const optionName = bond => partner(bond) ? bond.name + "／" + name(partner(bond)) : bond.name;
  const two = n => String(n).padStart(2,"0");
  const pageSize = 6;
  const link = `<svg viewBox="0 0 50 33" fill="none" stroke="currentColor" stroke-width="5" aria-hidden="true">
    <path d="M22 23l-4 4a9 9 0 0 1-13-13l8-8a9 9 0 0 1 13 0l2 2M28 10l4-4a9 9 0 0 1 13 13l-8 8a9 9 0 0 1-13 0l-2-2M17 22l16-11"/>
  </svg>`;
  const magnifier = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>`;
  const pop = `<svg class="bx-impact" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true">
    <path fill="currentColor" d="M0 5L331 122 218 0 396 106 416 26 461 103 582 0 527 121 786 11 656 112 900 55 718 171 899 178 647 251 900 397 643 318 674 383 490 322 375 420 362 307 135 402 213 321 0 349 190 240 0 242 157 176 0 133 131 134Z"/>
    <path fill="var(--pitch)" d="M0 101L230 187 0 118M0 282L262 248 0 303M77 0L244 115 125 0M634 0L554 102 693 0M900 11L702 122 900 46M900 288L722 262 900 315"/>
  </svg>`;

  // Each slot group is independent. One alternative can fill one choice,
  // never an entire party. Combat remains the authority for activation.
  function inspect(state) {
    const active = new Set(core.getAliveActiveParty(state).map(c=>c.id));
    const owned = new Map(state.party.map(c=>[c.id,c]));
    const enabled = new Set(core.getActiveBonds(state).map(b=>b.id));
    const available = id => owned.has(id) && !core.isMemberUnavailable(owned.get(id)) && owned.get(id).hp > 0;
    const rank = id => active.has(id) ? 0 : available(id) ? 1 : owned.has(id) ? 2 : 3;
    const rows = data.bonds.map((bond,index) => {
      const groups = [];
      const group = (ids,need,mandatory=false) => {
        const sorted = [...ids].sort((a,b)=>rank(a)-rank(b));
        groups.push({ids:sorted, need, mandatory, picked:sorted.slice(0,need)});
      };
      if (bond.members?.length) group(bond.members,bond.members.length,true);
      if (bond.anyMembers) group(bond.anyMembers,1);
      if (bond.sourceMembers) group(bond.sourceMembers,bond.count);
      if (bond.faction) group(actors.filter(c=>c.factionId===bond.faction).map(c=>c.id),bond.count);
      const ids = groups.flatMap(g=>g.ids);
      const cast = groups.flatMap(g=>g.picked);
      const need = groups.reduce((n,g)=>n+g.need,0);
      const deployed = cast.filter(id=>active.has(id)).length;
      const missing = need-deployed;
      const ready = cast.filter(available).length;
      const condition = bond.text.split("。")[0] || "";
      const search = [bond.name,condition,...ids.map(name)].join(" ").normalize("NFKC").toLowerCase();
      return {bond,index,groups,cast,ids,need,deployed,missing,ready,search,condition,live:enabled.has(bond.id)};
    });
    rows.sort((a,b)=>Number(b.live)-Number(a.live) || a.missing-b.missing ||
      b.ready-a.ready || b.deployed-a.deployed || a.index-b.index);
    return {rows,active,owned,available,enabled};
  }

  // [icon, timing, result]. The result is derived from the actual effect
  // value so the compact view also explains effects absent from flavour text.
  const labels = {
    openingDraw:["deck","戰鬥開始","抽牌"], openingBlockAll:["aegis","戰鬥開始","全隊護甲"],
    openingEnergy:["surge","第一回合","能量"], openingEvade:["elite","戰鬥開始","全隊閃避"],
    turnBlockAll:["aegis","回合開始","全隊護甲"], turnBlockFront:["aegis","回合開始","前排護甲"],
    turnHealAll:["aegis","回合開始","全隊生命"], turnStressAll:["surge","回合開始","全隊壓力"],
    turnReduceStressAll:["surge","回合開始","全隊壓力"], turnWeakAll:["elite","回合開始","敵群虛弱"],
    attackBonus:["battle","所有攻擊牌","傷害"], damageAllBonus:["battle","群體攻擊","傷害"],
    statusExploitBonus:["battle","攻擊異常目標","傷害"], guardBonus:["aegis","每張防護牌","全隊護甲"],
    firstAttackBonus:["battle","每回合首攻","傷害"], firstAttackBurn:["surge","每回合首攻","燃燒"],
    firstHeavyAttackBonus:["battle","首張 2 費以上攻擊","傷害"],
    firstAttackPierce:["pierce","每回合首攻","無視護甲"], firearmMultiplier:["battle","槍械裝備","效果"],
    firstTacticDraw:["deck","首張戰術牌","抽牌"], firstTacticEnergy:["surge","首張戰術牌","能量"],
    firstTacticCostReduction:["deck","首張戰術牌","費用"], firstTacticWeakAll:["elite","首張戰術牌","敵群虛弱"],
    secondCardDamage:["pierce","每回合第 2 張","穿甲追擊"],
    fifthCardHealAll:["aegis","每回合第 5 張","全隊生命"], fifthCardDraw:["deck","每回合第 5 張","抽牌"],
    fifthCardBlockAll:["aegis","每回合第 5 張","全隊護甲"], fifthCardDamageAll:["pierce","每回合第 5 張","群體穿甲"]
  };
  function features(bond) {
    return Object.entries(bond.effects).flatMap(([key,v]) => {
      if (key === "chainWin") return [["boss",`第 ${v.cardsPlayed} 張是${name(v.ownerId)}專屬牌`,"直接勝利",""]];
      if (key === "secondCardEvade") return [["elite","每回合第 2 張",v.map(name).join("、")+" 閃避","+1"]];
      if (key === "openingStress" || key === "ownerAttackBonus") return Object.entries(v).map(([id,val]) =>
        key==="openingStress" ? ["surge","戰鬥開始",name(id)+" 壓力","+"+val,true] : ["battle",name(id),"攻擊傷害","+"+val]);
      if (!labels[key]) return [["elite","特殊效果",bond.text,""]];
      const value = key==="firstAttackPierce" ? "" : key==="firearmMultiplier" ? "×"+v :
        ["turnReduceStressAll","firstTacticCostReduction"].includes(key) ? "−"+v : "+"+v;
      return [[...labels[key],value,key==="turnStressAll"]];
    });
  }

  const mark = row => row.live ? "已啟用" : `差 ${row.missing} 人`;
  const pose = (id,ui,lazy=false) => {
    const file = ui.face(id);
    const cut = file.includes("/lobby/");
    return ui.image(file,"",cut ? "bx-cut" : "bx-print",lazy);
  };
  function summary(state,ui) {
    const rows = core.getActiveBonds(state);
    return `<section class="bx-summary">
      <button type="button" data-open-bonds>${link}上陣羈絆 <b>${two(rows.length)}</b><span>查看組合 ${ui.icon("next")}</span></button>
      <div>${rows.map(bond=>`<article><strong>${ui.escapeHtml(bond.name)}</strong><p>${ui.escapeHtml(bond.text)}</p></article>`).join("") ||
        "<p>尚未啟用羈絆。查看組合，尋找能一起出戰的隊員。</p>"}</div>
    </section>`;
  }

  // A confirmed swap redraws the hub. Carry the selected entry only through
  // that single synchronous redraw, without leaking it into saves or slots.
  let resume = "";
  function mount(root,state,ui) {
    const {icon,escapeHtml:h,audio} = ui;
    const {rows,active,owned,available,enabled} = inspect(state);
    const team = core.getActiveParty(state);
    const tabs = [["all","全部",rows.length],["active","已啟用",enabled.size],["near","差一人",rows.filter(r=>r.missing===1).length]];
    let tab = "all", list = rows, selected = rows.find(r=>r.bond.id===resume) || rows[0];
    const here = () => Math.floor(Math.max(0,list.indexOf(selected))/pageSize);
    root.innerHTML = `<div class="bx-stage">
      <section class="bx-poster" aria-label="羈絆效果"></section>
      <section class="bx-catalogue" aria-label="羈絆目錄">
        <div class="bx-tabs" role="group" aria-label="篩選羈絆">
          ${tabs.map(([id,title,n])=>`<button type="button" data-bx-tab="${id}" aria-pressed="${id===tab}">${title} <b>${n}</b></button>`).join("")}
        </div>
        <label class="bx-search">${magnifier}<input type="search" aria-label="搜尋羈絆或隊員" placeholder="搜尋羈絆或隊員" maxlength="50" autocomplete="off" spellcheck="false"></label>
        <div class="bx-rows" role="group" aria-label="羈絆清單"></div>
        <div class="bx-nav">
          <button type="button" data-bx-page="-1" aria-label="上一頁">${icon("next")}</button>
          <span class="bx-count" role="status"></span>
          <button type="button" data-bx-page="1" aria-label="下一頁">${icon("next")}</button>
        </div>
      </section>
    </div><dialog class="bx-guide" aria-labelledby="bx-title"></dialog>`;
    const find = sel=>root.querySelector(sel);
    const pane = find(".bx-poster"), entries = find(".bx-rows"), search = find("input"), dialog = find("dialog");
    let plan;
    const sound = () => audio?.play("card.turn",{gain:.66});
    function spread() {
      if (!selected) {
        pane.innerHTML = `<div class="bx-quiet">${link}<h3>${tab==="active"&&!search.value ? "尚未啟用羈絆" : "沒有符合的羈絆"}</h3>
          <button type="button" data-bx-all>瀏覽所有組合 ${icon("next")}</button></div>`;
        return;
      }
      const {bond,live,cast,condition,need,deployed} = selected;
      const pictures = [...cast];
      if (pictures.length===3) pictures.unshift(pictures.pop());
      const effects = features(bond);
      const weight = [...bond.name].reduce((n,char)=>n + (char.charCodeAt(0)<128 ? .54 : 1),0);
      pane.innerHTML = `<div class="bx-spread ${live?"is-linked":""}" data-show-bond="${bond.id}">
        <div class="bx-art" data-cast="${cast.length}">
          ${pop}
          <div class="bx-cast">
          ${pictures.map((id,i)=>`<div class="bx-member ${active.has(id)?"is-in":""}" style="--delay:${i*46}ms">
            <div class="bx-frame">${pose(id,ui)}</div>
            <strong title="${h(name(id))}">${active.has(id)?icon("check"):""}<span>${h(name(id))}</span></strong>
          </div>`).join("")}
          </div>
          <div class="bx-stamp">${link}<span>${live?"羈絆成立":"未啟用"}</span></div>
          <div class="bx-score" aria-label="上陣 ${deployed} 人，所需 ${need} 人"><b>${deployed}</b> / ${need}</div>
        </div>
        <div class="bx-caption">
          <h2 style="--title:${Math.max(9,weight+1)}" aria-live="polite">${h(bond.name)}</h2>
          <div class="bx-rule"><p>${h(condition)}</p>
            <button type="button" data-bx-open aria-haspopup="dialog">${live?"查看成員":"組隊預覽"} ${icon("next")}</button>
          </div>
          <ul class="bx-benefits" data-count="${effects.length}" aria-label="${live?"已啟用效果":"啟用後效果"}">
            ${effects.map(([glyph,when,label,value,cost])=>`<li class="${cost?"bx-cost":""}">
              ${icon(glyph)}<span><small>${h(when)}</small><strong>${h(label)}</strong></span><b>${value}</b></li>`).join("")}
          </ul>
        </div>
      </div>`;
    }

    function paint(focus=false) {
      const start = here()*pageSize;
      const slice = list.slice(start,start+pageSize);
      entries.innerHTML = slice.map((r,i)=>{
        const hero = partner(r.bond) || r.cast.find(id=>!active.has(id)) || r.cast[i % r.cast.length];
        return `<button type="button" data-bx-row="${r.bond.id}" aria-pressed="${r===selected}" class="${r.live?"is-linked":""}" style="--delay:${i*30}ms">
          <span class="bx-face">${pose(hero,ui,true)}</span>
          <strong>${h(optionName(r.bond))}</strong>
          <span class="bx-gauge"><b>${r.live?icon("check"):""}${mark(r)}</b>
          <i aria-hidden="true">${r.cast.map(id=>`<s class="${active.has(id)?"in":""}"></s>`).join("")}</i></span>
        </button>`;
      }).join("") || `<p class="bx-empty">${search.value?"找不到符合的隊員或羈絆。":"目前沒有這類組合。"}</p>`;
      find(".bx-count").innerHTML = `<b>${list.length?two(here()+1):"00"}</b> / ${two(Math.ceil(list.length/pageSize))} <span>共 ${list.length} 條</span>`;
      find('[data-bx-page="-1"]').disabled = !start;
      find('[data-bx-page="1"]').disabled = start + pageSize >= list.length;
      for (const btn of root.querySelectorAll("[data-bx-tab]")) btn.setAttribute("aria-pressed",String(btn.dataset.bxTab===tab));
      spread();
      if (focus) find('[data-bx-row][aria-pressed="true"]')?.focus({preventScroll:true});
    }
    function filter() {
      const term = search.value.normalize("NFKC").trim().toLowerCase();
      list = rows.filter(r=>(tab==="all" || (tab==="active" ? r.live : r.missing===1)) && r.search.includes(term));
      selected = list[0];
      paint();
    }
    function select(row,focus) {
      if (!row || row===selected) return;
      const last = here();
      selected = row;
      if (last!==here()) paint(focus);
      else {
        for (const btn of entries.querySelectorAll("button")) btn.setAttribute("aria-pressed",String(btn.dataset.bxRow===row.bond.id));
        spread();
        if (focus) find('[data-bx-row][aria-pressed="true"]').focus({preventScroll:true});
      }
      sound();
    }
    function member(id) {
      const live = active.has(id);
      const free = available(id)&&!live;
      const label = live ? "出戰中" : free ? (team.length<6 ? "加入出戰" : "選擇輪替") :
        !owned.has(id) ? "未招募" : core.isMemberUnavailable(owned.get(id)) ? "待救援" : "待治療";
      const tag = free ? "button" : "div";
      return `<${tag} class="bx-slot ${live?"is-linked":""}" ${free?'type="button" data-bx-add="'+id+'"':""}>
        <span class="bx-face">${pose(id,ui,true)}</span>
        <span><strong>${h(name(id))}</strong><small>${label} ${free?icon("next"):""}</small></span>
      </${tag}>`;
    }
    function showTeam() {
      plan = null;
      const {groups,bond} = selected;
      dialog.innerHTML = `<header><h3 id="bx-title">${h(bond.name)}</h3><button type="button" data-bx-close aria-label="關閉成員預覽" autofocus>${icon("close")}</button></header>
        <p>${h(bond.text)}</p>
        ${groups.map(g=>`<section><h4>${g.mandatory?"指定成員":`任選 ${g.need} 人`} <b>${g.ids.filter(id=>active.has(id)).length} 人已上陣</b></h4>
          <div class="bx-team">${g.ids.map(member).join("")}</div></section>`).join("")}
        <footer>出戰隊伍　${team.length} / 6　<span>${mark(selected)}</span></footer>`;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    }
    function preview(id,out) {
      let body;
      if (team.length>=6 && !out) {
        body = `<h4>選擇換下的隊員</h4><div class="bx-team">
          ${team.map(m=>`<button type="button" class="bx-slot" data-bx-out="${m.id}" data-in="${id}">
            <span class="bx-face">${pose(m.id,ui,true)}</span><span><strong>${h(m.name)}</strong><small>換至候補</small></span></button>`).join("")}
          </div>`;
      } else {
        const next = core.toggleActive(out ? core.toggleActive(state,out) : state,id);
        if (!core.getAliveActiveParty(next).some(m=>m.id===id)) return;
        const after = inspect(next);
        const entry = after.rows.find(r=>r.bond.id===selected.bond.id);
        const gain = after.rows.filter(r=>r.live&&!enabled.has(r.bond.id));
        const lose = rows.filter(r=>r.live&&!after.enabled.has(r.bond.id));
        plan = {id,next,activated:gain.length>0};
        const diff = rows => rows.map(r=>h(optionName(r.bond))).join("、") || "無";
        body = `<p>${out?h(name(out))+" 轉為候補，":""}${h(name(id))} 加入出戰。</p>
          <h4>${h(entry.bond.name)} <b>${mark(entry)}</b></h4>
          <p class="bx-gain">新增羈絆　${diff(gain)}</p>
          <p class="bx-loss">解除羈絆　${diff(lose)}</p>
          <button type="button" data-bx-confirm>確認出戰 ${icon("check")}</button>`;
      }
      dialog.innerHTML = `<header><h3 id="bx-title">組隊預覽</h3>
        <button type="button" data-bx-close aria-label="關閉組隊預覽">${icon("close")}</button></header>
        <button type="button" data-bx-return>返回成員</button>${body}`;
      dialog.scrollTop = 0;
      find("[data-bx-return]").focus();
    }
    search.addEventListener("input",filter);
    entries.addEventListener("keydown",ev=>{
      const jump = {ArrowUp:-1,ArrowDown:1,PageUp:-pageSize,PageDown:pageSize}[ev.key];
      if (!jump) return;
      ev.preventDefault();
      const index = list.findIndex(r=>r.bond.id===ev.target.dataset.bxRow);
      select(list[Math.max(0,Math.min(index+jump,list.length-1))],true);
    });
    root.addEventListener("click",ev=>{
      const btn = ev.target.closest("button");
      if (!btn) return;
      const d = btn.dataset;
      if (d.bxTab || "bxAll" in d) {
        tab = d.bxTab || "all";
        if ("bxAll" in d) search.value = "";
        filter(); sound();
      } else if (d.bxRow) {
        select(list.find(r=>r.bond.id===d.bxRow));
        if (pane.getBoundingClientRect().bottom<innerHeight*.6) pane.scrollIntoView({block:"start"});
      } else if (d.bxPage) {
        select(list[(here()+Number(d.bxPage))*pageSize]);
      } else if ("bxOpen" in d || "bxReturn" in d) {
        showTeam(); sound();
        if ("bxReturn" in d) find("[data-bx-close]").focus();
      } else if ("bxClose" in d) dialog.close();
      else if (d.bxAdd || d.bxOut) preview(d.bxAdd||d.in,d.bxOut);
      else if ("bxConfirm" in d && plan) {
        dialog.close();
        resume = selected.bond.id;
        try {
          ui.commit(plan.next,plan.id);
          if (plan.activated) audio?.play("energy.full",{gain:.68});
        }
        finally { resume = ""; }
      }
    });
    paint();
    if (resume) find("[data-bx-open]")?.focus({preventScroll:true});
    if (global.matchMedia?.("(orientation:landscape) and (max-height:510px)")?.matches) {
      requestAnimationFrame(()=>root.isConnected && root.scrollIntoView({block:"start"}));
    }
  }
  global.MainGodBonds = {mount,summary,inspect};
})(globalThis);
