(function (global) {
  "use strict";
  const pages = {
    train: [
      ["floor", "冰冷。震動。", "掌心貼著鐵板。車輪在耳邊，一下一下地響。", "story.bulkhead"],
      ["jie", "張杰", "不錯，你是這次來的人裡<br>素質最好的一個。"],
      ["wake", "詹嵐", "你……你是說，<br>我們真的還能回去？"],
      ["watch", "張杰", "看你的手錶。離開那個男人一百米，<br><em>砰！</em>人就沒了。"],
      ["run", "詹嵐", "等一下，拉我一把！"]
    ],
    return: [
      ["claw", "最後一秒。", "鋼門被撕開。你閉上眼，等那一爪落下。", "page.crack"],
      ["orb", "白光一閃。", "我們終於活下來了！"],
      ["embrace", "張杰笑了。", "原來……有人在等他回家。"],
      ["touch", "歡迎回來。", "你向那團光伸出手。", "hub.growth"]
    ]
  };

  function current(state) {
    const book = state?.prelude;
    if (!book || !Object.hasOwn(pages, book.page)) return null;
    if (book.page === "train" && (state.screen !== "onboarding" || state.onboarding?.stage !== "name")) return null;
    if (book.page === "return" && state.screen !== "hub") return null;
    const list = pages[book.page];
    const frame = Math.min(list.length - 1, Math.max(0, Number(book.frame) | 0));
    return { ...book, frame, list, end: frame === list.length - 1 };
  }

  function panel([id, title, line], i, book) {
    const isNew = i === book.frame;
    const speaking = ["jie","wake","watch","run"].includes(id);
    const cue = speaking || id === "touch" ? "" :
      `<div class="ink-caption"><strong>${title}</strong>${isNew ? `<span>${line}</span>` : ""}</div>`;
    const detail = id === "watch" ? '<div class="ink-dial"><small>生存時間</small><b>03:07:00</b><small>馬修・艾迪森</small></div>' : "";
    const note = id === "claw" ? `<b class="ink-zero">${isNew?"00:00:01":"00:00:00"}</b>` : "";
    return `<div class="ink-panel ink-${id}${isNew ? " ink-fresh" : ""}">
      <div class="ink-cut"><div class="ink-cell">${detail}</div></div>
      ${cue}${note}
    </div>`;
  }

  function cast(book) {
    const [id, name, line] = book.list[book.frame];
    if (book.page !== "train" || !book.frame) return "";
    const actor = (who, role) => `<div class="ink-die ink-${role}" aria-hidden="true"><img draggable="false" src="./src/assets/lobby/${who}-cut.webp" alt=""></div>`;
    return `${book.frame < 4 ? actor("jie", id === "jie" ? "intruder" : "veteran") : ""}
      ${id === "run" || id === "wake" ? actor("lan", id === "run" ? "hand" : "glasses") : ""}
      <div class="ink-talk ink-says-${id}" role="group" aria-label="${name}">
        <span>${name}</span><b>${line}</b>
      </div>
      ${id === "watch" ? '<strong class="ink-bang" aria-hidden="true">砰！</strong>' : ""}`;
  }

  const paths = {
    run:"M20 8a5 5 0 1 1 10 0 5 5 0 0 1-10 0ZM3 19l14-7 10 4 4 6 9-3 1 5-12 4-6-5-4 7 9 3-3 13-6-1 2-9-11-4 6-13-10 5zM9 33l5 2L4 46 0 43Z",
    help:"M2 30l7-6 9 1L38 7q4-1 4 3l-9 11 10-5q5 2 2 5L23 39l-9 4zm9-14 6-7 5 5 6-5 6 6-12 10Z",
    captain:"M22 1l6 14 16 1-12 12 4 16-14-9-15 9 5-16L0 16l16-1Z",
    home:"M2 22 21 3l20 19-4 3-4-4v21h-8V27h-8v15H8V21l-3 4Z",
    again:"M6 10 2 1 0 20l19-2-7-4a14 14 0 1 1-2 16l-6 2a21 21 0 1 0 2-22Z"
  };

  function decision(book, demo) {
    const home = book.page === "return";
    const echo = book.choice === "help" ? "手心還留著她攥過的指痕。你們都活下來了。" :
      book.choice === "run" ? "你停下來，第一次不用再追著誰的背影。" : "你還活著。";
    const choices = home ?
      [[demo ? "again" : "captain", demo ? "重看序章" : "初次強化", demo ? "回到列車" : "隊長技・張杰的掩護"],
        ["home", "主神空間", demo ? "前往大廳試玩" : "下一站 ／ 異形"]] :
      [["run", "追上馬修", "首回合　能量 ＋1"], ["help", "拉她一把", "首戰　全員格擋 ＋12"]];
    return `${home ? `<div class="ink-echo"><strong>歡迎回來。</strong><p>${echo}</p></div>` :
      '<div class="ink-call">馬修正穿過閘門！</div>'}
      <div class="ink-decision">
        <div class="ink-choices">${choices.map(([act, title, result]) => `<button type="button" data-comic="${act}" aria-label="${title}，${result}">
          <i class="ink-glyph"><svg viewBox="0 0 46 46" aria-hidden="true"><path fill="currentColor" d="${paths[act]}"/></svg></i>
          <strong>${[...title].map(c=>`<b>${c}</b>`).join("")}</strong><span>${result}</span>
        </button>`).join("")}</div>
      </div>`;
  }

  function html(book, demo) {
    const home = book.page === "return";
    return `<section class="ink-book ink-${book.page}" data-frame="${book.frame}" aria-label="${home ? "歸還" : "醒來"}" tabindex="-1">
      <div class="ink-field">
        <div class="ink-backdrop"></div>
        <div class="ink-issue" aria-hidden="true"><small>${home ? "02 ／ RETURN" : "01 ／ AWAKENING"}</small>
          <strong>${home ? "歸還" : "醒來"}</strong><i></i><small>${home ? "主 神 空 間" : "生 化 危 機"}</small>
        </div>
        ${book.list.slice(0, book.frame + 1).map((p, i) => panel(p, i, book)).join("")}
        ${cast(book)}
        ${book.end ? decision(book, demo) : '<button type="button" class="ink-next" data-comic="next" aria-label="下一格"><span><i>❯❯</i></span></button>'}
      </div>
      <nav class="ink-leaf" aria-label="翻頁">
        ${book.frame ? '<button type="button" data-comic="prev" title="上一格" aria-label="上一格">❮</button>' : ""}
        ${book.end ? "" : '<button type="button" data-comic="end" title="翻至本頁結尾" aria-label="翻至本頁結尾">❯❯</button>'}
      </nav>
      <span class="ink-sr" aria-live="polite">${book.list[book.frame].slice(1,3).join(" ")}</span>
    </section>`;
  }

  let cancelScene;
  let rail;
  function release() {
    cancelScene?.();
    cancelScene = null;
    rail?.();
    rail = null;
  }

  // Comic pages use ambient score and effects only. No spoken dialogue.
  function perform(page, book) {
    cancelScene?.();
    const audio = global.MainGodAudio;
    const [id,,,cue] = book.list[book.frame];
    const timers = [], stops = [];
    let left = false;
    const play = (key, gain = 1) => {
      const cancel = audio?.play(key, {cancellable:true, gain});
      if (cancel) stops.push(cancel);
    };
    const after = (delay, fn) => timers.push(setTimeout(() => {
      if (!left && page.isConnected && !document.hidden) fn();
    },delay));
    const train = () => {
      if (book.page === "train" && !rail && id !== "run") rail = audio?.play("page.rail",{loop:true});
    };
    if (id === "run" || book.page === "return") { rail?.(); rail = null; }
    audio?.syncMusic("comic");
    train();
    page.addEventListener("pointerdown", train, {once:true});
    if (book.frame) play("page.paper", .54);
    if (id === "run") play("story.bulkhead",.57);
    if (id === "wake") play("page.pulse",.42);
    if (id === "watch") {
      play("page.beep");
      after(1670, () => {
        page.classList.add("ink-impact");
        play("page.crack",.36);
      });
    }
    if (id === "claw") {
      play("page.pulse",.82);
      after(1030, () => {
        page.querySelector(".ink-zero").textContent = "00:00:00";
        page.classList.add("ink-impact");
        play("page.beep");
      });
    }
    if (id === "orb") play("story.arrival",.44);
    if (cue) after(205, () => play(cue,id === "claw" ? .62 : .48));
    function hidden() {
      if (document.hidden) {
        rail?.(); rail=null;
        timers.forEach(clearTimeout);
        stops.splice(0).forEach(stop=>stop());
        if (id==="claw") page.querySelector(".ink-zero").textContent="00:00:00";
      } else if (!left && page.isConnected) train();
    }
    document.addEventListener("visibilitychange",hidden);
    cancelScene = () => {
      left = true;
      timers.forEach(clearTimeout);
      stops.forEach(stop=>stop());
      page.removeEventListener("pointerdown",train);
      document.removeEventListener("visibilitychange",hidden);
    };
  }

  // The panel cut is a short transition, not a second decision. The saved
  // choice and its combat effect are applied by the same callback on a skip.
  function escapeSequence(page, choice, done) {
    const sheet = document.createElement("button");
    const help = choice === "help";
    const shots = help ? ["eye","hands","stair"] : ["step","stair"];
    sheet.type = "button";
    sheet.className = "ink-escape";
    sheet.dataset.path = choice;
    sheet.setAttribute("aria-label", (help ? "拉起詹嵐" : "緊追馬修") + "，點擊繼續");
    sheet.innerHTML =
      shots.map(name => `<div aria-hidden="true" class="ink-beat ink-beat-${name}"><i></i></div>`).join("") +
      (help ? '<img class="ink-sprint" alt="" src="./src/assets/lobby/lan-run.webp">' : "") +
      `<strong aria-hidden="true">${help ? "抓緊！" : "快！"}</strong>`;
    const timers = [];
    const stop = [];
    const hit = (ms, name, gain) => timers.push(setTimeout(() => {
      if (sheet.isConnected && !document.hidden) {
        const cancel = global.MainGodAudio?.play(name, {gain,cancellable:true});
        if (cancel) stop.push(cancel);
      }
    },ms));
    const finish = () => {
      if (!sheet.isConnected) return;
      timers.forEach(clearTimeout);
      stop.forEach(cancel => cancel());
      sheet.remove();
      done();
    };
    page.querySelector(".ink-field").inert = true;
    page.querySelector(".ink-leaf").inert = true;
    page.append(sheet);
    sheet.focus({preventScroll:true});
    sheet.onclick = finish;
    sheet.onkeydown = e => {
      e.stopPropagation();
      if (e.repeat) return e.preventDefault();
      if (e.key === "ArrowRight" || e.key === "Escape") finish();
    };
    hit(90,"page.paper",.96);
    hit(345,help ? "page.crack" : "story.bulkhead",help ? .48 : .72);
    hit(700,"card.sweep",.86);
    timers.push(setTimeout(finish,help ? 1820 : 1480));
  }

  function mount(root, state, onMove, demo = false) {
    const book = current(state);
    if (!book) return;
    root.innerHTML = html(book, demo);
    const page = root.querySelector(".ink-book");
    page.focus({preventScroll:true});
    perform(page, book);
    if (book.page === "train" && book.frame >= 3) {
      // Decode both layers before the first action, even for a quick page skip.
      for (const image of ["escape-panels","lan-run"]) {
        const asset = new Image();
        asset.src = "./src/assets/lobby/" + image + ".webp";
      }
    }
    page.querySelectorAll(".ink-choices button").forEach(btn => {
      btn.onpointerenter = () => global.MainGodAudio?.play("card.pick",{gain:.55});
    });
    page.addEventListener("click", event => {
      const action = event.target.closest("[data-comic]")?.dataset.comic;
      if (!action || !page.isConnected || page.classList.contains("ink-chosen")) return;
      global.MainGodAudio?.unlock?.();
      if (["next","end","prev"].includes(action)) {
        const frame = action === "end" ? book.list.length - 1 : book.frame + (action === "next" ? 1 : -1);
        if (!book.list[frame]) return;
        onMove({ ...state.prelude, frame }, action);
      } else {
        release();
        global.MainGodAudio?.play("story.decision",{gain:.62});
        const choice = book.page === "train" ? action : book.choice;
        page.classList.add("ink-chosen");
        event.target.closest("button")?.classList.add("ink-picked");
        const finish = () => {
          if (page.isConnected) onMove({ choice, page:null, frame:0 }, action);
        };
        const motion = document.documentElement.dataset.motion;
        if (motion === "reduced" || (!motion && global.matchMedia?.("(prefers-reduced-motion: reduce)").matches)) finish();
        else if (book.page === "train") escapeSequence(page,choice,finish);
        else setTimeout(finish,280);
      }
    });
    page.addEventListener("keydown", event => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      const act = key === "ArrowLeft" ? "prev" : (key === "ArrowRight" || (event.target === page && [" ","Enter"].includes(key))) ? "next" : "";
      if (!act) return;
      event.preventDefault();
      const btn = page.querySelector('[data-comic="' + act + '"]');
      if (btn) btn.click();
      else if (book.end && act === "next") page.querySelector(".ink-choices button")?.focus();
    });
  }

  global.MainGodPrelude = { current, mount, release };
})(globalThis);
