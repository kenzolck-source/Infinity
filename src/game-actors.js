// The optional turntable owns its own renderer. Combat and story use HiveArt.
(function (global) {
  "use strict";
  let reduced=false, viewer=null, material=null, releaseTimer;
  const moves=[
    ["idle","呼吸"],["cleave","皇后怒擊"],["attack","尾刃處決"],
    ["stress","巢穴尖嘯"],["guard","護巢姿態"],["hit","受擊"]
  ];
  const samples={idle:0,cleave:.398,attack:.475,stress:.68,guard:.51,hit:.135};
  const sounds={guard:"card.play.guard",hit:"combat.hit.heavy"};
  const cues={attack:["queen.slash",.105],cleave:["queen.slash",.038],stress:["queen.roar",.19]};

  async function skin() {
    // Request this material only when this actor is actually present.
    if (!global.HiveQueen) {
      await new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src="./src/assets/queen-model.js";
        script.onload=resolve;
        script.onerror=reject;
        document.head.append(script);
      });
    }
    return global.QueenRenderer.unpack(global.HiveQueen);
  }

  function createViewer() {
    clearTimeout(releaseTimer);
    let canvas=document.createElement("canvas");
    canvas.className="creature-model";
    canvas.setAttribute("aria-hidden","true");
    const traces=global.QueenTraces.create();
    const gaze={x:0,y:0}, aim={x:0,y:0};
    let mount, rig, frame=0, destroyed=false, last=0, time=0;
    let move={kind:"idle",time:0}, impact={time:-1,side:-1,force:0};
    let command="idle";
    let near=0, zoom=0, paused=false, hidden=false, angle=0;
    let quality=1, frames=0, elapsed=0, unavailable=false;
    function schedule() {
      if (frame || !mount || hidden || document.hidden || destroyed || !rig) return;
      frame=requestAnimationFrame(draw);
    }
    const size=new ResizeObserver(resize);
    const visibility=new IntersectionObserver(([entry])=>{
      hidden=!entry.isIntersecting;
      if (!hidden) { last=0; schedule(); }
    });
    function resize() {
      if (!mount) return;
      const w=mount.clientWidth, h=mount.clientHeight;
      const maxSide=rig?.software ? 780 : 1680;
      const pixels=rig?.software ? Math.sqrt(308000/Math.max(w*h,1)) : 2;
      const scale=quality*Math.min(1.6,Math.max(devicePixelRatio,1.2),maxSide/Math.max(w,h,1),pixels);
      if (w && h) {
        traces.resize(w,h);
        const width=Math.round(w*scale), height=Math.round(h*scale);
        if (canvas.width!==width || canvas.height!==height) {
          canvas.width=width;
          canvas.height=height;
        }
      }
      schedule();
    }
    function draw(now) {
      frame=0;
      if (!rig || !mount?.isConnected || document.hidden || destroyed) return;
      if (rig.software && last && now-last<30 && !paused && !reduced) { schedule(); return; }
      const delta=last ? Math.max(0,Math.min(.085,(now-last)/1000)) : 0;
      last=now;
      if (!paused && !reduced) {
        // Only adjust canvas resolution. Limb timing and the rest of the UI
        // are independent of device pixel ratio and available GPU throughput.
        if (delta>0 && quality>.57) {
          elapsed+=delta;
          if (++frames===36) {
            if (elapsed>(rig.software ? 1.8 : 1.35)) { quality*=.75; resize(); }
            elapsed=frames=0;
          }
        }
        time+=delta;
        move.time+=delta;
        if (move.cue && move.time>=move.cue[1]) {
          global.MainGodAudio?.play(move.cue[0]);
          move.cue=null;
        }
        if (impact.force) impact.time+=delta;
        const k=1-Math.exp(-delta*7);
        gaze.x+=(aim.x-gaze.x)*k;
        gaze.y+=(aim.y-gaze.y)*k;
        near+=(zoom-near)*k;
      }
      try {
        const view={clock:time,move,impact,gaze,rage:0,near,angle};
        const pose=rig.render(view);
        traces.draw(pose,view,reduced);
        mount.dataset.active="true";
        mount.dataset.renderer=rig.software ? "cpu" : "webgl";
      } catch (error) {
        if (rig?.software) { rig.dispose(); rig=null; fallback(error); }
        else useSoftware();
        return;
      }
      if (!paused && !reduced) schedule();
    }
    function track(event) {
      if (event.pointerType==="touch") return;
      const rect=mount.getBoundingClientRect();
      aim.x=2*(event.clientX-rect.left)/rect.width-1;
      aim.y=2*(event.clientY-rect.top)/rect.height-1;
    }
    function rest() { aim.x=aim.y=0; }
    function hook(container) {
      if (mount) {
        mount.parentElement?.removeEventListener("pointermove",track);
        mount.parentElement?.removeEventListener("pointerleave",rest);
        size.disconnect();
        visibility.disconnect();
      }
      mount=container;
      if (!mount) return;
      traces.mount(mount,canvas);
      if (unavailable) fallback();
      mount.parentElement.addEventListener("pointermove",track);
      mount.parentElement.addEventListener("pointerleave",rest);
      mount.dataset.move=command;
      if (rig) mount.dataset.active="true";
      size.observe(mount);
      visibility.observe(mount);
      resize();
    }
    function play(kind) {
      const sample=(paused || reduced) ? samples[kind] || 0 : 0;
      if (kind==="hit") {
        move={kind:"idle",time:0};
        impact={side:-impact.side,force:1,time:sample};
      } else {
        const cue=cues[kind];
        move={kind,time:sample,cue:paused || reduced ? null : cue};
        if (cue && (paused || reduced || unavailable)) global.MainGodAudio?.play(cue[0]);
        impact.force=0;
      }
      command=kind;
      if (mount) mount.dataset.move=command;
      schedule();
    }
    function fallback(error) {
      if (!mount || destroyed) return;
      unavailable=true;
      delete mount.dataset.active;
      mount.dataset.unavailable="true";
      if (error) console.warn("3D actor unavailable, using portrait.",error.message);
      const notice=mount.closest("dialog")?.querySelector(".observatory-notice");
      if (notice) notice.hidden=false;
    }
    function pause(value) {
      paused=value;
      last=0;
      if (reduced) {
        move={kind:"idle",time:0};
        command="idle";
        if (mount) mount.dataset.move=command;
        impact.force=0;
        time=1.1;
        near=zoom;
        gaze.x=gaze.y=0;
      }
      schedule();
    }
    function resume() { last=0; schedule(); }
    function ready() {
      unavailable=false;
      if (mount) {
        delete mount.dataset.unavailable;
        const notice=mount.closest("dialog")?.querySelector(".observatory-notice");
        if (notice) notice.hidden=true;
      }
      last=0;
      resize();
    }
    // A failed GL context cannot be turned into a 2D context. Replace only
    // the canvas, keeping the pose, camera and current action intact.
    async function useSoftware() {
      if (destroyed || rig?.software) return;
      rig?.dispose();
      rig=null;
      const next=canvas.cloneNode(false);
      canvas.replaceWith(next);
      canvas=next;
      try {
        const img=await material;
        if (destroyed) return;
        rig=global.QueenRaster.create(canvas,img);
        ready();
      } catch (error) { fallback(error); }
    }
    async function setup() {
      let img;
      try { img=await (material ||= skin()); }
      catch (error) {
        material=null;
        fallback(error);
        return;
      }
      if (destroyed) return;
      try {
        rig=global.QueenRenderer.create(canvas,img);
        ready();
      } catch { useSoftware(); }
    }

    function destroy() {
      destroyed=true;
      hook(null);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange",resume);
      rig?.dispose();
      rig=null;
      canvas.remove();
      clearTimeout(releaseTimer);
      releaseTimer=setTimeout(()=>{ if (!viewer) material=null; },30000);
    }
    canvas.addEventListener("webglcontextlost",e=>{
      e.preventDefault();
      if (e.target===canvas) useSoftware();
    });
    document.addEventListener("visibilitychange",resume);
    setup();
    return {
      hook, play, destroy, pause,
      orbit(value) { angle=value; schedule(); },
      closeup(value) { zoom=Number(value); if (reduced || paused) near=zoom; schedule(); }
    };
  }


  // This inspection room is the one optional 3D view. Story and combat
  // get their own illustrated parts, animation clock and motion controller.
  const art=global.HiveArt;
  const {scene,react}=art;

  function open() {
    if (viewer) return;
    const dialog=document.createElement("dialog");
    dialog.className="observatory";
    dialog.setAttribute("aria-labelledby","specimen-title");
    dialog.innerHTML=`
      <div class="obs-chamber">
        <img class="queen-static" src="./src/assets/generated/enemy-alien-queen.webp" alt="">
        <span class="creature-stage" aria-hidden="true"></span>
        <header><div><span>皇后產卵室</span><h2 id="specimen-title">異形皇后</h2></div>
          <button class="obs-close" aria-label="關閉觀察室" autofocus>×</button></header>
        <p class="observatory-notice" hidden>無法啟用 3D 顯示，現正展示原畫。</p>
        <div class="obs-orbit"><button data-orbit="-1" aria-label="向左旋轉">‹</button>
          <button data-orbit="0" title="拖曳模型或按方向鍵旋轉">回正</button>
          <button data-orbit="1" aria-label="向右旋轉">›</button></div>
        <div class="obs-view">
          <button data-lens aria-pressed="false">近鏡</button>
          ${reduced ? '<small>減少動態 · 定格</small>' : '<button data-pause aria-pressed="false">暫停</button>'}
        </div>
      </div>
      <div class="obs-moves" role="group" aria-label="重播動作">${moves.map(([key,label])=>
        `<button data-move="${key}" aria-pressed="${key==="idle"}">${label}</button>`).join("")}</div>`;
    document.body.append(dialog);
    dialog.showModal();
    art.suspend(true);
    global.BattleCast?.suspend(true);
    viewer=createViewer();
    viewer.hook(dialog.querySelector(".creature-stage"));
    const pause=dialog.querySelector("[data-pause]");
    const chamber=dialog.querySelector(".obs-chamber");
    let bearing=0, drag=null;
    const turn=next=>{ bearing=next; viewer.orbit(next); };
    chamber.onpointerdown=e=>{
      if (e.target.closest("button") || e.button!==0) return;
      chamber.setPointerCapture(e.pointerId);
      drag={x:e.clientX, bearing, id:e.pointerId};
    };
    chamber.addEventListener("pointermove",e=>{
      if (drag?.id===e.pointerId) turn(drag.bearing+(e.clientX-drag.x)*Math.PI*2/chamber.clientWidth);
    });
    chamber.onlostpointercapture=()=>{ drag=null; };
    dialog.addEventListener("keydown",e=>{
      if (["ArrowLeft","ArrowRight","Home"].includes(e.key)) {
        e.preventDefault();
        turn(e.key==="Home" ? 0 : bearing+(e.key==="ArrowLeft" ? -.16 : .16));
      }
    });
    dialog.querySelector(".obs-close").onclick=()=>dialog.close();
    dialog.addEventListener("click",event=>{
      const node=event.target;
      if (node===dialog) return dialog.close();
      if (node.hasAttribute("data-orbit")) {
        const step=Number(node.dataset.orbit);
        turn(step ? bearing+step*Math.PI/8 : 0);
      } else if (node.matches("button[data-move]")) {
        const key=node.dataset.move;
        viewer.play(key);
        dialog.querySelectorAll("button[data-move]").forEach(b=>b.setAttribute("aria-pressed",String(b===node)));
        if (sounds[key]) {
          global.MainGodAudio?.unlock?.();
          global.MainGodAudio?.play(sounds[key],{gain:.58});
        }
      } else if (node.hasAttribute("data-lens") || node===pause) {
        const on=node.getAttribute("aria-pressed")!=="true";
        node.setAttribute("aria-pressed",String(on));
        if (node===pause) {
          viewer.pause(on);
          node.textContent=on ? "繼續" : "暫停";
        } else {
          viewer.closeup(on);
          node.textContent=on ? "全身" : "近鏡";
        }
      }
    });
    dialog.addEventListener("close",()=>{
      viewer.destroy();
      viewer=null;
      dialog.remove();
      art.suspend(false);
      global.BattleCast?.suspend(false);
      if (location.hash==="#queen") {
        try { history.replaceState(null,"",location.href.split("#")[0]); } catch {}
      }
    },{once:true});
  }

  function setReduced(value) {
    reduced=value;
    art.setReduced(value);
    viewer?.pause(false);
  }

  function suspend(value) {
    art.suspend(value || Boolean(viewer));
    global.BattleCast?.suspend(value || Boolean(viewer));
  }

  global.MainGodActors={ scene, react, open, setReduced, suspend };
})(window);
