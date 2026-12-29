// Shared foil artwork and inspection for the captain and fusion atlas.
(function(global) {
  "use strict";

  const h = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const scenes = {
    "zheng-zha":"25% 12%,33% 3%,44% .9%,52% 1.5%,54% 0,55% 2%,57% 1%,57% 3%,61% 3%,59% 4%,62% 5%,60% 5%,62% 7%,62% 12%",
    "zhan-lan":"25% 12%,33% 7%,44% 4%,53% .5%,63% .5%,71% 5%,74% 12%",
    "zero":"23% 12%,24% 5%,29% 3%,43% 0,49% 1%,55% 4%,58% 12%",
    "zhang-heng":"18% 12%,20% 6%,27% 3%,42% 1%,45% 0%,52% 1%,53% 0%,53% 2%,57% 1%,56% 4%,60% 5%,58% 6%,58% 12%",
    "zhao-yingkong":"21% 12%,32% 7%,41% 6%,51% 7%,67% 12%",
    "chu-xuan":"18% 12%,17% 5%,22% 3%,37% 0%,56% 0%,62% 4%,65% 12%"
  };
  // Individual dies for each of the ten star families. Artwork stays in the game's asset cache.
  const dies = {
    血債:["#ff553d","M0 -13C-2 -8 -9 -3 -9 3A9 9 0 1 0 9 3Q8 -3 0 -13ZM-5 2Q-5 7 0 8"],
    共生:["#52e8cc","M0 10Q-12 7 -10 -7Q2 -4 0 10Q12 7 10 -7Q-2 -4 0 10M-5 -7L0 -13L5 -7"],
    鏡界:["#b39aff","M0 -12L8 0L0 12L-8 0ZM0 -7V7M-8 -8L-13 0L-8 8M8 -8L13 0L8 8"],
    時隙:["#6bd6ff","M-10 -11H10M-10 11H10M-7 -11C-7 2 7 -2 7 11H-7C-7 -2 7 2 7 -11ZM-4 -6H4"],
    狙界:["#ffb557","M0 -14V-5M0 5V14M-14 0H-5M5 0H14M9 0A9 9 0 1 1 -9 0A9 9 0 1 1 9 0ZM-1 0H1"],
    箭陣:["#7bf79f","M0 12V-12L6 -2L0 -5L-6 -2L0 -12M-5 1L0 5L5 1M-10 4L0 10L10 4"],
    焚城:["#ff7737","M-4 11Q-13 6 -9 -3L-5 1Q-8 -5 1 -13Q0 -7 5 -3L8 -7Q14 6 4 11Q6 5 1 1Q-5 6 -4 11Z"],
    鐵壁:["#9cbeff","M0 -11L11 -7L9 5L0 12L-9 5L-11 -7ZM0 -7V7M-6 -4L0 -1L6 -4"],
    禁令:["#e576bc","M-8 -2H8V10H-8ZM-5 -2V-6A5 5 0 0 1 5 -6V-2M0 2V6M-12 8L-9 5M8 -4L12 -8"],
    契約:["#f3d767","M-10 10L7 -12L12 -7L-10 10ZM-11 -8H-2M-11 -3H-5M-3 10H11"]
  };
  const silver = ["#6edfff","M-12 5L-5 -5L0 0L5 -5L12 5ZM0 0V-11M-4 9H4"];
  const gold = ["#ffb051","M0 -13L4 -4L12 0L4 4L0 13L-4 4L-12 0L-4 -4Z"];
  let serial=0;

  function frame(tier,die) {
    const key="ly"+(++serial);
    const metal=tier===2 ? ["#965516","#ffe496","#fffcea","#ca8023"] : ["#405a86","#bde7fc","#f7ffff","#78adcd"];
    const line="url(#"+key+"f)";
    const gem="url(#"+key+"j)";
    const corners=[[0,0,1,1],[300,0,-1,1],[0,438,1,-1],[300,438,-1,-1]];
    return `<svg class="ly-edge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 430" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${key}f" x2="1" y2=".55">
          ${[1,2,3,0,2,1,0,1,2,3,1].map((index,i)=>`<stop offset="${i/10}" stop-color="${metal[index]}"/>`).join("")}
        </linearGradient>
        <radialGradient id="${key}j" cx=".35" cy=".16" r=".87">
          <stop stop-color="#fff"/><stop offset=".26" stop-color="${die[0]}"/><stop offset=".85" stop-color="#0b0e1c"/><stop offset="1" stop-color="${die[0]}"/>
        </radialGradient>
        <g id="${key}c" stroke-linejoin="round">
          <path stroke="#150e12" stroke-width="1.3" fill="${line}" fill-rule="evenodd" d="M7 53L13 41L38 27L108 27L95 31L104 34Q67 32 54 43C33 61 32 46 27 60L14 119L12 99L6 109L10 69L5 74ZM22 51L45 32L64 33Q41 38 38 50Z"/>
          <path fill="none" stroke="${line}" stroke-width="2.1" d="M13 99Q17 61 41 59C50 58 55 43 45 42C39 42 39 48 42 49M29 55C52 29 69 52 75 33M16 57Q39 55 23 82"/>
          <path fill="${line}" d="M29 64Q27 74 19 79L22 68ZM60 43Q66 46 73 39L70 46L60 47L48 55ZM28 95L23 87L25 80L28 87ZM18 113L20 100L21 106ZM80 36L87 33L93 36L86 37Z"/>
          <path stroke="${line}" stroke-width="1.6" fill="${gem}" d="M10 76L6 58L12 43L16 59Z"/>
        </g>
      </defs>
      <g stroke="${line}" fill="none">
        <rect x="9" y="27" width="282" height="384" rx="19" stroke="#090c16" stroke-width="7"/>
        <rect x="9" y="27" width="282" height="384" rx="19" stroke-width="4"/>
        <path d="M14 62L47 32H253L286 62V376L253 406H47L14 376Z" stroke-width=".9"/>
        <path d="M11 100V336M289 100V336" stroke-width="3.8" stroke-dasharray="1 5" opacity=".63"/>
      </g>
      ${corners.map(([x,y,a,b])=>`<use href="#${key}c" transform="translate(${x} ${y}) scale(${a} ${b})"/>`).join("")}
      <path d="M14 307L101 313L127 302H173L199 313L286 307M24 367L111 365L150 370L189 365L276 367" stroke="${line}" stroke-width="1.2" fill="none"/>
      <path d="M13 297L35 306L110 310L103 314L26 311ZM287 297L265 306L190 310L197 314L274 311Z" fill="${line}"/>
      <g transform="translate(150 404)">
        <path fill="${line}" fill-rule="evenodd" d="M-69 -4L-44 -8L-14 -6L0 -21L14 -6L44 -8L69 -4L31 2L46 8L16 5L0 21L-16 5L-46 8L-31 2ZM-26 -4L-42 -4L-34 -1ZM26 -4L42 -4L34 -1Z"/>
        <path stroke="#fffcd3" stroke-width="1.2" fill="${gem}" d="M0 -14L11 0L0 16L-11 0Z"/>
      </g>
      <g transform="translate(40 49)">
        <path fill="${line}" stroke="#1e1421" d="M-35 0L-28 -14L-27 -29L-14 -28L0 -34L14 -28L27 -29L28 -14L35 0L28 14L27 29L14 28L0 38L-14 28L-27 29L-28 14Z"/>
        <circle r="29" fill="${gem}" stroke="#21161b" stroke-width="2"/><circle r="25.5" fill="#021026" fill-opacity=".33" stroke="${line}"/>
      </g>
      <g transform="translate(259 47)">
        <path fill="#111326" stroke="${line}" stroke-width="3" d="M0 -28L25 -9L19 11L0 28L-19 11L-25 -9Z"/>
        <circle r="18.5" fill="${gem}" stroke="${line}"/><circle r="17" fill="#090a19" opacity=".44"/>
        <path d="${die[1]}" stroke="#fff9ce" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  function face(d,tier,upgraded=false) {
    if (!tier) return d.base;
    return global.MainGodCaptain.evolve(d.base,{mentorId:d.mentor.id,mastered:d.mastered,
      legend:tier===2,mutationId:d.mutation.id,gearType:d.gear.id,upgraded});
  }

  function print(d,art,{tier=2,upgraded=false,card=face(d,tier,upgraded),cost=card.cost}={}) {
    const id=d.mentor.id;
    const star=tier===2 && d.star;
    const cut=Object.hasOwn(scenes,id);
    const skill=d.mentor.signatureCardId;
    const picture=tier?art.signatureArt(skill):art.skillArt(card.id);
    const figure=id==="zhang-jie" ? "./src/assets/lobby/zhang-jie-train.webp" : cut ? "./src/assets/lobby/"+id+".webp" : art.characterArt(id);
    const die=tier===2 ? dies[star?.family]||gold : silver;
    const ink=tier && global.MainGodSignature?.ink?.(skill);
    const label=star?star.family+"　"+star.id : [d.base.id===card.id?"原牌":"起手","隊長技","傳奇"][tier];
    const title=tier===1 ? d.skill.name : card.name;
    const sub=tier===2 ? d.mentorName+" ・ "+d.mutation.name : tier===1 ? d.mentorName+" ・ "+d.base.name :
      d.base.id===card.id ? d.student.name+" ・ 性格牌" : "演練起手";
    const figureFront=tier && (tier===1||!cut);
    return `<span class="ly-card" data-tier="${tier}" style="--ly-gem:${die[0]};--ly-type:${Math.min(11.3,72/(title.length+.4))}cqw">
      <span class="ly-body">
        <i class="ly-stage">
          <img alt="" draggable="false" class="ly-paint" src="${h(picture)}">
          <i class="ly-aura"></i>
          ${figureFront?`<img alt="" draggable="false" class="ly-figure ${cut?"cut":"fade"}" src="${h(figure)}">`:""}
          <i class="ly-shadow"></i>
          <i class="ly-spectrum"></i>
        </i>
        ${frame(tier,die)}
        ${tier && cut?`<img class="ly-crown ${tier===1?"cut":""}" style="--ly-cut:polygon(${scenes[id]},78% 15%,25% 15%)" draggable="false" alt="" src="${h(tier===1?figure:picture)}">`:""}
        <i class="ly-cost">${h(cost)}</i>
        <i class="ly-serial">${h(label)}</i>
        ${tier===2?`<i class="ly-relic"><img src="${h(art.equipmentArt(d.gear.id))}" alt="" draggable="false"></i>`:""}
        ${ink?`<svg aria-hidden="true" class="ly-ink" viewBox="0 0 120 48"><path d="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`:""}
        <i class="ly-title">${h(title)}</i><i class="ly-caption">${h(sub)}</i>
        <i class="ly-glare"></i>
      </span>
    </span>`;
  }

  const bound=new WeakSet();
  function bind(root) {
    if (!root || bound.has(root)) return;
    bound.add(root);
    const motion=global.matchMedia("(prefers-reduced-motion: reduce)");
    let active=null, frameId=0, point;
    function clear() {
      if (!active) return;
      cancelAnimationFrame(frameId);
      frameId=0;
      active.removeAttribute("data-tilt");
      for (const name of ["--ly-x","--ly-y","--ly-rx","--ly-ry"]) active.style.removeProperty(name);
      active=null;
    }
    root.addEventListener("pointermove",e=>{
      if (motion.matches || document.documentElement.dataset.motion==="reduced") return clear();
      const item=e.target.closest(".ly-card");
      if (item!==active) clear();
      if (!item || item.closest("button:disabled")) return;
      active=item;
      point=e;
      if (frameId) return;
      frameId=requestAnimationFrame(()=>{
        frameId=0;
        if (!active?.isConnected) return clear();
        const rect=active.getBoundingClientRect();
        const unit=n=>Math.min(1,Math.max(0,n));
        const x=unit((point.clientX-rect.left)/rect.width), y=unit((point.clientY-rect.top)/rect.height);
        active.dataset.tilt="";
        active.style.setProperty("--ly-x",x*100+"%");
        active.style.setProperty("--ly-y",y*100+"%");
        active.style.setProperty("--ly-rx",(0.5-y)*17+"deg");
        active.style.setProperty("--ly-ry",(x-0.5)*23+"deg");
      });
    },{passive:true});
    for (const event of ["pointerout","pointercancel","pointerup"]) root.addEventListener(event,e=>{
      if (event==="pointerup" && e.pointerType==="mouse") return;
      if (event==="pointerout" && active?.contains(e.relatedTarget)) return;
      clear();
    },{passive:true});
  }

  function inspect(d,art,tier=2,upgraded=false) {
    if (document.querySelector(".ly-viewer[open]")) return;
    const dialog=document.createElement("dialog");
    const last=document.activeElement;
    const card=face(d,tier,upgraded);
    const star=tier===2&&d.star;
    const name=tier===1?d.skill.name:card.name;
    const fact=(label,body,kind="")=>`<div class="ly-fact ${kind}"><dt>${label}</dt><dd>${h(body)}</dd></div>`;
    dialog.className="ly-viewer";
    dialog.setAttribute("aria-label",name+"，完整牌面");
    dialog.innerHTML=`<button type="button" class="ly-exit" aria-label="關閉完整牌面" autofocus>×</button>
      <div class="ly-plinth">${print(d,art,{tier,card})}</div>
      <article tabindex="0">
        <div class="ly-grade">${["性格原牌","隊長技","傳奇技能"][tier]} ${star?"　✧　"+h(star.family)+"　"+star.id:""}</div>
        <h3>${h(name)}</h3>
        <div class="ly-byline">${h(card.cost)} 能量　・　${h(tier?d.mentorName:d.student.name)}${tier===2?"　／　"+h(d.mutation.name)+" × "+h(d.gear.name):""}</div>
        ${star?`<blockquote>${h(star.hint)}</blockquote>`:""}
        <dl>
          ${tier===2?fact("觸發",d.trigger+"，再出「"+d.base.name+"」。每場限一次。"):""}
          ${fact("原牌",global.MainGodCore.cardEffectText(d.base))}
          ${tier?fact("傳授",d.skill.name+"　"+d.skill.text):""}
          ${tier===2?fact("變異",d.recipe.text)+fact("裝備",d.modifier.text)+fact("代價",d.modifier.price,"price"):""}
          ${star?fact("融合",star.text,"effect"):""}
        </dl>
      </article>`;
    dialog.onkeydown=e=>e.stopPropagation();
    dialog.onclick=e=>{if(e.target===dialog || e.target.closest(".ly-exit"))dialog.close()};
    dialog.onclose=()=>{dialog.remove();last?.focus({preventScroll:true})};
    bind(dialog);
    document.body.append(dialog);
    dialog.showModal();
  }

  global.MainGodLegend={print,inspect,bind};
})(globalThis);
