(function (global) {
  "use strict";

  const filters = [["all","全部"],["attack","攻擊"],["shield","防禦"],["aid","輔助"]];
  const ordering = [["inventory","取得次序"],["rarity","稀有度優先"],["free","未裝備優先"],["holder","已裝備優先"],["source","裝備來源"]];
  const ranks = ["legendary","rare","uncommon","common"];
  // Each item has one effect. Different triggers get separate lines, even
  // when they both deal damage. Piercing also grants first-attack damage.
  const effects = {
    attackBonus:       ["attack","攻擊傷害","每張攻擊牌"],
    firstAttackBonus:  ["attack","首攻傷害","每回合首張攻擊牌"],
    firstAttackPierce: ["attack","首攻穿甲","每回合首張攻擊牌"],
    firstAttackBurn:   ["attack","首攻燃燒","每回合首張攻擊牌"],
    openingEvade:      ["shield","全隊閃避","戰鬥開始時"],
    turnBlock:         ["shield","全隊護甲","每回合開始時"],
    openingDraw:       ["aid","額外抽牌","戰鬥開始時"],
    openingEnergy:     ["aid","額外能量","戰鬥首回合"],
    turnHealLowest:    ["aid","最低生命治療","每回合開始時"],
    turnStressRelief:  ["aid","全隊壓力","每回合開始時"],
    turnHeal:          ["aid","治療","戰鬥未啟用"]
  };
  const effectOf = item => effects[item.effect] || ["aid","裝備效果",""];
  const firstHit = item => ["firstAttackBonus","firstAttackPierce"].includes(item?.effect);

  // The print atlas and the glyph atlas are both four columns wide.
  const prints = ["anti-materiel-rifle","gauss-pistol","infinite-desert-eagle","heaven-sword",
    "phase-cloak","jade-amulet","na-ring","book-of-the-dead",
    "incendiary-magazine","armor-piercing-core","tactical-battery","medical-nanites"];
  const symbols = ["target","person","stack","points","branch","open","all","attack",
    "shield","aid","sort","diamond","right","cycle","enter","check"];
  const pos = index => `${index%4 * 100/3}% ${Math.floor(index/4) * 100/3}%`;
  const glyph = name => `<i class="ak-symbol" style="--at:${pos(symbols.indexOf(name))}" aria-hidden="true"></i>`;
  const visibleWidth = text => [...String(text)].reduce((n,c)=>n+(/[ -~]/.test(c) ? .56 : 1),0);
  const size = (text, max) => Math.min(1,max/Math.max(visibleWidth(text),1)).toFixed(3);
  const shortName = name => {
    if (visibleWidth(name)<=5) return name;
    const first = name.split(/[·・]/)[0];
    return first.length<=5 ? first : first.slice(0,4)+"…";
  };
  const amount = (core,state,gear) => gear ? core.equipmentEffectAmount(state,gear.entry,gear.item.effect) : 0;

  function comparison(core, state, current, next) {
    const oldItem = current?.item, item = next.item;
    const old = amount(core,state,current), value = amount(core,state,next);
    const format = (key,n) => key === "turnHeal" ? "未啟用" : (key === "turnStressRelief" ? "−" : "+") + n;
    const row = gear => [effectOf(gear.item)[1], current === gear ? format(gear.item.effect,old) : "—",
      next === gear ? format(gear.item.effect,value) : "—"];
    if (firstHit(item) && (!oldItem || firstHit(oldItem))) {
      return [["額外傷害",oldItem ? "+"+old : "—","+"+value],
        ["穿透護甲",oldItem?.effect==="firstAttackPierce"?"有":"無",item.effect==="firstAttackPierce"?"有":"無"]];
    }
    if (oldItem?.effect === item.effect) return [[effectOf(item)[1],format(item.effect,old),format(item.effect,value)]];
    return current ? [row(current),row(next)] : [row(next)];
  }

  function create({core,data,audio,fx,escapeHtml:esc,equipmentArt,rarityLabel,face,assignGear,focus,leave,page,supply}) {
    const sources = new Map(data.equipmentSources.map(s=>[s.id,s.name]));
    let state, team, active, inventory, byId, owner, supports, firearmBond;
    let actor, support, chosen, category, order, resume;

    function reset() {
      support = -1;
      chosen = "";
      category = "all";
      order = "inventory";
      resume = null;
    }
    reset();

    function render(next, members, focusId) {
      state = next;
      team = [...members].sort((a,b)=>Number(!!b.active)-Number(!!a.active));
      active = new Set(core.getAliveActiveParty(state).map(member=>member.id));
      actor = team.find(m=>m.id===focusId) || team[0];
      if (!actor && support < 0) support = 0;
      supports = [0,1].map(i=>state.playerGrowth?.supportEquipmentIds?.[i] || "");
      owner = new Map();
      for (const m of team) {
        const id = state.equipped?.[m.id];
        if (id) owner.set(id,{id:m.id, name:m.name});
      }
      supports.forEach((id,i)=>{ if (id) owner.set(id,{id:`support:${i}`,name:`支援 ${i+1}`,support:true}); });
      inventory = [];
      for (const entry of state.equipmentInventory) {
        const item = core.equipmentById[entry.equipmentId];
        if (!item) continue;
        const source = sources.get(item.sourceId) || item.sourceName || "主神裝備";
        inventory.push({entry,item,source,uid:entry.instanceId,name:item.name+(entry.upgraded?"+":""),
          holder:owner.get(entry.instanceId),type:effectOf(item)[0]});
      }
      byId = new Map(inventory.map(g=>[g.uid,g]));
      firearmBond = core.getActiveBonds(state).filter(b=>b.effects?.firearmMultiplier>1)
        .sort((a,b)=>b.effects.firearmMultiplier-a.effects.firearmMultiplier)[0];
      return `<section class="equipment-console ak" data-armory aria-label="兵器庫">${content()}</section>`;
    }

    function filtered() {
      const list = inventory.filter(g=>category==="all" || g.type===category);
      if (order==="rarity") list.sort((a,b)=>ranks.indexOf(a.item.rarity)-ranks.indexOf(b.item.rarity));
      if (order==="source") list.sort((a,b)=>a.source.localeCompare(b.source,"zh-Hant"));
      if (order==="holder" || order==="free") list.sort((a,b)=>(Number(!!b.holder)-Number(!!a.holder))*(order==="holder"?1:-1));
      return list;
    }

    const dest = () => support < 0 ? actor.id : `support:${support}`;
    const wearer = () => support < 0 ? actor.name : `支援槽 ${support+1}`;
    const wearing = () => byId.get(support<0 ? state.equipped?.[actor.id] : supports[support]);

    function picture(gear,context) {
      let index = prints.indexOf(gear.item.id);
      if (context==="current" && index===1) index = 12;
      if (index===10 && (context==="current" || !gear.holder)) index = 13;
      // Only the selected rifle has a paper ground. For the unlabelled
      // variants of partially occluded prints, use the full catalogue art.
      if ((index===0 && context!=="selected") || ([4,5,6].includes(index) && (!gear.holder || context==="current"))) index = -1;
      if (index >= 0) return `<span class="ak-print" data-drag-art style="background-position:${pos(index)}" aria-hidden="true"></span>`;
      return `<img class="ak-cover" loading="lazy" draggable="false" src="${esc(equipmentArt(gear.item.id))}" alt="">`;
    }

    function portrait(id, eager=false) {
      const src = face(id);
      return `<img class="ak-face${src.includes("/lobby/")?" cutout":""}" src="${esc(src)}" ${eager?"":'loading="lazy"'} draggable="false" alt="">`;
    }

    function header() {
      const points = Number(state.rewardPoints||0).toLocaleString("en-US");
      return `<header class="ak-head">
        <button class="ak-back-top" data-back aria-label="返回大廳">${glyph("right")}</button>
        <nav aria-label="角色整備分類">${[["members","隊員強化"],["gear","裝備調配"],["bonds","上陣羈絆"]].map(([id,label])=>
          `<button data-roster-page="${id}" aria-pressed="${id==="gear"}"><span>${label}</span></button>`).join("")}</nav>
        <div class="ak-funds">
          <span title="獎勵點" aria-label="獎勵點 ${points}" style="--fit:${size(points,3.4)}">${glyph("points")}${points}</span>
          <span title="支線劇情" aria-label="支線劇情 ${state.sideStories}" style="--fit:${size(state.sideStories,1.2)}">${glyph("branch")}${Number(state.sideStories||0)}</span>
        </div>
        <button data-supply><span>兌換裝備</span>${glyph("open")}</button>
      </header>`;
    }

    function hero() {
      const equipped = actor && byId.get(state.equipped?.[actor.id]);
      const name = actor?.name || "隊長支援", role = actor?.role || "";
      const long = visibleWidth(name)>4;
      return `<section class="ak-hero" aria-label="隊員">
        <div class="ak-art" aria-hidden="true">
          <div class="ak-world">${portrait(actor?.id || "player-avatar",true)}</div>
          <div class="ak-ink"></div>
        </div>
        <h2><img src="./src/assets/lobby/armory-title.webp" draggable="false" alt="兵器庫"></h2>
        <div class="ak-id${long?" ak-long":""}">
          <strong style="--fit:${size(name,long?7.4:2.3)}">${esc(name)}</strong>
          ${actor?`<span style="--fit:${size(role,7)}">${glyph("target")}${esc(role)}</span>`:""}
          ${team.length>6?`<select aria-label="跳至隊員" data-jump>${team.map(m=>{
            const gear=byId.get(state.equipped?.[m.id]);
            return `<option value="${esc(m.id)}" ${actor===m?"selected":""}>${esc(m.name)} · ${active.has(m.id)?"出戰":"候補"} · ${esc(gear?.name || "未裝備")}</option>`;
          }).join("")}</select>`:""}
        </div>
        ${actor ? `<div class="ak-loadout">
          ${equipped ? `<button class="ak-current" data-inspect="${esc(equipped.uid)}" title="查看${esc(equipped.name)}">
            <span class="ak-small ${equipped.item.rarity}">${picture(equipped,"current")}</span>
            <span><small>已裝備</small><b style="--fit:${size(equipped.name,10)}">${esc(equipped.name)}</b></span>
          </button>
          <button data-remove="${esc(equipped.uid)}" aria-label="卸下${esc(equipped.name)}">卸下</button>` :
          `<div class="ak-current"><span class="ak-small ak-vacant">${glyph("aid")}</span><span><small>${active.has(actor.id)?"出戰中":"候補"}</small><b>未裝備</b></span></div>`}
        </div>` : `<p class="ak-alone">隊員尚未集結，可先配置兩件支援裝備。</p>`}
        <div class="ak-team" aria-label="選擇隊員">
        ${team.map(m=>{
          const selected = m===actor && support<0, label=shortName(m.name);
          return `<button class="ak-member" data-holder="${esc(m.id)}" data-current="${esc(state.equipped?.[m.id]||"")}" data-label="${esc(m.name)}"
             aria-label="${esc(m.name)}，${active.has(m.id)?"出戰中":"候補"}" aria-pressed="${selected}" title="${esc(m.name)} · ${active.has(m.id)?"出戰中":"候補"}">
             <span>${portrait(m.id)}<b style="--fit:${size(label,4.2)}">${esc(label)}</b></span>
             ${active.has(m.id)?"":'<small>候</small>'}
          </button>`;
        }).join("")}
        </div>
      </section>`;
    }

    function toolbar() {
      return `<div class="ak-tools" role="group" aria-label="篩選裝備">
        ${filters.map(([id,label])=>`<button data-filter="${id}" aria-pressed="${id===category}">${glyph(id)}<span>${label}</span></button>`).join("")}
        <label class="ak-sort${order==="inventory"?"":" sorted"}" title="排序 · ${ordering.find(s=>s[0]===order)[1]}">
          ${glyph("sort")}<select aria-label="裝備排序" data-sort>${ordering.map(([id,label])=>
            `<option value="${id}" ${id===order?"selected":""}>${label}</option>`).join("")}</select>
        </label>
      </div>`;
    }

    function tile(gear) {
      const {uid,item,name,holder} = gear;
      const label = name+" · "+rarityLabel(item.rarity)+" · "+(holder?.name||"未裝備");
      return `<button class="ak-tile ${item.rarity}" data-gear="${esc(uid)}" data-name="${esc(name)}" data-tap-gear
        aria-pressed="${uid===chosen}" aria-label="${esc(label)}" title="${esc(label)}">${tileFace(gear)}</button>`;
    }

    function tileFace(gear) {
      const {uid,holder,entry} = gear, selected = uid===chosen;
      const tag = holder && shortName(holder.name);
      return `<span class="ak-frame"><span class="ak-cell">
          ${picture(gear,selected?"selected":"shelf")}
          <span class="ak-corner">${selected?glyph("target"):""}</span>
          ${entry.upgraded?'<b class="ak-plus">+</b>':""}
          ${holder?`<span class="ak-tag${holder.id===dest()?" mine":""}" style="--fit:${size(tag,4.5)}">
            ${glyph(holder.support?"stack":"person")}${esc(tag)}</span>`:""}
        </span></span>`;
    }

    function shelf(list) {
      if (!list.length) return `<div class="ak-empty">${empty()}</div>`;
      // The background is decorative, never an inventory limit or a drop target.
      const blank='<span class="ak-space" aria-hidden="true"></span>';
      return `<div class="ak-grid">${list.map(tile).join("")}${blank.repeat(Math.max(0,12-list.length))}</div>`;
    }

    function empty() {
      return inventory.length ? `<b>此分類暫無裝備</b><button data-filter="all">顯示全部</button>` :
        `<b>還沒有裝備</b><span>從劇本帶回戰利品，或到商店兌換。</span><button data-supply>兌換裝備 ${glyph("open")}</button>`;
    }

    function supportSlots() {
      return `<section class="ak-support" aria-label="隊長支援">
        <h3><span>隊長支援</span><b>${supports.filter(Boolean).length} / 2</b><small>已裝備 ${owner.size} / ${inventory.length}</small></h3>
        <div>${supports.map((id,i)=>{
          const gear=byId.get(id), label=`支援槽 ${i+1}`;
          return `<div class="ak-slot">
            <button data-holder="support:${i}" data-label="${label}" data-current="${esc(id)}" aria-pressed="${support===i}">
              ${gear?`<span class="ak-small ${gear.item.rarity}">${picture(gear,"current")}</span>`:glyph("aid")}
              <span><small>${label}</small><b style="--fit:${size(gear?.name || "",7)}">${gear?esc(gear.name):"未裝備"}</b></span>
            </button>
            ${gear && support===i ? `<button data-remove="${esc(id)}" aria-label="卸下${label}裝備">卸下</button>`:""}
          </div>`;
        }).join("")}</div>
      </section>`;
    }

    function bonus(current,gear) {
      const hasGun = gear.item.weaponClass==="firearm" || current?.item.weaponClass==="firearm";
      const transfer = gear.holder && gear.holder.id!==dest();
      if (transfer) {
        const holder=gear.holder.support ? gear.holder.name.replace("支援","支援槽") : gear.holder.name;
        const boost=firearmBond && hasGun ? ` · 槍械 ×${firearmBond.effects.firearmMultiplier}` : "";
        return `<span class="ak-note">${glyph("cycle")}將從${esc(holder)}卸下此裝備${boost}</span>`;
      }
      if (support<0 && !active.has(actor.id)) return `<span class="ak-note">${glyph("person")}隊員出戰並存活時，裝備才會生效</span>`;
      if (firearmBond && hasGun) {
        const bond = firearmBond;
        const names = [...(bond.anyMembers||[]).filter(id=>active.has(id)).slice(0,1),...bond.members].filter(id=>active.has(id));
        return `<div class="ak-bond">
          <span>${names.slice(0,2).map(id=>`<i>${portrait(id)}</i>`).join("")}</span>
          <strong>${esc(bond.name)}</strong><small>已計入槍械加成</small><b>×${bond.effects.firearmMultiplier}</b>
        </div>`;
      }
      const text = gear.item.effect==="turnHeal" ? "此治療效果尚未在戰鬥中啟用" :
        support>=0 ? "隊長支援不佔出戰名額" : gear.entry.upgraded ? "已計入裝備強化" : "裝備效果由出戰小隊共享";
      return `<span class="ak-note">${glyph("stack")}${text}</span>`;
    }

    function details(gear) {
      if (!gear) return `<section class="ak-detail ak-empty-detail">
        <img src="./src/assets/generated/reward-salvage-cache.webp" alt="">
        <h3>${inventory.length?"未選擇裝備":"尚無裝備"}</h3>
        <p>${inventory.length?"切換分類，查看可用裝備。":"取得裝備後，可在這裏比較效果。"}</p>
      </section>`;
      const {item,holder,source,name}=gear;
      const current=wearing(), same=current===gear;
      const kind = item.weaponClass==="firearm" ? "槍械" : filters.find(([id])=>id===gear.type)[1];
      const trigger=effectOf(item)[2];
      const label= same ? "已裝備" : support>=0 ? `放入${wearer()}` : `替${wearer()}${current?"換裝":"裝備"}`;
      const rows=comparison(core,state,current,gear);
      const from = current?.name || "未裝備";
      const status=holder ? (same?"已裝備":holder.name+"裝備中") : "未裝備";
      const sourceLabel=source.replace(/^C病毒/,"C 病毒");
      return `<section class="ak-detail ${item.rarity}" aria-label="裝備詳情">
        <div class="ak-meta">
          <strong>${glyph("diamond")}${esc(rarityLabel(item.rarity))}</strong>
          <span style="--fit:${size(sourceLabel,8)}">${kind}<i></i>${esc(sourceLabel)}</span><small>${esc(status)}</small>
        </div>
        <h3 style="--fit:${size(name,8.4)}">${esc(name)}</h3>
        <div class="ak-illustration${item.id==="anti-materiel-rifle"?" rifle":""}">
          <img draggable="false" alt="" src="${item.id==="anti-materiel-rifle"?"./src/assets/lobby/armory-rifle.webp":esc(equipmentArt(item.id))}">
        </div>
        <div class="ak-compare${same?" ak-worn":""}">
          <h4><span>${same?"裝備效果":"換裝比較"}</span><small>${trigger}</small></h4>
          ${same?"":`<div class="ak-columns"><span style="--fit:${size(from,6)}" title="${esc(from)}">${esc(from)}</span><span>${current?"換裝後":"裝備後"}</span></div>`}
          <div class="ak-values">${rows.map(([key,before,after])=>`<div class="ak-stat ${/^[+−]/.test(after)?"numeric":""}">
            <span>${key}</span>${same?"":`<b>${before}</b>${glyph("right")}`}<strong>${after}</strong>
          </div>`).join("")}</div>
        </div>
        <div class="ak-context">${bonus(current,gear)}</div>
        <button class="ak-confirm" data-confirm ${same?"disabled":""} aria-label="${esc(label)}，${esc(name)}">
          ${glyph(same?"check":"cycle")}<span style="--fit:${size(label,8)}">${esc(label)}</span>${glyph("enter")}
        </button>
      </section>`;
    }

    function content() {
      const list = filtered();
      if (!list.some(g=>g.uid===chosen)) {
        // Prefer a free item on entry without jumping past the first page.
        chosen = (list.slice(0,12).find(g=>!g.holder) || list[0])?.uid || "";
      }
      const selected=byId.get(chosen);
      return `${header()}${hero()}
        <section class="ak-stock" aria-label="裝備庫存">
          ${toolbar()}
          <div class="ak-scroll" aria-label="${list.length} 件裝備">${shelf(list)}</div>
          ${supportSlots()}
        </section>
        ${details(selected)}
        <footer class="ak-foot">
          <div><button data-step="-1" aria-label="上一位隊員" ${!team.length?"disabled":""}>Q</button>
            <button data-step="1" aria-label="下一位隊員" ${!team.length?"disabled":""}>E</button>切換隊員</div>
          <div>${glyph("stack")}已裝備 <b>${owner.size} / ${inventory.length}</b><span>將裝備拖到隊員或支援槽</span></div>
          <button data-back><kbd>ESC</kbd>返回</button>
        </footer>
        <span class="ak-announcement" role="status">${esc(wearer())}　${esc(selected?.name || "沒有可用裝備")}　${list.length} 件</span>`;
    }

    function scrollState(zone) {
      return {y:zone.querySelector(".ak-scroll").scrollTop,x:zone.querySelector(".ak-team").scrollLeft};
    }

    function reveal(rail,node) {
      if (!node) return;
      const rect = node.getBoundingClientRect(), box = rail.getBoundingClientRect();
      if (rect.left<box.left || rect.right>box.right) rail.scrollLeft += rect.left-box.left-(box.width-rect.width)/2;
      if (rect.top<box.top || rect.bottom>box.bottom) rail.scrollTop += rect.top-box.top-(box.height-rect.height)/2;
    }

    function bind(zone) {
      const rail=zone.querySelector(".ak-team"), shelf=zone.querySelector(".ak-scroll");
      const restore=resume;
      resume=null;
      if (restore) {
        shelf.scrollTop=restore.y;
        rail.scrollLeft=restore.x;
      }
      const member=rail.querySelector('[aria-pressed="true"]');
      const tile=shelf.querySelector('[aria-pressed="true"]');
      if (!restore || restore.member) reveal(rail,member);
      if (restore?.show) reveal(shelf,tile);
      if (restore?.focus) zone.querySelector(restore.focus)?.focus({preventScroll:true});
      const paint = options=>{
        resume={...scrollState(zone),...options};
        zone.innerHTML=content();
        bind(zone);
        audio?.play("card.turn",{gain:.6});
      };
      const select = id=>{
        if (id.startsWith("support:")) support = Number(id.slice(8));
        else {
          actor=team.find(m=>m.id===id);
          focus(actor.id);
          support=-1;
        }
      };
      function commit(id,to) {
        audio?.unlock?.();
        if (to) select(to);
        resume={...scrollState(zone),member:true,focus:to?'[data-holder][aria-pressed="true"]':'[data-gear][aria-pressed="true"]'};
        assignGear(id,to);
      }
      zone.querySelectorAll("[data-gear]").forEach(button=>{
        fx?.bindDrag(button, to=>{
          chosen=button.dataset.gear;
          commit(chosen,to);
        },()=>{},()=>{},button.dataset.name);
      });
      zone.querySelector("[data-sort]").onchange = event=>{
        order=event.target.value;
        paint({show:true,focus:"[data-sort]"});
      };
      const jump=zone.querySelector("[data-jump]");
      if (jump) {
        jump.onchange=()=>{
          select(jump.value);
          paint({member:true,focus:"[data-jump]"});
        };
        rail.addEventListener("wheel",event=>{
          if (event.ctrlKey || event.deltaX || !event.deltaY) return;
          rail.scrollLeft+=event.deltaY*(event.deltaMode===1?18:1);
          event.preventDefault();
        },{passive:false});
      }
      zone.onclick = event=>{
        const button=event.target.closest("button");
        if (!button || button.disabled) return;
        const d=button.dataset;
        if ("back" in d) return leave();
        if ("supply" in d) return supply();
        if (d.rosterPage && d.rosterPage!=="gear") return page(d.rosterPage);
        if (d.filter) {
          category=d.filter;
          chosen="";
          paint({y:0,focus:'.ak-tools [aria-pressed="true"]'});
        } else if (d.gear) {
          if (chosen===d.gear) return;
          // A preview only touches the two cards and the comparison. Keep
          // the rest of the inventory, portraits and drag handlers mounted.
          const previous=shelf.querySelector('[aria-pressed="true"]');
          chosen=d.gear;
          for (const el of [previous,button]) {
            el.setAttribute("aria-pressed",String(el===button));
            el.innerHTML=tileFace(byId.get(el.dataset.gear));
          }
          const selected=byId.get(chosen);
          zone.querySelector(".ak-detail").outerHTML=details(selected);
          zone.querySelector(".ak-announcement").textContent=wearer()+"　"+selected.name;
          reveal(shelf,button);
          audio?.play("card.turn",{gain:.6});
        } else if (d.inspect) {
          chosen=d.inspect;
          category="all";
          support=-1;
          paint({show:true,focus:'[data-gear][aria-pressed="true"]'});
        } else if (d.holder || d.step) {
          const index=team.indexOf(actor);
          const id=d.holder || team[(index+Number(d.step)+team.length)%team.length].id;
          select(id);
          paint({member:true,focus:'[data-holder][aria-pressed="true"]'});
        } else if (d.remove) commit(d.remove,"");
        else if ("confirm" in d && chosen) commit(chosen,dest());
      };
    }

    function shortcut(zone,key,target) {
      if (key==="q" || key==="e") {
        zone.querySelector(`[data-step="${key==="q"?-1:1}"]`)?.click();
        return true;
      }
      if (key==="enter" && (!target.closest("button") || target.matches('[data-gear][aria-pressed="true"],[data-holder][aria-pressed="true"]'))) {
        zone.querySelector("[data-confirm]:enabled")?.click();
        return true;
      }
      return false;
    }

    return {reset,render,bind,shortcut};
  }

  global.MainGodArmory={create};
})(globalThis);
