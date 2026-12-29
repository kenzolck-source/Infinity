(function (global) {
  "use strict";

  // Room numbers belong to the ship. The route still has a variable number of layers.
  const clues = {
    watch: {
      label: "黑色手錶", title: "少了一行數字",
      text: "上回在蜂巢，你每隔幾步就會看一眼倒數。這次抬起左手，錶上只剩一道命令。消滅異形。"
    },
    crew: {
      label: "地上的人影", title: "有人醒了",
      text: "鄭吒、張杰、詹嵐、李蕭毅。你數完四張熟面孔，地上還有十一個新人。其中一人坐了起來，推了推眼鏡。"
    },
    hull: {
      label: "鋼製艙壁", title: "貼近一點",
      text: "從地板摸到艙壁，指尖一路冰涼。你把耳朵貼在鋼板上。陌生儀器的低鳴裡，夾著一下刮擦聲。"
    },
    intercom: {
      label: "21 號通話器", title: "唯一的紅鍵",
      text: "詹嵐試按了一個鍵。電流沙沙作響，對面沒人說話。你湊近一看，四十六個鍵裡，只有 27 塗了紅漆。"
    },
    bridge: {
      label: "27 號來電", title: "有人看得見我們",
      text: "「這裡是 27 號控制室。」楚軒壓低了聲音。「監視器上，你們身後還有三隻。別回頭。」"
    },
    armoury: {
      label: "17 號武器庫", title: "通道空了",
      text: "螢幕上，合金隔離牆逐道落下。最後一隻異形被逼進側廊，通往 17 號武器庫的路終於空了出來。"
    },
    nest: {
      label: "15 號通道", title: "腳下的鋼板變軟了",
      text: "靴底越陷越深。你挑起一角黏膜，底下的鋼板已經蝕薄了一層。抬頭一看，天花板也裹著同樣的東西。"
    },
    hold: {
      label: "2 號倉庫", title: "聲音從哪裡來？",
      text: "穿過 3 號過道，成排的箱子忽然一齊跳了一下。你翻過船艙圖，正下方還有一層。1 號倉庫。"
    }
  };
  for (const [key, clue] of Object.entries(clues)) clue.key = key;
  const landing = [clues.watch, clues.crew, clues.hull];

  function inspect(scenarioId, node, state) {
    const run = state?.run;
    const layers = run?.map?.layers;
    if (scenarioId !== "alien" || state?.practice?.story || !layers?.length ||
        !node || node.layer !== run.currentLayer + 1) return null;

    // Keep the initial three investigations distinct even for duplicate battles.
    if (node.layer === 1) return landing[node.lane] || null;
    if (node.layer === 2) return clues.intercom;
    if (node.type === "boss") return clues.hold;
    if (node.type === "camp") return clues.armoury;

    // On the shortest voyage the miniboss shares layer two with the intercom.
    // Delay the call one stop in that case. Extra stops keep their tactical intel.
    if (node.type === "miniboss" ||
        (node.layer === 3 && layers[1].some(n => n.type === "miniboss"))) return clues.bridge;
    return node.layer === layers.length - 1 ? clues.nest : null;
  }

  const transfer = { columns: 20, seconds: 30 };
  global.MainGodSetting = { inspect, transfer };
})(globalThis);
