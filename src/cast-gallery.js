(function (global) {
  "use strict";
  const core=global.MainGodCore;
  const moves=[["idle","待機"],["attack","出招"],["guard","格擋"],["hit","受擊"],["charge","蓄力"]];
  const opening=["chu-xuan","tanjiro-kamado","naruto-uzumaki","frieren-mage","zero","clone-chu-xuan"];
  function open(art,initial="chu-xuan") {
    if(document.querySelector(".cast-gallery[open]"))return;
    const all=Object.values(core.charactersById);
    const cast=opening.map(id=>core.charactersById[id]).filter(Boolean).concat(all.filter(a=>!opening.includes(a.id)));
    let current=core.charactersById[initial]||cast[0],filtered=cast;
    const ratio=global.BattleCast.getRatio();
    const dialog=document.createElement("dialog");
    dialog.className="cast-gallery";
    dialog.setAttribute("aria-labelledby","gallery-title");
    dialog.innerHTML=`
      <header><div><span class="eyebrow">主神空間</span><h2 id="gallery-title">角色動作</h2></div>
        <div class="gallery-sizes" role="group" aria-label="戰鬥角色比例" title="同步套用到戰鬥和整備大廳">
          <span class="eyebrow">戰鬥比例</span>
          <button data-ratio="2.5" aria-pressed="${ratio==="2.5"}">2.5 頭身</button>
          <button data-ratio="3.5" aria-pressed="${ratio==="3.5"}">3.5 頭身</button>
        </div>
        <button data-dismiss aria-label="關閉角色動作" autofocus>×</button>
      </header>
      <div class="actor-show">
        <div class="gallery-scene">
          <img class="gallery-portrait" alt="">
          <div class="gallery-actor" aria-hidden="true"></div>
          <div class="actor-info" aria-live="polite">
            <small></small><h3></h3><p></p>
            <button data-clip hidden>▶　專屬影片</button>
          </div>
        </div>
        <div class="gallery-moves" role="group" aria-label="動作">
          ${moves.map(([key,label])=>`<button data-pose="${key}" aria-pressed="${key==="idle"}">${label}</button>`).join("")}
        </div>
      </div>
      <section class="actor-index">
        <div class="cast-search"><input type="search" aria-label="搜尋角色、職能或專屬牌" placeholder="搜尋角色、職能或專屬牌"><output></output></div>
        <div class="cast-rows"></div>
        <footer><button data-cycle="-1">‹　上一位</button><button data-cycle="1">下一位　›</button></footer>
      </section>`;
    document.body.append(dialog);
    dialog.showModal();
    const query=sel=>dialog.querySelector(sel);
    const field=query(".gallery-actor"),rows=query(".cast-rows");
    const player=global.BattleCast.showActor(field,current.id);
    const search=query("input"),caption=query(".actor-info");
    const clip=query("[data-clip]");
    let active,reset;
    const buttons=new Map();
    for(const unit of cast){
      const btn=document.createElement("button"),label=document.createElement("strong"),role=document.createElement("span");
      btn.type="button";btn.dataset.pick=unit.id;
      btn.setAttribute("aria-pressed","false");
      label.textContent=unit.name;role.textContent=unit.role;
      btn.append(label,role);rows.append(btn);buttons.set(unit.id,btn);
    }
    function mark(action) {
      dialog.querySelectorAll(".gallery-moves button").forEach(b=>b.setAttribute("aria-pressed",String(action===b.dataset.pose)));
    }
    function preview(action) {
      clearTimeout(reset);
      mark(action);player.pose(action);
      if(action!=="idle" && document.documentElement.dataset.motion!=="reduced")reset=global.setTimeout(()=>mark("idle"),900);
    }
    function choose(unit) {
      if(!unit)return;
      current=unit;
      const id=unit.id,card=core.cardsById[unit.signatureCardId];
      active?.setAttribute("aria-pressed","false");
      active=buttons.get(id);active.setAttribute("aria-pressed","true");
      if(active.offsetTop<rows.scrollTop || active.offsetTop+active.offsetHeight>rows.scrollTop+rows.clientHeight){
        rows.scrollTop=active.offsetTop-rows.clientHeight*.32;
      }
      query(".gallery-portrait").src=art.characterArt(id);
      query(".gallery-portrait").hidden=["roy-mustang","riza-hawkeye","scar-ishvalan","izumi-curtis","van-hohenheim","alphonse-elric"].includes(id);
      caption.querySelector("small").textContent=unit.role;
      caption.querySelector("h3").textContent=unit.name;
      caption.querySelector("p").textContent=card?.name||"";
      clip.hidden=!global.MainGodMovies?.match(id,unit.signatureCardId);
      player.select(id);field.dataset.actor=id;
      preview("idle");
    }
    function count() {
      query("output").textContent=filtered.length+" / "+cast.length;
      dialog.querySelectorAll("[data-cycle]").forEach(b=>{b.disabled=filtered.length<2;});
    }
    search.oninput=()=>{
      const term=search.value.trim().toLowerCase();
      filtered=cast.filter(unit=>{
        const card=core.cardsById[unit.signatureCardId];
        const ok=[unit.id,unit.name,unit.role,card?.name,card?.tags?.join("")].join(" ").toLowerCase().includes(term);
        buttons.get(unit.id).hidden=!ok;
        return ok;
      });
      count();rows.scrollTop=0;
      if(!filtered.includes(current)&&filtered.length)choose(filtered[0]);
      if(!filtered.length)rows.setAttribute("data-empty","查無角色，請試其他名稱。");
      else rows.removeAttribute("data-empty");
    };
    function cycle(step) {
      if(!filtered.length)return;
      const i=filtered.indexOf(current);
      choose(filtered[(i+step+filtered.length)%filtered.length]);
    }
    dialog.addEventListener("keydown",e=>{
      if(e.target===search || e.isComposing)return;
      if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
        e.preventDefault();cycle(e.key==="ArrowLeft"?-1:1);
      }
    });
    dialog.addEventListener("click",event=>{
      if(event.target===dialog)return dialog.close();
      const button=event.target.closest("button");
      if(!button)return;
      const data=button.dataset;
      if(button.hasAttribute("data-dismiss"))return dialog.close();
      if(data.pick)choose(core.charactersById[data.pick]);
      if(data.cycle)cycle(Number(data.cycle));
      if(data.ratio){
        global.BattleCast.setRatio(data.ratio);
        dialog.querySelectorAll("[data-ratio]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      }
      if(data.pose)preview(data.pose);
      if(button===clip)global.MainGodMovies.replay(current.signatureCardId);
    });
    dialog.addEventListener("close",()=>{
      clearTimeout(reset);
      player.close();dialog.remove();
      if(location.hash==="#cast"){
        try{history.replaceState(null,"",location.href.split("#")[0]);}catch{}
      }
    },{once:true});
    count();choose(current);
  }
  global.CastGallery={open};
})(window);
