// The watch shows only the travelled path and the current fork. Previewing never advances the run.
(function (global) {
  "use strict";

  const core = global.MainGodCore;
  const lanes = ["左線", "中線", "右線"];
  const pad = n => String(n).padStart(2, "0");
  const at = ({x,y}) => `left:${x}%;top:${y}%`;
  const watch = `<svg viewBox="0 0 24 24" class="sigil" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="7"/><path d="M7 7l1-5h8l1 5M7 17l1 5h8l1-5M12 8v4l3 1M21 10v4"/></svg>`;

  // Keep the decision and squad readable while the rest of a long run recedes into the horizon.
  function chart(state, choices, {art, escapeHtml: esc}) {
    const {currentLayer: depth, currentLane, map: {layers}} = state.run;
    const remaining = layers.length - depth - 1;
    const here = {x: 50 + 33 * ((currentLane ?? 1) - 1), y: depth ? 78 : 84};
    const forkY = remaining ? 44 + Math.min(10, remaining * 2) - Math.min(depth * 5, 7) : 33;
    const line = (a,b,style,attrs="") => {
      const mid = (a.y+b.y)/2;
      return `<path class="${style}" d="M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}" ${attrs}/>`;
    };
    const paths = [], pins = [];
    let prev = {x:50, y:103};
    for(let i=0; i<depth; i++) {
      const visited = layers[i].find(n=>n.completed);
      if (!visited) continue;
      const progress = (i+1)/depth;
      const stop = {x:50+(visited.lane-1)*33*progress, y:100-(100-here.y)*Math.pow(progress,1.6)};
      paths.push(line(prev,stop,"trace-done"));
      if(i<depth-1) pins.push(`<i class="watch-dot visited" style="${at(stop)}"></i>`);
      prev = stop;
    }

    // Never read the type or encounter of anything behind the fog.
    const frontier = lanes.map((_,lane)=>({x:17+33*lane, y:forkY}));
    let row = frontier;
    for(let i=1; i<=remaining; i++) {
      const step = .24+.76*i/(remaining+1);
      const next = lanes.map((_,lane)=>({
        x:50 + (lane-1)*(32-17*step) + Math.sin(i*.9+lane)*3,
        y:forkY*(1-step)+10*step
      }));
      row.forEach((from,lane)=>{
        next.forEach((to,dest)=>{
          if(Math.abs(lane-dest)>1) return;
          if(i===1) {
            if(choices.some(c=>c.node.lane===lane)) paths.push(line(from,to,"trace-ahead",`data-trace="${lane}"`));
          } else paths.push(line(from,to,lane===dest ? "trace-mist" : "trace-cross"));
        });
      });
      next.forEach((stop,dest)=>{
        pins.push(`<i class="watch-dot" style="${at(stop)}" ${i===1 ? `data-reach="${dest}"` : ""}></i>`);
      });
      row = next;
    }
    const end = {x:50,y:6};
    row.forEach((stop,lane)=>paths.push(line(stop,end,"trace-mist",remaining ? "" : `data-trace="${lane}"`)));
    const forks = layers[depth].map(node=>{
      const stop = frontier[node.lane];
      const info = choices.find(c=>c.node.id===node.id);
      if(!info) return `<span class="watch-sealed" style="${at(stop)}">${art.icon("close")}${lanes[node.lane]}未連通</span>`;
      paths.push(line(here,stop,"trace-option",`data-trace="${node.lane}"`));
      paths.push(line(here,stop,"trace-touch",`data-path="${node.lane}"`));
      const {title,type,approach} = info;
      return `<button type="button" class="watch-pin" data-fork="${node.lane}" style="${at(stop)}" aria-pressed="false"
        aria-label="${esc([lanes[node.lane],type,title,approach?.name].filter(Boolean).join("，"))}">
        <span class="watch-mark">${art.icon(node.type==="miniboss"?"elite":node.type)}</span>
        <span class="watch-label"><b>${lanes[node.lane]}</b>${esc(approach?.name||type)}</span>
      </button>`;
    }).join("");
    const member = core.getActiveParty(state).find(m=>m.hp>0);
    return `<div class="watch-chart" role="group" aria-label="選擇下一段路線">
      <svg class="watch-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths.join("")}</svg>
      <span class="watch-end" style="${at(end)}">${remaining ? "終點" : "最終戰"}</span>
      <div aria-hidden="true">${pins.join("")}</div>
      ${forks}
      <span class="watch-player" style="${at(here)}">
        ${member ? art.image(art.characterArt(member.id), "", "watch-face",false) : art.crest()}
        <b>目前位置</b>
      </span>
    </div>`;
  }

  function routeInfo(state, node, {art,nodeTypeLabel,scenarioRestScene}) {
    const {run} = state;
    const scenario = core.scenariosById[run.scenarioId];
    const encounter = core.encountersById[node.encounterId];
    const enemies = [...new Set(encounter?.enemies || [])].map(id=>({
      ...core.enemiesById[id], count:encounter.enemies.filter(enemy=>enemy===id).length
    }));
    const rest = node.type==="camp" && scenarioRestScene(scenario);
    const type = nodeTypeLabel(node.type);
    const title = encounter?.name || rest?.title || (node.type==="treasure" ? "物資回收" : scenario.eventTitle) || type;
    const scene = rest ? `./src/assets/generated/${rest.fileName}` :
      node.type==="treasure" ? "./src/assets/generated/reward-salvage-cache.webp" : art.scenarioArt(scenario.id);
    const approach = core.routeApproach(run,node);
    const exits = lanes.filter((_,index)=>Math.abs(index-node.lane)<=1);
    const lead = {
      event: "調查現場，決定劇情走向",
      camp: "治療隊伍或強化卡牌",
      treasure: "從回收物資中挑選裝備"
    }[node.type];
    const note = global.MainGodSetting?.inspect(scenario.id,node,state) || (enemies.length ? {
      label:"敵方動向", title:"預判首輪行動",
      text:enemies.map(e=>`${e.name}準備「${e.intents[0].label}」`).join("，")+"。"
    } : node.type==="treasure" ? {
      label:"物資清單", title:"只帶走一件",
      text:"箱內的裝備只能擇一帶走。先看一眼隊伍的傷勢，再決定該補強防禦還是火力。"
    } : {
      label:"環境線索", title:scenario.name,
      text:rest?.text || (scenario.eventText || scenario.intro || lead).split("。")[0]+"。"
    });
    return {node, type, title, approach, enemies, lead, note,
      artSrc: enemies.length ? art.enemyArt(enemies[0].id) : scene,
      next:node.layer===run.map.layers.length ? "擊破首領，完成遠征" : `下層可走${exits.join("、")}`
    };
  }

  // Small local diagrams on the inspection screen, with no added image requests.
  function evidence(key,esc) {
    if(!key) return "";
    const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join("");
    let graphic;
    switch(key) {
      case "watch":
        graphic = `<g transform="rotate(-7 150 60)">
          <path fill="#152934" d="M92 -15H208L201 135H99Z"/>
          <path stroke-width="4" opacity=".32" d="M98 4H202M98 12H202M98 106H202M98 114H202"/>
          <path fill="#0b1721" stroke-width="2" d="M81 15H219L235 31V88L219 105H81L65 88V31Z"/>
          <path stroke-width="4" stroke="#708496" d="M63 38V53M63 65V82M237 52V72"/>
          <rect x="80" y="26" width="140" height="68" rx="5" fill="#071117"/>
          <path opacity=".45" d="M93 43H207M93 78H207"/>
          <text x="150" y="69" font-size="24" letter-spacing="4" class="watch-glint">${esc(core.scenariosById.alien.watch.objective)}</text></g>`;
        break;
      case "intercom":
        graphic = `<rect x="8" y="2" width="284" height="116" rx="9" fill="#11202b" stroke="#7cb4c1"/>
          ${repeat(46,i=>{
            const x=21+(i%10)*26, y=12+Math.floor(i/10)*20;
            return `<g transform="translate(${x} ${y})" class="${i===26?"watch-redkey":""}">
              <rect width="23" height="16" rx="2" fill="${i===26?"#ff1d32":"#233643"}" stroke="${i===26?"#ffc6be":"#6e8a94"}"/>
              <text x="12" y="12" font-size="12">${pad(i+1)}</text></g>`;
          })}
          <path stroke-width="3" d="M187 96H277M187 102H277M187 108H277"/>`;
        break;
      case "crew":
        graphic = `<path opacity=".6" d="M15 27V12H31M269 12H285V27M15 93V108H31M269 108H285V93"/>
          ${repeat(15,i=>`<g transform="translate(${54+48*(i%5)} ${25+Math.floor(i/5)*34})" opacity="${i<4?1:.45}">
            <circle r="6"/><circle r="2" fill="currentColor"/><path d="M-13 0H-8M13 0H8M0 -13V-8M0 13V8"/></g>`)}`;
        break;
      case "hull":
        graphic = `<path fill="#193646" d="M22 9H126L137 26V102L129 111H22ZM278 9H174L163 26V102L171 111H278Z"/>
          <path d="M47 9V111M253 9V111M60 20H115L125 30V90L115 100H60ZM240 20H185L175 30V90L185 100H240Z"/>
          <path class="watch-glint" stroke-width="3" d="M98 32L65 88M108 37L76 92M114 49L88 95"/>`;
        break;
      case "bridge":
        graphic = `<circle cx="64" cy="60" r="44" stroke-dasharray="1 4" stroke-width="4"/>
          <circle cx="64" cy="60" r="38"/><text x="64" y="73" font-size="39">27</text>
          ${repeat(36,i=>{
            const amplitude = Math.round(2+Math.sin(i*2.13)**2*Math.sin(i*.29)**2*44);
            return `<path class="watch-wave" style="animation-delay:-${i*73}ms" d="M${126+i*4.3} ${60-amplitude}v${2*amplitude}" stroke-width="2"/>`;
          })}`;
        break;
      case "armoury":
        graphic = `<path d="M32 7H207V41H267V107H32ZM32 43H190V7M58 109V65H146V107M118 65V87"/>
          <text x="228" y="88" font-size="40">17</text>
          <path d="M204 41V107M58 23V54H179V74H209" stroke-dasharray="4 4" stroke-width="3"/>
          <path d="M58 29H99M117 29H157M150 88H190" stroke="#ff4059" stroke-width="5"/>`;
        break;
      case "nest":
        graphic = `<path d="M20 15L72 0H228L280 15V99L229 120H72L20 99Z
          M20 15L113 38L125 31H175L187 38L280 15M113 38V83H187V38
          M20 99L113 83M187 83L280 99M72 0L125 31M228 0L175 31"/>
          <path stroke-width="3" opacity=".45" d="M54 23V93M78 30V90M244 23V93M222 30V90"/>
          <text x="150" y="68" font-size="25">15</text>`;
        break;
      case "hold":
        graphic = `<path d="M260 56H36V12H218V27H260ZM260 65H36V107H260ZM50 56V40H76V56M80 56V33H99V56"/>
          <text x="150" y="44" font-size="25">02</text><text x="150" y="95" font-size="25">01</text>
          <g class="watch-redkey" stroke="#ff586c" stroke-width="3">
            <path d="M199 90Q213 78 227 90M193 84Q213 66 233 84M188 76Q213 54 238 76"/></g>`;
        break;
      default: return "";
    }
    return `<svg aria-hidden="true" viewBox="0 0 300 120" class="watch-evidence" fill="none" stroke="currentColor">${graphic}</svg>`;
  }

  function dossier(info, {art,escapeHtml:esc}) {
    const {node,type,title,approach,enemies,lead,note,next,artSrc} = info;
    const label = enemies.length ? enemies.map(e=>esc(e.name)+(e.count>1 ? ` ×${e.count}` : "")).join("　/　") : esc(lead);
    return `<article class="watch-target" data-preview="${node.lane}" hidden>
      ${art.image(artSrc,"","watch-portrait",false)}
      <div class="watch-details">
        <p class="watch-category"><b>${esc(type)}</b> ${lanes[node.lane]} ${approach ? `／ ${esc(approach.name)}` : ""}</p>
        <h3 class="${title.length>10 ? "long" : ""}">${esc(title)}</h3>
        <p class="watch-contact">${label}</p>
        <p class="watch-terms">${art.icon("next")}${esc(approach?.text || next)}</p>
      </div>
      <details class="watch-clue">
        <summary>${watch}<span>調查</span><b>${esc(note.label)}</b></summary>
        <div>${evidence(note.key,esc)}<h4>${esc(note.title)}</h4><p>${esc(note.text)}</p></div>
      </details>
    </article>`;
  }

  function render(state, helpers) {
    const {art,escapeHtml:esc} = helpers;
    const {scenarioId, map:{layers}, currentLayer} = state.run;
    const scenario = core.scenariosById[scenarioId];
    const choices = layers[currentLayer].filter(n=>core.isNodeAvailable(state,n)).map(n=>routeInfo(state,n,helpers));
    const first = choices[0].node;
    const final = first.layer===layers.length;
    return `<section class="watch-route${final?" final":""}" aria-label="遠征路線">
      ${art.image(art.scenarioArt(scenarioId),"","watch-scene",false)}
      <div class="watch-field">
        <header class="watch-header">
          <div><h2 class="${scenario.name.length>8?"long":""}">${esc(scenario.name)}</h2>
            <span>${esc(scenario.subtitle)}</span></div>
          <div class="watch-floor"><span>${scenarioId==="alien"?"商船":"遠征"}路線</span>
            <b>${pad(first.layer)}</b><small> / ${pad(layers.length)}</small>
          </div>
        </header>
        ${chart(state,choices,helpers)}
      </div>
      <div class="watch-report" aria-live="polite">
        ${choices.map(choice=>dossier(choice,helpers)).join("")}
        <button type="button" class="watch-enter" data-action="map-node" data-node-id="${esc(first.id)}">
          <span>進入${lanes[first.lane]}</span>${art.icon("next")}
        </button>
      </div>
    </section>`;
  }

  function bind(app,state) {
    const board = app.querySelector?.(".watch-route");
    if(!board) return;
    const enter = board.querySelector('[data-action="map-node"]');
    const pins = [...board.querySelectorAll("[data-fork]")];
    const {map,currentLayer} = state.run;
    function preview(lane, audible=true) {
      const node = map.layers[currentLayer].find(n=>n.lane===lane);
      if(!node || !core.isNodeAvailable(state,node)) return;
      if(audible && node.id!==enter.dataset.nodeId) global.MainGodAudio?.play("card.pick");
      pins.forEach(pin=>pin.setAttribute("aria-pressed",Number(pin.dataset.fork)===lane));
      board.querySelectorAll("[data-trace]").forEach(el=>el.classList.toggle("lit",Number(el.dataset.trace)===lane));
      board.querySelectorAll("[data-reach]").forEach(el=>el.classList.toggle("lit",Math.abs(Number(el.dataset.reach)-lane)<=1));
      board.querySelectorAll("[data-preview]").forEach(el=>{el.hidden=Number(el.dataset.preview)!==lane;});
      enter.dataset.nodeId = node.id;
      enter.firstElementChild.textContent = "進入"+lanes[lane];
    }
    pins.forEach((pin,i)=>{
      pin.addEventListener("click",()=>preview(Number(pin.dataset.fork)));
      pin.addEventListener("keydown",e=>{
        if(!["ArrowLeft","ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const next = pins[(i+(e.key==="ArrowLeft"?-1:1)+pins.length)%pins.length];
        next.focus();
        next.click();
      });
    });
    board.querySelectorAll("[data-path]").forEach(path=>path.addEventListener("click",()=>preview(Number(path.dataset.path))));
    board.querySelectorAll(".watch-clue").forEach(el=>el.addEventListener("toggle",()=>{
      if(el.open) global.MainGodAudio?.play("ui.menu");
    }));
    preview(Number(pins[0].dataset.fork),false);
  }

  global.MainGodRoute = {render, bind};
})(globalThis);
