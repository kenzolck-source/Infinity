(function(global) {
  "use strict";

  const colours = ["#ff927a","#83e6b0","#cebaff","#f2c47f","#8cdafd","#abdb75","#ff994d","#a9c3ff","#66dfca","#e0a2e3"];
  const portraitIds = new Set(["zheng-zha","chu-xuan","zero","zhan-lan","zhang-heng","zhao-yingkong"]);
  const h = text=>String(text ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const point = (angle,radius)=>{
    const a = angle*Math.PI/180;
    return [550+Math.sin(a)*radius,550-Math.cos(a)*radius].map(n=>Number(n.toFixed(2)));
  };
  const at = ([x,y])=>"--x:"+(x/11).toFixed(3)+"%;--y:"+(y/11).toFixed(3)+"%";
  const iris = (n,r,d=0)=> Array.from({length:n},(_,i)=>point(i*(360/n)+d,r).join(",")).join(" ");
  const node = (group,i)=>{
    const r = [150,211,211,275,275,340,340,405,405,459][i];
    const a = [0,-9,9,-11,11,-8,8,-6,6,0][i];
    return point(group*36+a,r);
  };
  // Same ten points in each sector. Each branch follows the corresponding
  // pair of stars down the two sides of the arc, ending at its secret.
  function brass() {
    let paths = "";
    for(let g=0;g<10;g++) {
      const p=i=>node(g,i).join(" ");
      const chain = (a,b,c,d)=>"M"+p(0)+" L"+[a,b,c,d,9].map(p).join(" ");
      paths+=`<g data-arm="${g}" style="--ray:${colours[g]}">
        <path d="M${point(g*36,90).join(" ")} L${p(0)} ${chain(1,3,5,7)} ${chain(2,4,6,8)}"/>
        <path stroke-dasharray="2 4" d="M${p(1)} L${p(2)} M${p(5)} L${p(6)}"/>
        <g transform="rotate(${g*36} 550 550)" stroke-width="1">
          <path d="M421 156 Q520 171 550 300 Q580 171 679 156 M434 187 Q550 48 666 187 M463 284 V268 M637 284 V268"/>
          <path d="M550 65 560 51 550 37 540 51Z" fill="currentColor"/>
        </g></g>`;
    }
    return `<svg viewBox="0 0 1100 1100" fill="none" stroke="currentColor" aria-hidden="true" class="sky-orbits">
      <circle cx="550" cy="550" r="485"/>
      <circle cx="550" cy="550" r="491" stroke-dasharray="1 7" stroke-width="7"/>
      <circle cx="550" cy="550" r="465" stroke-width=".9"/>
      <circle cx="550" cy="550" r="401" stroke-dasharray="1 9" stroke-width="3"/>
      <circle cx="550" cy="550" r="275" stroke-dasharray="2 6" stroke-width="2"/>
      <circle cx="550" cy="550" r="120"/>
      <polygon points="${iris(10,420,18)}" opacity=".55"/>
      <polygon points="${iris(10,305)}" opacity=".36"/>
      <g stroke-width="2">${paths}</g></svg>`;
  }

  function open(root,state,onPick,art,pick={}) {
    const stars = global.MainGodFusion;
    const cap = global.MainGodCaptain;
    const core = global.MainGodCore;
    if (!stars?.list.length || document.querySelector("dialog.fusion-atlas[open]")) return;
    const found = new Set(state.playerGrowth?.captain?.discovered || []);
    const reveals = new Set();
    const owned = new Set(state.equipmentInventory.map(t=>t.equipmentId));
    const mutations = new Set(state.playerGrowth?.mutations);
    const family = [...new Set(stars.list.map(r=>r.family))];
    const entries = stars.list.map((r,i)=>{
      const gear=state.equipmentInventory.find(t=>t.equipmentId===r.gearType && state.playerGrowth?.supportEquipmentIds?.includes(t.instanceId))
        ||state.equipmentInventory.find(t=>t.equipmentId===r.gearType);
      const upgraded=!!gear?.upgraded;
      const d=cap.describe(state,{...r,upgraded,personalityId:pick.personalityId || cap.origin(state)?.id || "calm"});
      const ok=[cap.known(state,r.mentorId),mutations.has(r.mutationId),owned.has(r.gearType)];
      const tags = d.mutation.requiredTags.map(key=>core.customTagsById[key].name);
      const picture = r.mentorId==="zhang-jie" ? "./src/assets/lobby/zhang-jie-train.webp"
        : portraitIds.has(r.mentorId) ? "./src/assets/lobby/"+r.mentorId+".webp" : art.characterArt(r.mentorId);
      const labels=[d.mentorName,d.mutation.name,d.gearName];
      const search=[r.name,...labels,...tags,d.skill.category,d.recipe.trigger,r.text].join(" ").toLowerCase();
      return {r,i,g:family.indexOf(r.family),d,ok,ready:ok.every(Boolean),tags,picture,labels,search,upgraded};
    });
    const secret=t=>t.r.secret&&!found.has(t.r.id)&&!reveals.has(t.r.id);
    const title=t=>secret(t)?"隱藏星":t.r.name;
    const initial=stars.match(pick)?.id || state.playerGrowth?.captain?.trackingStar;
    let selected=entries.find(t=>t.r.id===initial) || entries[0];
    let mode=global.matchMedia("(max-width: 860px), (max-height: 575px)").matches ? "list" : "sky";
    let filter="all", group=-1, query="", hits=entries, lastListY=0;
    const ui = document.createElement("dialog");
    ui.className="fusion-atlas";
    ui.setAttribute("aria-labelledby","sky-title");
    const cue=()=>global.MainGodAudio?.play("card.pick",{gain:.4});
    const q=s=>ui.querySelector(s);
    const all=s=>[...ui.querySelectorAll(s)];
    ui.innerHTML=`<header class="sky-bar">
      <button type="button" class="sky-back" data-sky="back" aria-label="返回隊長強化">‹ <span>返回</span></button>
      <h2 id="sky-title">融合星圖</h2>
      <span class="sky-progress">已發現 <b>${found.size}</b> / ${entries.length}</span>
      <div class="sky-mode">${[["sky","星盤"],["list","目錄"]].map(([s,t])=>`<button type="button" data-view="${s}">${t}</button>`).join("")}</div>
    </header>
    <section class="sky-stage">
      <div class="sky-tools" role="search">
        <label><svg viewBox="0 0 20 20" width="18" stroke="currentColor" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m12 12 6 6" stroke-width="2"/></svg><input type="search" maxlength="60" autocomplete="off" placeholder="導師、變異、裝備或效果" aria-label="搜尋融合配方"></label>
        <select aria-label="星系" data-family><option value="-1">星系</option>${family.map((title,i)=>`<option value="${i}">${h(title)}</option>`).join("")}</select>
        <select aria-label="收集狀態" data-filter><option value="all">全部</option><option value="ready">齊全</option><option value="found">已發現</option><option value="new">未發現</option><option value="hidden">彩蛋</option></select>
      </div>
      <div class="sky-window">
        <div class="sky-disc">
          ${brass()}
          <div class="sky-core"><b>${found.size}</b><span>／ ${entries.length}</span></div>
          ${family.map((name,g)=>`<button class="sky-family" style="${at(point(g*36,516))};--ray:${colours[g]}" data-sector="${g}" aria-label="篩選${name}">${h(name)}</button>`).join("")}
          ${entries.map(t=>`<button class="sky-node" style="${at(node(t.g,t.i%10))};--ray:${colours[t.g]}" type="button" data-node="${t.r.id}"></button>`).join("")}
        </div>
        <div class="sky-list" aria-label="配方目錄"></div>
        <div class="sky-empty" hidden><strong>這片星域還沒亮起</strong><p></p><button data-sky="clear">查看全部配方</button></div>
      </div>
      <div class="sky-legends"><span data-total aria-live="polite"></span><span><i>✦</i> 已發現</span><span><i>◆</i> 材料齊全</span><span><i>？</i> 彩蛋</span></div>
    </section>
    <aside class="sky-info"></aside>`;
    const list=q(".sky-list"), info=q(".sky-info"), orbit=q(".sky-disc"), search=q("input");
    const dots=all("[data-node]");
    function summary(t) {
      return t.r.id+" "+t.r.family+" · "+title(t)+(found.has(t.r.id)?" 已發現":t.ready&&!secret(t)?" 材料齊全":"");
    }
    function describeStar(t) {
      const {r,d}=t;
      const hidden=secret(t);
      const discovered=found.has(r.id);
      const badge=hidden ? "線索" : discovered ? "已發現" : r.secret ? "隱藏配方" : "傳奇異化";
      const key=d.mutation.art?.match(/generated\/(.+)\.(?:webp|png)$/)?.[1];
      const srcs=[t.picture,(key&&global.MainGodArt?.path(key))||d.mutation.art,art.equipmentArt(r.gearType)];
      const ingredients=["傳授","變異","裝備"];
      info.style.setProperty("--ray",colours[t.g]);
      info.dataset.star=r.id;
      info.innerHTML=`<div class="sky-art ${hidden?"sealed":"sky-print"}">${hidden ?
         '<span aria-hidden="true" class="sky-seal">?</span>' : `<img src="${h(art.signatureArt(d.mentor.signatureCardId))}" alt="">
          <button class="sky-card" data-sky="inspect" aria-label="放大牌面，${h(title(t))}">${global.MainGodLegend.print(d,art,{upgraded:t.upgraded})}</button>`}
        <div class="sky-headline">
          <div class="sky-number"><b>${h(r.family)}</b>　✦ ${r.id} <span>${badge}</span></div>
          <h3 aria-live="polite">${h(title(t))}</h3>
          ${hidden?"":`<div class="sky-lineage">${h(d.mentorName)} ・ ${h(d.technique)}</div>
            <button class="sky-enlarge" data-sky="inspect" type="button">放大牌面 ＋</button>`}
        </div>
      </div>
      <div class="sky-scroll" tabindex="0">
        ${hidden?`<blockquote>${h(r.hint)}</blockquote><p>正式遠征打出這張傳奇牌，星圖就會留下紀錄。揭開線索或試打都不會計入收集。</p>`:
        `<p class="sky-trigger"><b>觸發</b> ${h(d.recipe.trigger)}，再出性格牌。</p>
        <p class="sky-mechanic">${h(r.text)}</p>
        <div class="sky-parts">${t.labels.map((label,i)=>`
          <div><img alt="" src="${h(srcs[i])}"><div><small>${ingredients[i]}</small><b>${h(label)}</b></div>
          <span class="${t.ok[i]?"owned":""}">${t.ok[i]?["已學會","已啟用","持有"][i]:["未傳授","未啟用","未持有"][i]}</span></div>`).join("")}</div>
        <p class="sky-genes">變異條件　${t.tags.map(h).join(" ＋ ")}</p>
        <blockquote>${h(r.hint)}</blockquote>`}
      </div>
      <div class="sky-cta">${hidden?
        '<button type="button" data-sky="reveal" class="sky-prime">揭開這個彩蛋</button>':
        '<button type="button" data-sky="pick">查看配置</button><button class="sky-prime" type="button" data-sky="try">借牌試打　›</button>'}
      </div>`;
    }
    function mark() {
      const selectedId=selected?.r.id;
      for (const node of all("[data-node],[data-row]")) {
        const on=(node.dataset.node || node.dataset.row)===selectedId;
        node.setAttribute("aria-pressed",String(on));
        if (node.dataset.node) node.tabIndex=on?0:-1;
      }
      for (const el of all("[data-arm]")) el.classList.toggle("lit",Boolean(selected && Number(el.dataset.arm)===selected.g));
      info.hidden=!selected;
      if (selected) describeStar(selected);
      else {info.replaceChildren();delete info.dataset.star}
    }
    function paint(reset=false) {
      const term=query.trim().toLowerCase();
      hits=entries.filter(t=>{
        if (group>=0&&t.g!==group) return false;
        const {id,hint,family}=t.r;
        if (term && ![id,hint,family,title(t),secret(t)?"":t.search].join(" ").includes(term)) return false;
        if (filter==="ready") return !secret(t)&&t.ready;
        if (filter==="hidden") return t.r.secret;
        if (filter==="found") return found.has(id);
        if (filter==="new") return !found.has(id);
        return true;
      });
      if (!hits.includes(selected)) selected=hits[0];
      ui.dataset.view=mode;
      ui.classList.toggle("no-hits",!hits.length);
      q("[data-total]").textContent=hits.length+" 種融合";
      q(".sky-empty").hidden=Boolean(hits.length);
      q(".sky-empty p").textContent=term?"沒有相符的配方。":filter==="found"?"正式出戰，打出傳奇牌後會留下紀錄。":"未有相符配方，仍可借牌試打。";
      for (const el of all("[data-view]")) el.setAttribute("aria-pressed",String(el.dataset.view===mode));
      for (const el of all("[data-sector]")) el.setAttribute("aria-pressed",String(Number(el.dataset.sector)===group));
      const visible=new Set(hits);
      if (mode==="sky") {
        list.hidden=true; orbit.hidden=false;
        entries.forEach((t,i)=>{
          const el=dots[i], hidden=secret(t), known=found.has(t.r.id);
          el.disabled=!visible.has(t);
          el.setAttribute("aria-label",summary(t));
          el.title=summary(t);
          el.classList.toggle("known",known);
          el.classList.toggle("ready",t.ready&&!hidden);
          el.classList.toggle("secret",hidden);
          if (el.dataset.paint!==String(hidden)) {
            el.innerHTML=hidden?'<span>?</span>':'<img src="'+h(t.picture)+'" alt="">';
            el.dataset.paint=String(hidden);
          }
        });
      } else {
        orbit.hidden=true; list.hidden=false;
        list.innerHTML=hits.map(t=>`<button type="button" style="--ray:${colours[t.g]}" data-row="${t.r.id}" aria-label="${h(summary(t))}">
          ${secret(t)?'<i>?</i>':'<img loading="lazy" alt="" src="'+h(t.picture)+'">'}
          <span><small>${h(t.r.family)} · ${t.r.id}</small><strong>${h(title(t))}</strong></span>
          <b>${found.has(t.r.id)?"✦":!secret(t)&&t.ready?"◆":""}</b>
        </button>`).join("");
        list.scrollTop=reset?0:lastListY;
        if(!reset && selected && !lastListY) list.querySelector('[data-row="'+selected.r.id+'"]')?.scrollIntoView({block:"nearest"});
      }
      mark();
    }
    function choose(t,focus) {
      if (!t) return;
      selected=t;
      cue();mark();
      if (focus) q((mode==="sky"?"[data-node":"[data-row")+'="'+t.r.id+'"]')?.focus();
    }
    function groupBy(g) {
      group=g;
      q("[data-family]").value=String(g);
      if (g>=0) selected=entries.find(t=>t.g===g);
      paint(true);
    }
    search.oninput=()=>{query=search.value;paint(true)};
    q("[data-family]").onchange=e=>groupBy(Number(e.target.value));
    q("[data-filter]").onchange=e=>{filter=e.target.value;paint(true)};
    list.onscroll=()=>{ if(!list.hidden) lastListY=list.scrollTop };
    ui.onclose=()=>ui.remove();
    ui.addEventListener("keydown",e=>{
      e.stopPropagation();
      if (!e.target.matches("[data-node],[data-row]")||!hits.length) return;
      const direction={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      if (!direction) return;
      e.preventDefault();
      const from=hits.findIndex(t=>t.r.id===(e.target.dataset.node||e.target.dataset.row));
      choose(hits[(from+direction+hits.length)%hits.length],true);
    });
    ui.onclick=event=>{
      const button=event.target.closest("button");
      if (!button || button.disabled) return;
      const {view,sky,node,row,sector}=button.dataset;
      if (node || row) return choose(hits.find(t=>t.r.id===(node||row)));
      if (view) { mode=view; lastListY=0; paint();return }
      if (sector!==undefined) {
        if(orbit.clientWidth<575) mode="list";
        return groupBy(Number(sector)===group?-1:Number(sector));
      }
      if (sky==="back") return ui.close();
      if (sky==="clear") {
        query=search.value="";
        filter=q("[data-filter]").value="all";
        return groupBy(-1);
      }
      if (!selected) return;
      if (sky==="inspect" && !secret(selected)) return global.MainGodLegend.inspect(selected.d,art,2,selected.upgraded);
      if (sky==="reveal") {
        reveals.add(selected.r.id);cue();paint();
        q('[data-sky="try"]')?.focus({preventScroll:true});
        return;
      }
      if ((sky==="pick"||sky==="try") && !secret(selected)) {
        ui.close();
        onPick(selected.r);
        if (sky==="try") root.querySelector('[data-cap-open="trial"]')?.click();
      }
    };
    global.MainGodLegend.bind(ui);
    document.body.append(ui);
    ui.showModal();
    paint();
  }
  global.MainGodAtlas={open};
})(globalThis);
