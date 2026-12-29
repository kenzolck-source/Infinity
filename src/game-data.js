(function (global) {
  const characters = [
    { id: "player-avatar", name: "無名者", role: "自創輪迴者", faction: "中洲隊", factionId: "main", maxHp: 66, stress: 10, energyContribution: 0, passiveId: "player-origin", passiveText: "被主神記錄的人，從普通人生裡帶來第一組求生本能。", signatureCardId: "player-personality-calm", unlock: "tutorial", playerOnly: true },
    { id: "zheng-zha", name: "鄭吒", role: "基因鎖戰士", maxHp: 82, stress: 12, energyContribution: 0, passiveId: "first-attack", passiveText: "每回合第一張攻擊牌傷害 +5。", signatureCardId: "blood-awakening", unlock: "tutorial" },
    { id: "zhang-jie", name: "張杰", role: "引導者", maxHp: 120, stress: 0, energyContribution: 3, passiveId: "mentor-guard", passiveText: "回合開始全隊獲得 8 護甲並降低 2 壓力。", signatureCardId: "mentor-demo", unlock: "tutorial", tutorialOnly: true },
    { id: "zhan-lan", name: "詹嵐", role: "精神力輔助", maxHp: 58, stress: 12, energyContribution: 3, passiveId: "turn-stress-relief", passiveText: "回合開始時全隊壓力 -2。", signatureCardId: "mental-link", unlock: "alien" },
    { id: "zero", name: "零點", role: "遠程狙擊手", maxHp: 50, stress: 10, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用至少為 2 的攻擊牌傷害 +6。", signatureCardId: "sniper-line", unlock: "alien" },
    { id: "li-xiaoyi", name: "李蕭毅", role: "敏捷斥候", maxHp: 56, stress: 15, energyContribution: 1, passiveId: "first-card-draw", passiveText: "每回合打出第一張牌後抽 1 張牌。", signatureCardId: "reckless-charge", unlock: "alien" },
    { id: "mou-gang", name: "牟剛", role: "前排護衛", maxHp: 88, stress: 18, energyContribution: 1, passiveId: "front-guard", passiveText: "回合開始時自己與生命最低隊員獲得 4 護甲。", signatureCardId: "iron-guard", unlock: "alien" },
    { id: "li-shuaixi", name: "李帥西", role: "求生者", maxHp: 60, stress: 20, energyContribution: 1, passiveId: "last-chance", passiveText: "每場戰鬥首次受到致命傷害時保留 1 生命。", signatureCardId: "survival-instinct", unlock: "alien" },
    { id: "chu-xuan", name: "楚軒", role: "戰術推演", maxHp: 54, stress: 8, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。", signatureCardId: "strategist-calculation", unlock: "juon" },
    { id: "zhao-yingkong", name: "趙櫻空", role: "潛行刺客", maxHp: 48, stress: 14, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。", signatureCardId: "shadow-step", unlock: "juon" },
    { id: "ba-wang", name: "霸王", role: "重火力傭兵", maxHp: 76, stress: 18, energyContribution: 0, passiveId: "turn-block", passiveText: "回合開始時全隊獲得 3 護甲。", signatureCardId: "suppressive-fire", unlock: "juon" },
    { id: "xiao-honglu", name: "蕭宏律", role: "危機預演", maxHp: 42, stress: 20, energyContribution: 2, passiveId: "intent-barrier", passiveText: "敵方準備攻擊時，回合開始全隊獲得 2 護甲。", signatureCardId: "crisis-preview", unlock: "juon" },
    { id: "qi-tengyi", name: "齊騰一", role: "古物鑑定", maxHp: 62, stress: 13, energyContribution: 3, passiveId: "artifact-sense", passiveText: "寶箱與奇遇會出現額外的鑑定選項。", signatureCardId: "artifact-reading", unlock: "juon" },
    { id: "zhang-heng", name: "張恆", role: "弓箭手", maxHp: 52, stress: 13, energyContribution: 0, passiveId: "first-ranged-pierce", passiveText: "每回合第一張攻擊牌傷害 +4。", signatureCardId: "wind-arrow", unlock: "juon" },
    { id: "ming-yanwei", name: "銘煙薇", role: "靈魂射手", maxHp: 50, stress: 15, energyContribution: 0, passiveId: "third-card-volley", passiveText: "每回合打出第三張牌時，對所有敵人造成 4 點傷害。", signatureCardId: "soul-volley", unlock: "juon" },
    { id: "cheng-xiao", name: "程嘯", role: "醫武支援", maxHp: 66, stress: 11, energyContribution: 3, passiveId: "turn-heal-lowest", passiveText: "回合開始時，治療生命比例最低的隊員 3 點生命。", signatureCardId: "flying-needle", unlock: "juon" },
    { id: "wang-xia", name: "王俠", role: "爆破專家", maxHp: 70, stress: 16, energyContribution: 0, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。", signatureCardId: "demolition-charge", unlock: "juon" },
    { id: "luo-gandao", name: "羅甘道", role: "機甲駕駛", maxHp: 72, stress: 17, energyContribution: 0, passiveId: "low-health-energy", passiveText: "生命低於一半時，額外貢獻 1 點能量。", signatureCardId: "mecha-deploy", unlock: "juon" },
    { id: "liu-yu", name: "劉鬱", role: "精神輔助", maxHp: 46, stress: 9, energyContribution: 3, passiveId: "first-support-draw", passiveText: "每回合第一張支援牌額外抽 1 張牌。", signatureCardId: "clear-mind", unlock: "juon" },
    { id: "lin-juntian", name: "林俊天", role: "戰場適應者", maxHp: 60, stress: 14, energyContribution: 1, passiveId: "fourth-card-energy", passiveText: "每回合打出第四張牌時，獲得 1 點能量。", signatureCardId: "rapid-adaptation", unlock: "juon" },
    { id: "imhotep", name: "伊莫頓", role: "不死祭司", maxHp: 76, stress: 20, energyContribution: 1, passiveId: "turn-self-heal", passiveText: "回合開始時自身恢復 3 點生命，全隊獲得 1 護甲。", signatureCardId: "sand-burial", unlock: "juon" },
    { id: "clone-zheng-zha", name: "複製體鄭吒", role: "黑炎毀滅者", faction: "惡魔隊", factionId: "demon", maxHp: 78, stress: 32, energyContribution: -1, passiveId: "black-flame-rage", passiveText: "自身壓力達 50 時，所有攻擊牌傷害 +5。", signatureCardId: "black-flame-annihilation", unlock: "evernight-castle" },
    { id: "clone-chu-xuan", name: "複製體楚軒", role: "因果律軍師", faction: "惡魔隊", factionId: "demon", maxHp: 50, stress: 6, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。", signatureCardId: "causality-bullet", unlock: "evernight-castle" },
    { id: "zhao-zhuikong", name: "趙綴空", role: "空間刺客", faction: "惡魔隊", factionId: "demon", maxHp: 48, stress: 18, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。", signatureCardId: "spatial-sever", unlock: "evernight-castle" },
    { id: "clone-luo-gandao", name: "複製體羅甘道", role: "暴走機甲使", faction: "惡魔隊", factionId: "demon", maxHp: 74, stress: 24, energyContribution: 0, passiveId: "opening-overdrive", passiveText: "每場戰鬥第一回合額外獲得 2 能量，但自身壓力 +8。", signatureCardId: "eva-rampage", unlock: "abyssal-ark" },
    { id: "tom", name: "湯姆", role: "念動力獵手", faction: "惡魔隊", factionId: "demon", maxHp: 54, stress: 14, energyContribution: 1, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。", signatureCardId: "psychic-crush", unlock: "abyssal-ark" },
    { id: "adam", name: "亞當", role: "補全指揮者", faction: "天神隊", factionId: "celestial", maxHp: 64, stress: 5, energyContribution: 2, passiveId: "fifth-card-aegis", passiveText: "每回合打出第五張牌時，全隊獲得 5 護甲並恢復 3 生命。", signatureCardId: "human-completion", unlock: "evernight-castle" },
    { id: "luo-yinglong", name: "羅應龍", role: "修真劍仙", faction: "天神隊", factionId: "celestial", maxHp: 68, stress: 12, energyContribution: 0, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中的敵人燃燒 4 點。", signatureCardId: "immortal-sword-array", unlock: "evernight-castle" },
    { id: "song-tian", name: "宋天", role: "斬艦刀客", faction: "天神隊", factionId: "celestial", maxHp: 72, stress: 15, energyContribution: 0, passiveId: "armor-breaker", passiveText: "單體攻擊護甲中的敵人時，穿甲並額外造成 5 傷害。", signatureCardId: "heaven-cleaver", unlock: "abyssal-ark" },
    { id: "nios", name: "尼奧斯", role: "概率詐術師", faction: "南炎洲隊", factionId: "south", maxHp: 52, stress: 9, energyContribution: 2, passiveId: "intent-draw", passiveText: "敵人準備防禦或施加壓力時，回合開始額外抽 1 張牌。", signatureCardId: "probability-swindle", unlock: "abyssal-ark" },
    { id: "gangnir", name: "崗尼爾", role: "冰霜果實隊長", faction: "北冰洲隊", factionId: "north", maxHp: 82, stress: 17, energyContribution: 1, passiveId: "first-guard-weak", passiveText: "每回合第一張防護牌使所有敵人虛弱 3 點。", signatureCardId: "absolute-zero-domain", unlock: "abyssal-ark" },
    { id: "shiva-gangtian", name: "濕婆·甘天", role: "業火武僧", faction: "印洲隊", factionId: "india", maxHp: 74, stress: 18, energyContribution: 0, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中的敵人燃燒 4 點。", signatureCardId: "brahma-fire-wheel", unlock: "abyssal-ark" },
    { id: "lamia", name: "拉米亞", role: "蛇瞳咒術師", faction: "印洲隊", factionId: "india", maxHp: 50, stress: 13, energyContribution: 1, passiveId: "intent-draw", passiveText: "敵人準備防禦或施加壓力時，回合開始額外抽 1 張牌。", signatureCardId: "serpent-eye-curse", unlock: "abyssal-ark" },
    { id: "arot", name: "阿羅特", role: "亡靈召喚祭司", faction: "印洲隊", factionId: "india", maxHp: 56, stress: 17, energyContribution: 3, passiveId: "turn-stress-relief", passiveText: "回合開始時，全隊壓力 -2。", signatureCardId: "summoned-wraiths", unlock: "abyssal-ark" },
    { id: "richard", name: "理查德", role: "聖盾騎士", faction: "西海隊", factionId: "west", maxHp: 84, stress: 10, energyContribution: 1, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。", signatureCardId: "holy-bastion", unlock: "evernight-castle" },
    { id: "elena", name: "艾蓮娜", role: "聖光醫師", faction: "西海隊", factionId: "west", maxHp: 52, stress: 9, energyContribution: 3, passiveId: "turn-heal-lowest", passiveText: "回合開始時，治療生命比例最低的隊員 3 點生命。", signatureCardId: "sanctuary-prayer", unlock: "evernight-castle" },
    { id: "kevin", name: "凱文", role: "雙槍處刑者", faction: "西海隊", factionId: "west", maxHp: 62, stress: 14, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。", signatureCardId: "dual-gun-execution", unlock: "evernight-castle" },
    { id: "amon", name: "阿蒙", role: "冥府死靈法師", faction: "森洲隊", factionId: "forest", maxHp: 58, stress: 18, energyContribution: 1, passiveId: "turn-self-heal", passiveText: "回合開始時自身恢復 3 點生命，全隊獲得 1 護甲。", signatureCardId: "bone-prison", unlock: "abyssal-ark" },
    { id: "naya", name: "娜雅", role: "蠱毒獵手", faction: "南炎洲隊", factionId: "south", maxHp: 54, stress: 16, energyContribution: 1, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。", signatureCardId: "venom-hive", unlock: "abyssal-ark" },
    { id: "victor", name: "維克多", role: "磁暴改造人", faction: "北冰洲隊", factionId: "north", maxHp: 68, stress: 15, energyContribution: 1, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。", signatureCardId: "magnetic-railstorm", unlock: "abyssal-ark" },
    { id: "sarah", name: "莎拉", role: "空間折躍者", faction: "天神隊", factionId: "celestial", maxHp: 50, stress: 11, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。", signatureCardId: "phase-collapse", unlock: "evernight-castle" },
    { id: "tanjiro-kamado", name: "灶門炭治郎", role: "水炎呼吸劍士", faction: "傳說主角", factionId: "protagonist", maxHp: 92, stress: 8, energyContribution: 0, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中的敵人燃燒 4 點。僅在無限遠征深層出現。", signatureCardId: "hinokami-water-dragon", unlock: "legendary" },
    { id: "giyu-tomioka", name: "富岡義勇", role: "水柱", faction: "傳說主角", factionId: "protagonist", maxHp: 94, stress: 7, energyContribution: 0, passiveId: "first-guard-weak", passiveText: "每回合第一張防護牌使所有敵人虛弱 3 點。僅在無限遠征深層出現。", signatureCardId: "giyu-dead-calm", unlock: "legendary" },
    { id: "naruto-uzumaki", name: "漩渦鳴人", role: "九尾人柱力", faction: "傳說主角", factionId: "protagonist", maxHp: 108, stress: 18, energyContribution: -1, passiveId: "opening-overdrive", passiveText: "每場戰鬥第一回合額外獲得 2 能量，但自身壓力 +8。僅在無限遠征深層出現。", signatureCardId: "kurama-rasenshuriken", unlock: "legendary" },
    { id: "luffy-nika", name: "蒙奇·D·路飛", role: "尼卡橡膠戰士", faction: "傳說主角", factionId: "protagonist", maxHp: 118, stress: 16, energyContribution: -1, passiveId: "last-chance", passiveText: "每場戰鬥首次受到致命傷害時保留 1 生命。僅在無限遠征深層出現。", signatureCardId: "gear-five-dawn", unlock: "legendary" },
    { id: "son-goku", name: "孫悟空", role: "賽亞戰鬥民族", faction: "傳說主角", factionId: "protagonist", maxHp: 120, stress: 12, energyContribution: -1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。僅在無限遠征深層出現。", signatureCardId: "kamehameha-limit", unlock: "legendary" },
    { id: "xiao-yan", name: "蕭炎", role: "異火煉藥師", faction: "傳說主角", factionId: "protagonist", maxHp: 96, stress: 10, energyContribution: 0, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中的敵人燃燒 4 點。僅在無限遠征深層出現。", signatureCardId: "buddha-lotus-flame", unlock: "legendary" },
    { id: "ichigo-kurosaki", name: "黑崎一護", role: "死神代理", faction: "傳說主角", factionId: "protagonist", maxHp: 104, stress: 12, energyContribution: -1, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。僅在無限遠征深層出現。", signatureCardId: "final-getsuga-tensho", unlock: "legendary" },
    { id: "edward-elric", name: "愛德華·艾力克", role: "鋼之鍊金術師", faction: "傳說主角", factionId: "protagonist", maxHp: 84, stress: 10, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。僅在無限遠征深層出現。", signatureCardId: "truth-gate-alchemy", unlock: "legendary" },
    { id: "alphonse-elric", name: "阿爾馮斯·艾力克", role: "靈魂鎧甲守護者", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 124, stress: 6, energyContribution: 2, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。空鎧之身會先替隊友扛住崩線。", signatureCardId: "alphonse-soul-armor-guard", unlock: "fullmetal-alchemist-finale" },
    { id: "roy-mustang", name: "羅伊·馬斯坦古", role: "焰之鍊金術師", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 90, stress: 9, energyContribution: 1, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中目標燃燒 4 點。響指會把第一個破綻點成火線。", signatureCardId: "roy-flame-alchemy", unlock: "fullmetal-alchemist-finale" },
    { id: "riza-hawkeye", name: "莉莎·霍克愛", role: "鷹眼副官", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 82, stress: 7, energyContribution: 3, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。她的第一槍永遠先打穿敵人的火力節點。", signatureCardId: "riza-sniper-cover", unlock: "fullmetal-alchemist-finale" },
    { id: "scar-ishvalan", name: "斯卡", role: "破壞鍊成武僧", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 104, stress: 16, energyContribution: 0, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。破壞陣會把敵人的裂縫拆到最後一層。", signatureCardId: "scar-deconstruction-array", unlock: "fullmetal-alchemist-finale" },
    { id: "izumi-curtis", name: "伊茲米·卡迪斯", role: "主婦格鬥鍊金師", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 98, stress: 12, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。她會把敵人的大動作摔回地面。", signatureCardId: "izumi-curtis-counter", unlock: "fullmetal-alchemist-finale" },
    { id: "van-hohenheim", name: "馮·霍恩海姆", role: "賢者之石容器", faction: "鋼之鍊金術師", factionId: "fullmetal-alchemist", maxHp: 112, stress: 5, energyContribution: 2, passiveId: "turn-heal-lowest", passiveText: "回合開始時，治療生命比例最低的隊員 3 點生命。漫長生命讓他能把崩壞陣式慢慢補回來。", signatureCardId: "hohenheim-sage-circle", unlock: "fullmetal-alchemist-finale" },
    { id: "eren-yeager", name: "艾連·葉卡", role: "始祖巨人", faction: "傳說主角", factionId: "protagonist", maxHp: 122, stress: 22, energyContribution: 0, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。僅在無限遠征深層出現。", signatureCardId: "rumbling-founder-step", unlock: "legendary" },
    { id: "mikasa-ackerman", name: "米卡莎·阿克曼", role: "阿克曼斬擊手", faction: "傳說主角", factionId: "protagonist", maxHp: 96, stress: 10, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。僅在無限遠征深層出現。", signatureCardId: "mikasa-neck-slice", unlock: "legendary" },
    { id: "armin-arlert", name: "阿爾敏·亞魯雷特", role: "超大型巨人戰術家", faction: "傳說主角", factionId: "protagonist", maxHp: 88, stress: 9, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。僅在無限遠征深層出現。", signatureCardId: "armin-colossal-blast", unlock: "legendary" },
    { id: "levi-ackerman", name: "里維·阿克曼", role: "調查兵團兵長", faction: "傳說主角", factionId: "protagonist", maxHp: 98, stress: 8, energyContribution: -1, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。僅在無限遠征深層出現。", signatureCardId: "levi-spinning-cleanup", unlock: "legendary" },
    { id: "gon-freecss", name: "小傑·富力士", role: "強化系獵人", faction: "傳說主角", factionId: "protagonist", maxHp: 96, stress: 20, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。僅在無限遠征深層出現。", signatureCardId: "jajanken-covenant", unlock: "legendary" },
    { id: "kirito-kazuto", name: "桐人", role: "黑衣雙劍士", faction: "傳說主角", factionId: "protagonist", maxHp: 90, stress: 9, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。僅在無限遠征深層出現。", signatureCardId: "starburst-stream", unlock: "legendary" },
    { id: "nero-dmc5", name: "尼祿", role: "Devil Breaker獵魔人", faction: "惡魔獵人", factionId: "devil-hunter", maxHp: 102, stress: 14, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。Red Queen與Devil Breaker讓連段更快啟動。", signatureCardId: "devil-breaker-buster", unlock: "devil-may-cry-5" },
    { id: "v-dmc5", name: "V", role: "魔獸使詩人", faction: "惡魔獵人", factionId: "devil-hunter", maxHp: 76, stress: 8, energyContribution: 2, passiveId: "intent-draw", passiveText: "敵人準備防禦或施加壓力時，回合開始額外抽 1 張牌。Shadow與Griffon會逼出敵人的破綻。", signatureCardId: "nightmare-summon", unlock: "devil-may-cry-5" },
    { id: "dante-dmc5", name: "但丁", role: "傳奇魔劍士", faction: "惡魔獵人", factionId: "devil-hunter", maxHp: 116, stress: 10, energyContribution: -1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。Style Switch讓重擊更穩定。", signatureCardId: "sin-devil-trigger", unlock: "devil-may-cry-5" },
    { id: "gintoki-sakata", name: "坂田銀時", role: "萬事屋白夜叉", faction: "銀魂", factionId: "gintama", maxHp: 106, stress: 14, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。洞爺湖木刀適合正面爆發。", signatureCardId: "gintoki-toya-lake-cleave", unlock: "gintama-yoshiwara" },
    { id: "shinpachi-shimura", name: "志村新八", role: "萬事屋吐槽支援", faction: "銀魂", factionId: "gintama", maxHp: 78, stress: 9, energyContribution: 3, passiveId: "first-support-draw", passiveText: "每回合第一張支援牌額外抽 1 張牌。吐槽能把混亂重新拉回隊形。", signatureCardId: "shinpachi-glasses-retort", unlock: "gintama-yoshiwara" },
    { id: "kagura-yato", name: "神樂", role: "夜兔傘砲少女", faction: "銀魂", factionId: "gintama", maxHp: 110, stress: 16, energyContribution: 0, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。夜兔體術能把戰線打散。", signatureCardId: "kagura-yato-umbrella", unlock: "gintama-yoshiwara" },
    { id: "tsukuyo-hyakka", name: "月詠", role: "百華苦無首領", faction: "銀魂", factionId: "gintama", maxHp: 92, stress: 11, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。百華的苦無專打防線縫隙。", signatureCardId: "tsukuyo-kunai-rain", unlock: "gintama-yoshiwara" },
    { id: "toshirou-hijikata", name: "土方十四郎", role: "真選組鬼之副長", faction: "銀魂", factionId: "gintama", maxHp: 100, stress: 12, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。副長會把隊形壓回正面。", signatureCardId: "hijikata-shinsengumi-charge", unlock: "gintama-yoshiwara" },
    { id: "sougo-okita", name: "沖田總悟", role: "真選組一番隊", faction: "銀魂", factionId: "gintama", maxHp: 90, stress: 13, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。火箭筒總會在最不講理的位置開火。", signatureCardId: "okita-bazooka-feint", unlock: "gintama-yoshiwara" },
    { id: "kotaro-katsura", name: "桂小太郎", role: "攘夷戰術家", faction: "銀魂", factionId: "gintama", maxHp: 86, stress: 8, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。攘夷作戰總能先準備另一條逃路。", signatureCardId: "katsura-joyo-bomb-plan", unlock: "gintama-final-war" },
    { id: "shinsuke-takasugi", name: "高杉晉助", role: "鬼兵隊斬幕者", faction: "銀魂", factionId: "gintama", maxHp: 96, stress: 18, energyContribution: 0, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。鬼兵隊會把破綻放大成斬幕口。", signatureCardId: "takasugi-kiheitai-rend", unlock: "gintama-final-war" },
    { id: "tony-stark", name: "托尼·史塔克", role: "鋼鐵裝甲戰術家", faction: "復仇者", factionId: "avengers", maxHp: 96, stress: 12, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。裝甲火控會把戰場資訊直接轉成攻擊窗口。", signatureCardId: "mark-seven-repulsor-barrage", unlock: "avengers-new-york" },
    { id: "steve-rogers", name: "史蒂夫·羅傑斯", role: "盾牌隊長", faction: "復仇者", factionId: "avengers", maxHp: 112, stress: 8, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。隊長會把所有人重新拉回陣線。", signatureCardId: "captain-shield-rally", unlock: "avengers-new-york" },
    { id: "thor-odinson", name: "索爾", role: "雷神", faction: "復仇者", factionId: "avengers", maxHp: 120, stress: 10, energyContribution: -1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。雷霆會替重擊打開缺口。", signatureCardId: "mjolnir-lightning-storm", unlock: "avengers-new-york" },
    { id: "bruce-banner-hulk", name: "布魯斯·班納", role: "浩克伽瑪巨人", faction: "復仇者", factionId: "avengers", maxHp: 128, stress: 22, energyContribution: -1, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。浩克落地時不會只有一個敵人倒下。", signatureCardId: "hulk-smash-leap", unlock: "avengers-new-york" },
    { id: "natasha-romanoff", name: "娜塔莎·羅曼諾夫", role: "黑寡婦特工", faction: "復仇者", factionId: "avengers", maxHp: 84, stress: 9, energyContribution: 2, passiveId: "first-support-draw", passiveText: "每回合第一張支援牌額外抽 1 張牌。她會在混亂中先找到能活下來的路線。", signatureCardId: "widow-bite-lockdown", unlock: "avengers-new-york" },
    { id: "clint-barton", name: "克林特·巴頓", role: "鷹眼精準射手", faction: "復仇者", factionId: "avengers", maxHp: 86, stress: 11, energyContribution: 2, passiveId: "first-ranged-pierce", passiveText: "每回合第一張攻擊牌傷害 +4。鷹眼會把第一箭射進最薄的裝甲縫隙。", signatureCardId: "hawkeye-trick-shot", unlock: "avengers-new-york" },
    { id: "clark-kent-superman", name: "克拉克·肯特", role: "氪星之子", faction: "正義黎明", factionId: "justice-dawn", maxHp: 134, stress: 10, energyContribution: -1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。太陽能量會把正面衝擊推成壓倒性破口。", signatureCardId: "superman-heat-vision-dive", unlock: "batman-v-superman" },
    { id: "bruce-wayne-batman", name: "布魯斯·韋恩", role: "黑暗騎士戰術家", faction: "正義黎明", factionId: "justice-dawn", maxHp: 98, stress: 14, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。蝙蝠洞預案會把恐懼變成可執行步驟。", signatureCardId: "batman-kryptonite-trap", unlock: "batman-v-superman" },
    { id: "diana-prince-wonder-woman", name: "黛安娜·普林斯", role: "亞馬遜神戰士", faction: "正義黎明", factionId: "justice-dawn", maxHp: 118, stress: 8, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。亞馬遜戰技擅長在敵人失衡時切入。", signatureCardId: "wonder-woman-lasso-smite", unlock: "batman-v-superman" },
    { id: "raleigh-becket", name: "羅利·貝克特", role: "危險流浪者駕駛", faction: "環太平洋", factionId: "pacific-rim", maxHp: 108, stress: 14, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。神經共感會把重擊壓成機甲正拳。", signatureCardId: "gipsy-danger-plasma-caster", unlock: "pacific-rim-breach" },
    { id: "mako-mori", name: "森真子", role: "神經共感駕駛", faction: "環太平洋", factionId: "pacific-rim", maxHp: 96, stress: 8, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。她能在漂移雜訊裡抓住真正的反擊窗口。", signatureCardId: "mako-drift-counter", unlock: "pacific-rim-breach" },
    { id: "stacker-pentecost", name: "史塔克·潘特考斯特", role: "破碎穹頂指揮官", faction: "環太平洋", factionId: "pacific-rim", maxHp: 112, stress: 9, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。最後的命令會在怪獸登陸前先抵達。", signatureCardId: "pentecost-final-march", unlock: "pacific-rim-breach" },
    { id: "herc-hansen", name: "赫克·韓森", role: "尤里卡突擊駕駛", faction: "環太平洋", factionId: "pacific-rim", maxHp: 104, stress: 12, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。尤里卡的導彈會先打穿最厚的甲殼。", signatureCardId: "striker-eureka-missile-run", unlock: "pacific-rim-breach" },
    { id: "max-rockatansky", name: "麥斯·洛克坦斯基", role: "荒原求生者", faction: "狂怒公路", factionId: "fury-road", maxHp: 100, stress: 20, energyContribution: 0, passiveId: "last-chance", passiveText: "每場戰鬥首次受到致命傷害時保留 1 生命。荒原上的活路通常只剩最後一口氣。", signatureCardId: "max-shotgun-road-duel", unlock: "fury-road-war-rig" },
    { id: "imperator-furiosa", name: "芙莉歐莎", role: "戰爭車隊指揮", faction: "狂怒公路", factionId: "fury-road", maxHp: 110, stress: 10, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。戰爭車會把隊伍重新推回正面。", signatureCardId: "furiosa-war-rig-breakthrough", unlock: "fury-road-war-rig" },
    { id: "nux-war-boy", name: "納克斯", role: "戰爭男孩突擊手", faction: "狂怒公路", factionId: "fury-road", maxHp: 92, stress: 24, energyContribution: 0, passiveId: "opening-overdrive", passiveText: "每場戰鬥第一回合額外獲得 2 能量，但自身壓力 +8。他會把死亡衝鋒當成開場白。", signatureCardId: "nux-witness-me-charge", unlock: "fury-road-war-rig" },
    { id: "capable", name: "卡帕布", role: "荒原救援者", faction: "狂怒公路", factionId: "fury-road", maxHp: 84, stress: 8, energyContribution: 3, passiveId: "turn-stress-relief", passiveText: "回合開始時全隊壓力 -2。她能在狂熱追逐裡留下仍像人的聲音。", signatureCardId: "capable-redemption-signal", unlock: "fury-road-war-rig" },
    { id: "leon-kennedy", name: "里昂·S·甘迺迪", role: "總統特勤生還者", faction: "生化危機6", factionId: "re6", maxHp: 106, stress: 11, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。特勤訓練會先打穿感染體的衝鋒點。", signatureCardId: "leon-wing-shooter-quickshot", unlock: "resident-evil-6-c-virus" },
    { id: "helena-harper", name: "海蓮娜·哈珀", role: "特勤霰彈突入手", faction: "生化危機6", factionId: "re6", maxHp: 96, stress: 13, energyContribution: 0, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。海德拉霰彈會把包圍線一起震開。", signatureCardId: "helena-hydra-breaker", unlock: "resident-evil-6-c-virus" },
    { id: "chris-redfield", name: "克里斯·雷德菲爾", role: "BSAA突擊隊長", faction: "生化危機6", factionId: "re6", maxHp: 118, stress: 16, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。BSAA隊長會把槍線壓回正面。", signatureCardId: "chris-bsaa-fireline", unlock: "resident-evil-6-c-virus" },
    { id: "piers-nivans", name: "皮爾斯·尼凡斯", role: "BSAA精準狙擊手", faction: "生化危機6", factionId: "re6", maxHp: 88, stress: 14, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。皮爾斯會把重火力壓到最脆弱的核心。", signatureCardId: "piers-anti-materiel-sacrifice", unlock: "resident-evil-6-c-virus" },
    { id: "jake-muller", name: "傑克·穆勒", role: "抗體血脈格鬥者", faction: "生化危機6", factionId: "re6", maxHp: 112, stress: 18, energyContribution: 0, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。威斯卡血脈會追著病毒弱點打。", signatureCardId: "jake-wesker-blood-combo", unlock: "resident-evil-6-c-virus" },
    { id: "sherry-birkin", name: "雪莉·柏金", role: "G病毒再生者", faction: "生化危機6", factionId: "re6", maxHp: 92, stress: 8, energyContribution: 3, passiveId: "turn-heal-lowest", passiveText: "回合開始時，治療生命比例最低的隊員 3 點生命。她的再生能力會穩住最危險的傷口。", signatureCardId: "sherry-g-virus-regeneration", unlock: "resident-evil-6-c-virus" },
    { id: "ada-wong", name: "艾達·王", role: "紅衣弩箭特工", faction: "生化危機6", factionId: "re6", maxHp: 90, stress: 9, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。她總在第二個角度開槍。", signatureCardId: "ada-crossbow-shadow", unlock: "resident-evil-6-c-virus" },
    { id: "bsaa-agent", name: "BSAA特工", role: "合作掩護隊員", faction: "生化危機6", factionId: "re6", maxHp: 94, stress: 10, energyContribution: 3, passiveId: "first-support-draw", passiveText: "每回合第一張支援牌額外抽 1 張牌。合作掩護能把混亂變成下一個射擊窗口。", signatureCardId: "agent-coop-cover-fire", unlock: "resident-evil-6-c-virus" },
    { id: "tarnished-elden-lord", name: "褪色者", role: "艾爾登之王候選", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 118, stress: 18, energyContribution: 0, passiveId: "opening-overdrive", passiveText: "每場戰鬥第一回合額外獲得 2 能量，但自身壓力 +8。賜福會把第一步推成必須賭命的破局。", signatureCardId: "tarnished-elden-lord-strike", unlock: "elden-ring-hell-run" },
    { id: "melina-kindling-maiden", name: "梅琳娜", role: "火種引導者", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 88, stress: 7, energyContribution: 3, passiveId: "turn-stress-relief", passiveText: "回合開始時全隊壓力 -2。她的低語會把崩潰邊緣重新拉回賜福旁。", signatureCardId: "melina-kindling-flame", unlock: "elden-ring-hell-run" },
    { id: "ranni-dark-moon", name: "菈妮", role: "暗月魔女", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 84, stress: 6, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。暗月契約會先改寫敵人的行動軌跡。", signatureCardId: "ranni-dark-moon-rite", unlock: "elden-ring-hell-run" },
    { id: "blaidd-half-wolf", name: "布萊澤", role: "半狼王劍士", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 108, stress: 12, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。王室巨劍只需要一次完整揮下。", signatureCardId: "blaidd-royal-greatsword", unlock: "elden-ring-hell-run" },
    { id: "millicent-valkyrie", name: "米莉森", role: "腐敗劍舞者", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 96, stress: 14, energyContribution: 0, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。腐敗之花會逼敵人露出下一個傷口。", signatureCardId: "millicent-scarlet-waterfowl", unlock: "elden-ring-hell-run" },
    { id: "alexander-warrior-jar", name: "壺戰士亞歷山大", role: "戰士壺", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 122, stress: 10, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。戰士壺會把自己頂在最危險的位置。", signatureCardId: "alexander-jar-cannon-charge", unlock: "elden-ring-hell-run" },
    { id: "black-knife-tiche", name: "黑刀狄希", role: "死亡符文刺客", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 90, stress: 9, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。黑刀會在第二道陰影裡割開生命線。", signatureCardId: "tiche-destined-death", unlock: "elden-ring-hell-run" },
    { id: "nepheli-loux", name: "涅斐麗·露", role: "風暴斧戰士", faction: "艾爾登法環", factionId: "elden-ring", maxHp: 104, stress: 11, energyContribution: 0, passiveId: "first-attack-splash", passiveText: "每回合第一張單體攻擊牌，對其他敵人造成 3 點傷害。風暴斧會把第一個落點炸成整片缺口。", signatureCardId: "nepheli-stormhawk-axe", unlock: "elden-ring-hell-run" },
    { id: "yuji-itadori", name: "虎杖悠仁", role: "宿儺容器黑閃拳手", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 112, stress: 16, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。黑閃的節奏會把近身戰推到失控邊緣。", signatureCardId: "yuji-black-flash-core", unlock: "jujutsu-kaisen-shibuya" },
    { id: "megumi-fushiguro", name: "伏黑惠", role: "十種影法術師", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 88, stress: 12, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。影子裡永遠藏著下一個式神或退路。", signatureCardId: "megumi-chimera-shadow-garden", unlock: "jujutsu-kaisen-shibuya" },
    { id: "nobara-kugisaki", name: "釘崎野薔薇", role: "芻靈咒法釘錘手", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 82, stress: 13, energyContribution: 0, passiveId: "status-exploit", passiveText: "攻擊帶有負面狀態的敵人時，傷害 +6。共鳴會把敵人的破綻釘回本體。", signatureCardId: "nobara-resonance-hairpin", unlock: "jujutsu-kaisen-shibuya" },
    { id: "yuta-okkotsu", name: "乙骨憂太", role: "特級咒術師與里香", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 118, stress: 9, energyContribution: 3, passiveId: "first-support-draw", passiveText: "每回合第一張支援牌額外抽 1 張牌。里香與反轉術式讓他能同時救人和壓制。", signatureCardId: "yuta-rika-copy", unlock: "jujutsu-kaisen-shibuya" },
    { id: "maki-zenin", name: "禪院真希", role: "天與咒縛咒具使", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 108, stress: 10, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。沒有咒力的身體反而切進規則死角。", signatureCardId: "maki-playful-cloud", unlock: "jujutsu-kaisen-shibuya" },
    { id: "toge-inumaki", name: "狗卷棘", role: "咒言師", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 74, stress: 8, energyContribution: 3, passiveId: "intent-draw", passiveText: "敵人準備防禦或施加壓力時，回合開始額外抽 1 張牌。咒言會在敵意成形前先壓住喉嚨。", signatureCardId: "toge-cursed-speech-crush", unlock: "jujutsu-kaisen-shibuya" },
    { id: "panda-jjk", name: "熊貓", role: "咒骸三核心鬥士", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 116, stress: 8, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。三核心讓他能替隊伍頂住第一波崩線。", signatureCardId: "panda-gorilla-mode", unlock: "jujutsu-kaisen-shibuya" },
    { id: "nanami-kento", name: "七海建人", role: "十劃咒法術師", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 96, stress: 7, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。七三分點會把敵人的硬度拆成可計算弱點。", signatureCardId: "nanami-ratio-overtime", unlock: "jujutsu-kaisen-shibuya" },
    { id: "aoi-todo", name: "東堂葵", role: "不義遊戲換位手", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 110, stress: 14, energyContribution: 0, passiveId: "fourth-card-energy", passiveText: "每回合打出第四張牌時，獲得 1 點能量。拍手換位會把戰鬥節拍切到下一格。", signatureCardId: "aoi-todo-boogie-woogie", unlock: "jujutsu-kaisen-shibuya" },
    { id: "choso", name: "脹相", role: "咒胎九相圖長兄", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 102, stress: 11, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透敵方護甲。穿血會沿著最短路線貫穿防線。", signatureCardId: "choso-piercing-blood", unlock: "jujutsu-kaisen-shibuya" },
    { id: "hakari-kinji", name: "秤金次", role: "坐殺博徒不死賭徒", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 124, stress: 18, energyContribution: 0, passiveId: "last-chance", passiveText: "每場戰鬥首次受到致命傷害時保留 1 生命。只要大獎還在轉，他就不會承認敗北。", signatureCardId: "hakari-jackpot-domain", unlock: "jujutsu-kaisen-shibuya" },
    { id: "higuruma-hiromi", name: "日車寬見", role: "死滅回游裁判術師", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 92, stress: 9, energyContribution: 2, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。領域審判會先把敵人的規則攤在桌面上。", signatureCardId: "higuruma-deadly-sentencing", unlock: "jujutsu-kaisen-shibuya" },
    { id: "satoru-gojo", name: "五條悟", role: "最強六眼無下限術師", faction: "咒術回戰", factionId: "jujutsu-kaisen", maxHp: 150, stress: 4, energyContribution: -1, passiveId: "opening-forecast", passiveText: "隱藏人物。每場戰鬥第一回合額外抽 2 張牌；六眼與無下限讓他成為主神也必須重新估算的戰力。", signatureCardId: "satoru-gojo-limitless-void", unlock: "hidden-prison-realm", hidden: true }

  ];

  const playerProfessions = [
    { id: "emergency-medic", name: "文員", archetype: "智慧", role: "文員", maxHp: 58, stress: 8, energyContribution: 1, passiveText: "長時間整理表格、文件與突發指令的人，最懂得把混亂分成一格一格處理。", cardIds: ["player-medic-hemostatic-cut", "player-medic-adrenaline-shot", "player-medic-golden-four-minutes"] },
    { id: "systems-engineer", name: "黑客", archetype: "智慧", role: "黑客", maxHp: 56, stress: 9, energyContribution: 1, passiveText: "習慣在看不見的系統裡找後門，白光降臨後，連恐懼都像一段可拆的程式。", cardIds: ["player-engineer-em-short", "player-engineer-overload-script", "player-engineer-battle-model"] },
    { id: "criminal-profiler", name: "犯罪側寫師", archetype: "智慧", role: "犯罪側寫師", maxHp: 60, stress: 7, energyContribution: 1, passiveText: "看一眼足跡、停頓與呼吸，就知道下一秒誰會先動。", cardIds: ["player-profiler-weakpoint-mark", "player-profiler-interrogate-rhythm", "player-profiler-behavior-read"] },
    { id: "archaeologist", name: "平面設計師", archetype: "智慧", role: "平面設計師", maxHp: 60, stress: 10, energyContribution: 1, passiveText: "每天和版面、留白、色塊與 deadline 對峙的人，會本能地找出場景裡最不協調的位置。", cardIds: ["player-archaeologist-stone-toss", "player-archaeologist-symbol-blast", "player-archaeologist-ruin-scan"] },
    { id: "retired-mercenary", name: "退役傭兵", archetype: "力量", role: "退役傭兵", maxHp: 76, stress: 14, energyContribution: 1, passiveText: "曾經在火線裡找出口的人，聽見槍聲時反而比沉默時更冷靜。", cardIds: ["player-merc-close-burst", "player-merc-breach-sweep", "player-merc-tactical-cover"] },
    { id: "fire-rescuer", name: "地盤工人", archetype: "力量", role: "地盤工人", maxHp: 78, stress: 12, energyContribution: 1, passiveText: "在棚架、混凝土與噪音裡磨出來的身體，知道哪裡能借力，哪裡會塌。", cardIds: ["player-firefighter-breaching-axe", "player-firefighter-water-jet", "player-firefighter-rescue-line"] },
    { id: "underground-boxer", name: "地下拳手", archetype: "力量", role: "地下拳手", maxHp: 82, stress: 16, energyContribution: 1, passiveText: "靠身體記住痛覺與距離的人，越接近崩潰，拳頭越像條件反射。", cardIds: ["player-boxer-heavy-open", "player-boxer-rib-break", "player-boxer-hard-guard"] },
    { id: "parkour-courier", name: "外賣速遞員", archetype: "技巧", role: "外賣速遞員", maxHp: 62, stress: 11, energyContribution: 1, passiveText: "在窄巷、雨夜、升降機與催單聲中穿行的人，對路線有近乎本能的判斷。", cardIds: ["player-courier-wall-kick", "player-courier-slide-throat", "player-courier-extreme-route"] },
    { id: "stage-magician", name: "便利店收銀員", archetype: "技巧", role: "便利店收銀員", maxHp: 60, stress: 9, energyContribution: 1, passiveText: "在夜班櫃檯後看過太多失眠、醉意與奇怪客人，手比表情更快。", cardIds: ["player-magician-sleeve-knife", "player-magician-flash-point", "player-magician-misdirection"] },
    { id: "stunt-double", name: "殺手", archetype: "技巧", role: "殺手", maxHp: 66, stress: 13, energyContribution: 1, passiveText: "不問原因，只看距離、光線、出口，以及目標露出的那半秒。", cardIds: ["player-stunt-flip-kick", "player-stunt-wire-counter", "player-stunt-danger-move"] }
  ];

  const playerPersonalities = [
    { id: "calm", name: "冷靜", cardId: "player-personality-calm", text: "越危險越能降噪，讓隊伍重新聽見自己的呼吸。" },
    { id: "hotblood", name: "熱血", cardId: "player-personality-hotblood", text: "恐懼來得越快，衝鋒也越快。" },
    { id: "cautious", name: "謹慎", cardId: "player-personality-cautious", text: "先留退路，再談勝利。" },
    { id: "curious", name: "好奇", cardId: "player-personality-curious", text: "就算是怪物，也一定有能被觀察到的規律。" },
    { id: "selfless", name: "利他", cardId: "player-personality-selfless", text: "第一反應不是逃，而是把別人拉出火線。" },
    { id: "solitary", name: "孤僻", cardId: "player-personality-solitary", text: "習慣一個人站在死角，反而更不容易被命運抓住。" },
    { id: "obsessive", name: "偏執", cardId: "player-personality-obsessive", text: "同一個結論會被反覆推演，直到找到唯一可行解。" },
    { id: "humorous", name: "幽默", cardId: "player-personality-humorous", text: "在死亡面前還能吐槽的人，至少能讓手不抖。" },
    { id: "cruel", name: "殘酷", cardId: "player-personality-cruel", text: "不把怪物當謎題，只當作必須補刀的目標。" },
    { id: "conviction", name: "信念", cardId: "player-personality-conviction", text: "白光可以把人丟進地獄，但不能命令你後退。" }
  ];

  const customStats = [
    { id: "strength", name: "力量", shortName: "力", text: "每 100 點，所有攻擊牌傷害 +1。" },
    { id: "intelligence", name: "智力", shortName: "智", text: "每 100 點，戰鬥能量 +1。" },
    { id: "technique", name: "技巧", shortName: "技", text: "每 100 點，第一回合手牌 +1。" },
    { id: "luck", name: "運氣", shortName: "運", text: "每 100 點，暴擊傷害 +50%。" },
    { id: "speed", name: "速度", shortName: "速", text: "每 100 點，第一回合可免費打出 1 張手牌。" },
    { id: "stamina", name: "體力", shortName: "體", text: "每 100 點，最大生命 +10。" }
  ];

  const playerProfessionStats = {
    "emergency-medic": { strength: 45, intelligence: 85, technique: 60, luck: 55, speed: 50, stamina: 55 },
    "systems-engineer": { strength: 40, intelligence: 95, technique: 65, luck: 55, speed: 55, stamina: 45 },
    "criminal-profiler": { strength: 45, intelligence: 85, technique: 75, luck: 65, speed: 55, stamina: 50 },
    archaeologist: { strength: 45, intelligence: 80, technique: 80, luck: 60, speed: 55, stamina: 55 },
    "retired-mercenary": { strength: 85, intelligence: 55, technique: 70, luck: 50, speed: 65, stamina: 80 },
    "fire-rescuer": { strength: 90, intelligence: 45, technique: 55, luck: 50, speed: 55, stamina: 90 },
    "underground-boxer": { strength: 95, intelligence: 45, technique: 65, luck: 50, speed: 60, stamina: 85 },
    "parkour-courier": { strength: 55, intelligence: 50, technique: 75, luck: 60, speed: 95, stamina: 65 },
    "stage-magician": { strength: 50, intelligence: 60, technique: 85, luck: 70, speed: 65, stamina: 55 },
    "stunt-double": { strength: 70, intelligence: 60, technique: 90, luck: 55, speed: 85, stamina: 60 }
  };

  const customTags = [
    { id: "vampire-seed", name: "初階血族", family: "血族", tier: "B", cost: 2400, art: "./src/assets/generated/skill-blood-awakening.webp", text: "暴擊倍率 1.5。每打出一張攻擊牌，全隊恢復 2 生命。", effects: { criticalMultiplier: 1.5, healOwnerOnAttack: 2 } },
    { id: "vampire-count", name: "伯爵血核", family: "血族", tier: "A", cost: 6600, art: "./src/assets/generated/character-zheng-zha.webp", text: "單體攻擊命中帶狀態敵人時傷害 +4，暴擊倍率 1.8。", effects: { statusExploitBonus: 4, criticalMultiplier: 1.8 } },
    { id: "inner-qi-breath", name: "內功吐納", family: "內功", tier: "B", cost: 2200, art: "./src/assets/generated/skill-jy-yiyang-finger.webp", text: "回合開始全隊獲得 2 護甲；每回合第一張戰術牌抽 1 張。", effects: { turnBlockAll: 2, firstTacticDraw: 1 } },
    { id: "nine-yang-mantra", name: "九陽心法", family: "武俠心法", tier: "A", cost: 7000, art: "./src/assets/generated/source-cover-jinyong.webp", text: "回合開始全隊恢復 2 生命並降低 1 壓力。", effects: { turnHealAll: 2, turnReduceStressAll: 1 } },
    { id: "dugu-sword-intent", name: "獨孤劍意", family: "武俠心法", tier: "A", cost: 7600, art: "./src/assets/generated/skill-jy-dugu-nine-swords.webp", text: "每回合第一張攻擊牌穿甲；所有攻擊牌傷害 +2。", effects: { firstAttackPierce: 1, attackBonus: 2 } },
    { id: "spider-sense", name: "蜘蛛感應", family: "蜘蛛強化", tier: "B", cost: 2600, art: "./src/assets/generated/skill-er-bloodhound-step.webp", text: "開場獲得 1 次閃避；第一回合手牌 +1。", effects: { openingEvade: 1, openingDraw: 1 } },
    { id: "spider-web-combo", name: "蛛絲連擊", family: "蜘蛛強化", tier: "A", cost: 6800, art: "./src/assets/generated/skill-odm-dual-blade-slash.webp", text: "每回合第 3 張牌抽 1 張，全隊各獲得 1 次閃避。", effects: { thirdCardDraw: 1, thirdCardEvadeOwner: 1 } },
    { id: "super-soldier-serum", name: "超級血清", family: "超級血清", tier: "B", cost: 3000, art: "./src/assets/generated/character-steve-rogers.webp", text: "最大生命 +10；回合開始全隊獲得 2 護甲。", effects: { maxHp: 10, turnBlockAll: 2 } },
    { id: "gamma-rage-cell", name: "伽瑪怒細胞", family: "超級血清", tier: "A", cost: 7600, art: "./src/assets/generated/character-bruce-banner-hulk.webp", text: "所有攻擊牌傷害 +3；回合開始全隊壓力 +1。", effects: { attackBonus: 3, turnStressAll: 1 } },
    { id: "t-virus-adaptation", name: "T病毒適應", family: "病毒", tier: "B", cost: 2600, art: "./src/assets/generated/scenario-resident-evil-6-c-virus.webp", text: "每回合第一張攻擊牌使命中目標中毒 4 點。", effects: { firstAttackPoison: 4 } },
    { id: "g-virus-regeneration", name: "G病毒再生", family: "病毒", tier: "A", cost: 7200, art: "./src/assets/generated/skill-sherry-g-virus-regeneration.webp", text: "最大生命 +10。回合開始時全隊恢復 4 生命。", effects: { turnHealOwner: 4, maxHp: 10 } },
    { id: "c-virus-antibody", name: "C病毒抗體", family: "病毒", tier: "A", cost: 7400, art: "./src/assets/generated/equipment-c-virus-antibody-serum.webp", text: "單體攻擊命中帶狀態敵人時傷害 +5。回合開始全隊恢復 1 生命。", effects: { statusExploitBonus: 5, turnHealAll: 1 } },
    { id: "toxin-craft", name: "毒素調製", family: "毒素", tier: "B", cost: 2300, art: "./src/assets/generated/enemy-jy-poison-cultist.webp", text: "所有攻擊牌使命中目標中毒 2 點。", effects: { attackPoison: 2 } },
    { id: "black-flame-seed", name: "黑炎火種", family: "燃燒", tier: "B", cost: 2800, art: "./src/assets/generated/skill-black-flame-annihilation.webp", text: "每回合第一張攻擊牌使命中目標燃燒 4 點。", effects: { firstAttackBurn: 4 } },
    { id: "hinokami-breath", name: "火之神神樂", family: "呼吸法", tier: "A", cost: 7800, art: "./src/assets/generated/skill-hinokami-water-dragon.webp", text: "攻擊牌傷害 +2，第一張攻擊牌額外燃燒 6 點。", effects: { attackBonus: 2, firstAttackBurn: 6 } },
    { id: "nichirin-focus", name: "日輪刀專注", family: "呼吸法", tier: "B", cost: 2500, art: "./src/assets/generated/equipment-tanjiro-nichirin-blade.webp", text: "每回合第一張攻擊牌穿甲。", effects: { firstAttackPierce: 1 } },
    { id: "demon-slayer-mark", name: "斑紋覺醒", family: "呼吸法", tier: "S", cost: 11800, art: "./src/assets/generated/character-tanjiro-kamado.webp", text: "暴擊倍率 2；每回合第 5 張牌全隊恢復 4 生命。", effects: { criticalMultiplier: 2, fifthCardHealAll: 4 } },
    { id: "titan-shifter", name: "巨人化因子", family: "巨人", tier: "A", cost: 8200, art: "./src/assets/generated/character-eren-yeager.webp", text: "最大生命 +20；每回合第 5 張牌對所有敵人造成 5 穿甲傷害。", effects: { maxHp: 20, fifthCardDamageAll: 5 } },
    { id: "ackerman-instinct", name: "阿克曼本能", family: "巨人", tier: "A", cost: 7600, art: "./src/assets/generated/character-mikasa-ackerman.webp", text: "每回合第 2 張牌追加 6 穿甲傷害。", effects: { secondCardDamage: 6 } },
    { id: "nine-tail-chakra", name: "九尾查克拉", family: "查克拉", tier: "A", cost: 8200, art: "./src/assets/generated/character-naruto-uzumaki.webp", text: "第一回合能量 +1；每回合第 5 張牌抽 1 張。", effects: { openingEnergy: 1, fifthCardDraw: 1 } },
    { id: "sharingan-prediction", name: "寫輪眼預判", family: "瞳術", tier: "A", cost: 8000, art: "./src/assets/generated/scenario-naruto-final-valley.webp", text: "開場閃避 +1；每回合第一張戰術牌使全體敵人虛弱 3 點。", effects: { openingEvade: 1, firstTacticWeakAll: 3 } },
    { id: "soul-reaper-shunpo", name: "死神瞬步", family: "死神", tier: "B", cost: 3200, art: "./src/assets/generated/character-ichigo-kurosaki.webp", text: "第一回合可額外免費打出 1 張手牌。", effects: { openingFreePlays: 1 } },
    { id: "getsuga-edge", name: "月牙刀壓", family: "死神", tier: "A", cost: 7800, art: "./src/assets/generated/skill-final-getsuga-tensho.webp", text: "攻擊牌傷害 +3；每回合第一張攻擊牌穿甲。", effects: { attackBonus: 3, firstAttackPierce: 1 } },
    { id: "observation-haki", name: "見聞色霸氣", family: "霸氣", tier: "B", cost: 3100, art: "./src/assets/generated/skill-probability-swindle.webp", text: "開場抽 1 張牌；每場戰鬥開場閃避 +1。", effects: { openingDraw: 1, openingEvade: 1 } },
    { id: "rubber-body", name: "橡膠之身", family: "惡魔果實", tier: "A", cost: 7400, art: "./src/assets/generated/character-luffy-nika.webp", text: "最大生命 +15；回合開始全隊壓力 -1。", effects: { maxHp: 15, turnReduceStressAll: 1 } },
    { id: "saiyan-battle-blood", name: "賽亞戰鬥血", family: "賽亞人", tier: "S", cost: 12800, art: "./src/assets/generated/character-son-goku.webp", text: "攻擊牌傷害 +4；生命低於一半時額外 +3。", effects: { attackBonus: 4, lowHpAttackBonus: 3 } },
    { id: "truth-gate-alchemy", name: "真理之門鍊成", family: "鍊金術", tier: "A", cost: 8400, art: "./src/assets/generated/skill-truth-gate-alchemy.webp", text: "每回合第一張戰術牌抽 1 張並獲得 1 能量。", effects: { firstTacticDraw: 1, firstTacticEnergy: 1 } },
    { id: "flame-alchemy-array", name: "焰之鍊成陣", family: "鍊金術", tier: "A", cost: 7800, art: "./src/assets/generated/skill-roy-flame-alchemy.webp", text: "每回合第一張攻擊牌燃燒 +6；攻擊牌傷害 +1。", effects: { firstAttackBurn: 6, attackBonus: 1 } },
    { id: "alkahestry-circulation", name: "煉丹術循環", family: "鍊金術", tier: "B", cost: 3600, art: "./src/assets/generated/skill-fma-alkahestry-rebuild.webp", text: "回合開始全隊恢復 1 生命並獲得 2 護甲。", effects: { turnHealAll: 1, turnBlockAll: 2 } },
    { id: "nen-ren", name: "念能力·練", family: "念能力", tier: "B", cost: 2900, art: "./src/assets/generated/skill-jajanken-covenant.webp", text: "所有攻擊牌傷害 +1；回合開始全隊護甲 +1。", effects: { attackBonus: 1, turnBlockAll: 1 } },
    { id: "nen-gyo", name: "念能力·凝", family: "念能力", tier: "A", cost: 7000, art: "./src/assets/generated/character-gon-freecss.webp", text: "單體攻擊命中帶狀態敵人時傷害 +4。第一張攻擊牌穿甲。", effects: { statusExploitBonus: 4, firstAttackPierce: 1 } },
    { id: "dual-blade-system", name: "二刀流系統", family: "遊戲技能", tier: "A", cost: 7600, art: "./src/assets/generated/character-kirito-kazuto.webp", text: "每回合第 2 張牌追加 5 穿甲傷害；第 3 張牌抽 1 張。", effects: { secondCardDamage: 5, thirdCardDraw: 1 } },
    { id: "devil-trigger", name: "魔人化", family: "惡魔獵人", tier: "A", cost: 8200, art: "./src/assets/generated/skill-sin-devil-trigger.webp", text: "暴擊倍率 1.8。每打出一張攻擊牌，全隊恢復 3 生命。", effects: { criticalMultiplier: 1.8, healOwnerOnAttack: 3 } },
    { id: "royal-guard-style", name: "皇家防禦風格", family: "惡魔獵人", tier: "B", cost: 3400, art: "./src/assets/generated/skill-guard-stance.webp", text: "開場全隊護甲 +5；每回合第一張防護牌使敵人虛弱 3 點。", effects: { openingBlockAll: 5, firstGuardWeakAll: 3 } },
    { id: "elden-rune-graft", name: "大盧恩接枝", family: "交界地", tier: "S", cost: 13000, art: "./src/assets/generated/character-tarnished-elden-lord.webp", text: "第一回合能量 +1，最大生命 +20，回合開始壓力 +1。", effects: { openingEnergy: 1, maxHp: 20, turnStressAll: 1 } },
    { id: "bloodhound-step", name: "獵犬步伐", family: "交界地", tier: "A", cost: 7600, art: "./src/assets/generated/skill-er-bloodhound-step.webp", text: "第一回合可額外免費打出 1 張手牌；開場閃避 +1。", effects: { openingFreePlays: 1, openingEvade: 1 } },
    { id: "scarlet-rot-bloom", name: "猩紅腐敗花", family: "交界地", tier: "S", cost: 12600, art: "./src/assets/generated/skill-er-scarlet-aeonia.webp", text: "攻擊使目標中毒 4 點；毒與燃燒同時存在時額外腐蝕 3 傷害。", effects: { attackPoison: 4, poisonBurnDeepen: 3 } },
    { id: "dark-moon-rite", name: "暗月儀式", family: "交界地", tier: "A", cost: 8000, art: "./src/assets/generated/character-ranni-dark-moon.webp", text: "第一張戰術牌使所有敵人虛弱 4 點並抽 1 張牌。", effects: { firstTacticWeakAll: 4, firstTacticDraw: 1 } },
    { id: "mako-infusion", name: "魔晄注入", family: "魔晄", tier: "A", cost: 7200, art: "./src/assets/generated/source-cover-ff7.webp", text: "第一回合能量 +1；攻擊牌傷害 +1。", effects: { openingEnergy: 1, attackBonus: 1 } },
    { id: "limit-break", name: "極限技槽", family: "魔晄", tier: "S", cost: 12400, art: "./src/assets/generated/skill-ff7-omnislash.webp", text: "每回合第 5 張牌造成 10 穿甲傷害並抽 1 張。", effects: { fifthCardDamageAll: 10, fifthCardDraw: 1 } },
    { id: "jaeger-drift", name: "獵人機甲漂移", family: "機甲同步", tier: "A", cost: 8200, art: "./src/assets/generated/scenario-pacific-rim-breach.webp", text: "開場全隊護甲 +8；第一回合能量 +1。", effects: { openingBlockAll: 8, openingEnergy: 1 } },
    { id: "war-rig-fury", name: "戰爭車狂飆", family: "荒原", tier: "B", cost: 3300, art: "./src/assets/generated/scenario-fury-road-war-rig.webp", text: "第一回合手牌 +1；每回合第 3 張牌全隊護甲 +3。", effects: { openingDraw: 1, thirdCardBlockAll: 3 } },
    { id: "predator-mark", name: "鐵血熱視標記", family: "獵手科技", tier: "A", cost: 7600, art: "./src/assets/generated/scenario-avp-pyramid.webp", text: "單體攻擊命中帶狀態敵人時傷害 +6。第一張攻擊牌穿甲。", effects: { statusExploitBonus: 6, firstAttackPierce: 1 } },
    { id: "xenomorph-adrenal", name: "異形腎上腺", family: "異形", tier: "B", cost: 3000, art: "./src/assets/generated/enemy-alien-warrior.webp", text: "每回合第 2 張牌追加 4 穿甲傷害；回合開始壓力 +1。", effects: { secondCardDamage: 4, turnStressAll: 1 } }
  ];

  const customMutations = [
    { id: "blood-virus-core", name: "逆種血核", requiredTags: ["vampire-seed", "t-virus-adaptation"], art: "./src/assets/generated/enemy-re6-bloodshot-pack.webp", text: "單體攻擊命中帶有中毒、燃燒、封鎖或虛弱的敵人時傷害 +8。每打出一張攻擊牌，全隊恢復 4 生命。", effects: { statusExploitBonus: 8, healOwnerOnAttack: 4 } },
    { id: "daywalker-symbiote", name: "日行共生體", requiredTags: ["vampire-count", "devil-trigger"], art: "./src/assets/generated/skill-venom-hive.webp", text: "暴擊倍率提升至 2.3。每打出一張攻擊牌，全隊恢復 4 生命。", effects: { criticalMultiplier: 2.3, healOwnerOnAttack: 4 } },
    { id: "spider-qi-step", name: "蛛影凌波", requiredTags: ["spider-sense", "inner-qi-breath"], art: "./src/assets/generated/skill-er-bloodhound-step.webp", text: "每回合第 3 張牌額外抽 1 張，全隊各獲得 1 次閃避。", effects: { thirdCardDraw: 1, thirdCardEvadeOwner: 1 } },
    { id: "spider-sharingan-web", name: "預判蛛網", requiredTags: ["spider-sense", "sharingan-prediction"], art: "./src/assets/generated/skill-probability-swindle.webp", text: "開場閃避 +1；第一張戰術牌使所有敵人虛弱 5 點。", effects: { openingEvade: 1, firstTacticWeakAll: 5 } },
    { id: "super-gamma-warform", name: "戰場綠巨化", requiredTags: ["super-soldier-serum", "gamma-rage-cell"], art: "./src/assets/generated/skill-hulk-smash-leap.webp", text: "最大生命 +30，攻擊牌傷害 +4，但回合開始全隊壓力 +1。", effects: { maxHp: 30, attackBonus: 4, turnStressAll: 1 } },
    { id: "black-sun-breath", name: "黑日呼吸", requiredTags: ["black-flame-seed", "hinokami-breath"], art: "./src/assets/generated/skill-flame-breathing-unknown-fire.webp", text: "每回合第一張攻擊牌燃燒 +10。單體攻擊命中帶狀態敵人時傷害 +5。", effects: { firstAttackBurn: 10, statusExploitBonus: 5 } },
    { id: "marked-nichirin", name: "斑紋赫刀", requiredTags: ["nichirin-focus", "demon-slayer-mark"], art: "./src/assets/generated/character-tanjiro-kamado.webp", text: "第一張攻擊牌穿甲且暴擊倍率至少 2.2。", effects: { firstAttackPierce: 1, criticalMultiplier: 2.2 } },
    { id: "ackerman-titan-break", name: "阿克曼反巨人骨架", requiredTags: ["titan-shifter", "ackerman-instinct"], art: "./src/assets/generated/character-levi-ackerman.webp", text: "第 2 張牌追加 10 穿甲傷害；開場閃避 +1。", effects: { secondCardDamage: 10, openingEvade: 1 } },
    { id: "sage-nine-tail", name: "仙狐查克拉", requiredTags: ["nine-tail-chakra", "nen-ren"], art: "./src/assets/generated/skill-kurama-rasenshuriken.webp", text: "第一回合能量 +1；第 5 張牌抽 1 張並造成 6 穿甲傷害。", effects: { openingEnergy: 1, fifthCardDraw: 1, fifthCardDamageAll: 6 } },
    { id: "sharingan-getsuga", name: "月牙瞳術", requiredTags: ["sharingan-prediction", "getsuga-edge"], art: "./src/assets/generated/scenario-bleach-false-karakura.webp", text: "第一張攻擊牌穿甲；第一張戰術牌使所有敵人虛弱 5 點。", effects: { firstAttackPierce: 1, firstTacticWeakAll: 5 } },
    { id: "nika-observation", name: "尼卡見聞色", requiredTags: ["observation-haki", "rubber-body"], art: "./src/assets/generated/character-luffy-nika.webp", text: "開場手牌 +2、閃避 +1，回合開始壓力 -1。", effects: { openingDraw: 2, openingEvade: 1, turnReduceStressAll: 1 } },
    { id: "saiyan-limit", name: "賽亞極限突破", requiredTags: ["saiyan-battle-blood", "limit-break"], art: "./src/assets/generated/character-son-goku.webp", text: "攻擊牌傷害 +6；第 5 張牌造成 12 穿甲傷害。", effects: { attackBonus: 6, fifthCardDamageAll: 12 } },
    { id: "truth-rune-array", name: "真理盧恩陣", requiredTags: ["truth-gate-alchemy", "elden-rune-graft"], art: "./src/assets/generated/enemy-er-radagon-elden-beast.webp", text: "第一張戰術牌抽 2 張並獲得 1 能量；最大生命 +15。", effects: { firstTacticDraw: 2, firstTacticEnergy: 1, maxHp: 15 } },
    { id: "flame-truth-array", name: "焰真理鍊成陣", requiredTags: ["truth-gate-alchemy", "flame-alchemy-array"], art: "./src/assets/generated/skill-roy-flame-alchemy.webp", text: "每回合第一張戰術牌抽 2 張，第一張攻擊牌燃燒 +10。單體攻擊命中帶狀態敵人時傷害 +4。", effects: { firstTacticDraw: 2, firstAttackBurn: 10, statusExploitBonus: 4 } },
    { id: "dragon-vein-alchemy", name: "龍脈等價循環", requiredTags: ["alkahestry-circulation", "inner-qi-breath"], art: "./src/assets/generated/skill-fma-alkahestry-rebuild.webp", text: "回合開始全隊恢復 2 生命並獲得 4 護甲；第一張戰術牌抽 1 張。", effects: { turnHealAll: 2, turnBlockAll: 4, firstTacticDraw: 1 } },
    { id: "devil-bloodhound", name: "魔人獵犬步", requiredTags: ["devil-trigger", "bloodhound-step"], art: "./src/assets/generated/skill-devil-breaker-buster.webp", text: "開場閃避 +2；第一回合額外免費打出 1 張牌。", effects: { openingEvade: 2, openingFreePlays: 1 } },
    { id: "darkmoon-truth", name: "暗月真理門", requiredTags: ["dark-moon-rite", "truth-gate-alchemy"], art: "./src/assets/generated/character-ranni-dark-moon.webp", text: "第一張戰術牌使敵人虛弱 6 點、抽 2 張，並獲得 1 能量。", effects: { firstTacticWeakAll: 6, firstTacticDraw: 2, firstTacticEnergy: 1 } },
    { id: "scarlet-symbiote", name: "猩紅共生花", requiredTags: ["scarlet-rot-bloom", "toxin-craft"], art: "./src/assets/generated/skill-er-scarlet-aeonia.webp", text: "所有攻擊中毒 +5；毒與燃燒同時存在時額外腐蝕 6 傷害。", effects: { attackPoison: 5, poisonBurnDeepen: 6 } },
    { id: "mako-devil-drive", name: "魔晄魔人驅動", requiredTags: ["mako-infusion", "devil-trigger"], art: "./src/assets/generated/source-cover-ff7.webp", text: "第一回合能量 +1；暴擊倍率至少 2。", effects: { openingEnergy: 1, criticalMultiplier: 2 } },
    { id: "jaeger-super-serum", name: "超級士兵漂移", requiredTags: ["jaeger-drift", "super-soldier-serum"], art: "./src/assets/generated/scenario-pacific-rim-breach.webp", text: "開場護甲 +12、能量 +1，最大生命 +10。", effects: { openingBlockAll: 12, openingEnergy: 1, maxHp: 10 } },
    { id: "predator-war-rig", name: "荒原獵手車隊", requiredTags: ["war-rig-fury", "predator-mark"], art: "./src/assets/generated/scenario-fury-road-war-rig.webp", text: "第一回合手牌 +1。單體攻擊命中帶狀態敵人時傷害 +8。", effects: { openingDraw: 1, statusExploitBonus: 8 } },
    { id: "corrosive-blackfire", name: "腐蝕黑火", requiredTags: ["toxin-craft", "black-flame-seed"], art: "./src/assets/generated/enemy-black-flame-shard.webp", text: "攻擊同時附加毒與燃燒；雙狀態每回合額外腐蝕 5 傷害。", effects: { attackPoison: 2, attackBurn: 2, poisonBurnDeepen: 5 } },
    { id: "jiuyang-dugu", name: "九陽獨孤體", requiredTags: ["nine-yang-mantra", "dugu-sword-intent"], art: "./src/assets/generated/skill-jy-dugu-nine-swords.webp", text: "攻擊牌傷害 +4；回合開始全隊恢復 2 生命。", effects: { attackBonus: 4, turnHealAll: 2 } },
    { id: "royal-ackerman", name: "皇家阿克曼反制", requiredTags: ["royal-guard-style", "ackerman-instinct"], art: "./src/assets/generated/character-mikasa-ackerman.webp", text: "開場護甲 +8；第 2 張牌追加 8 穿甲傷害。", effects: { openingBlockAll: 8, secondCardDamage: 8 } },
    { id: "c-g-virus-stabilized", name: "C/G病毒穩定株", requiredTags: ["g-virus-regeneration", "c-virus-antibody"], art: "./src/assets/generated/equipment-c-virus-antibody-serum.webp", text: "最大生命 +20。回合開始時全隊恢復 6 生命。", effects: { maxHp: 20, turnHealAll: 2, turnHealOwner: 4 } },
    { id: "xeno-predator-hunt", name: "異形獵殺本能", requiredTags: ["xenomorph-adrenal", "predator-mark"], art: "./src/assets/generated/scenario-avp-pyramid.webp", text: "第 2 張牌追加 8 穿甲傷害。單體攻擊命中帶狀態敵人時傷害 +5。", effects: { secondCardDamage: 8, statusExploitBonus: 5 } }
  ];

  const playerProfessionCards = [
    { id: "player-medic-hemostatic-cut", name: "文件夾猛擊", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 10, healLowest: 3, text: "造成 10 傷害，治療生命最低隊員 3 點。", upgrade: { damage: 14, healLowest: 5 }, tags: ["自創主角", "文員"] },
    { id: "player-medic-adrenaline-shot", name: "釘書機反擊", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 8, gainEnergy: 1, addStress: 2, text: "造成 8 傷害，獲得 1 能量；全隊壓力 +2。", upgrade: { damage: 12, addStress: 1 }, tags: ["自創主角", "文員"] },
    { id: "player-medic-golden-four-minutes", name: "流程整理", category: "general", type: "support", rarity: "starter", cost: 1, healLowest: 12, reduceStress: 4, text: "治療生命最低隊員 12 點，全隊壓力 -4。", upgrade: { healLowest: 16, reduceStress: 6 }, tags: ["自創主角", "智慧"] },
    { id: "player-engineer-em-short", name: "電磁短路", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 9, weakTarget: 3, text: "造成 9 傷害，使目標虛弱 3 點。", upgrade: { damage: 13, weakTarget: 5 }, tags: ["自創主角", "黑客"] },
    { id: "player-engineer-overload-script", name: "過載腳本", category: "general", type: "attack", rarity: "starter", cost: 2, damageAll: 8, stunTarget: 1, text: "對所有敵人造成 8 傷害，封鎖目標下一次行動。", upgrade: { damageAll: 12 }, tags: ["自創主角", "黑客"] },
    { id: "player-engineer-battle-model", name: "後門地圖", category: "general", type: "tactic", rarity: "starter", cost: 1, draw: 2, blockAll: 3, text: "抽 2 張牌，全隊獲得 3 護甲。", upgrade: { blockAll: 6 }, tags: ["自創主角", "智慧"] },
    { id: "player-profiler-weakpoint-mark", name: "破綻標記", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 11, weakTarget: 4, text: "造成 11 傷害，使目標虛弱 4 點。", upgrade: { damage: 15, weakTarget: 6 }, tags: ["自創主角", "犯罪側寫師"] },
    { id: "player-profiler-interrogate-rhythm", name: "逼供節奏", category: "general", type: "attack", rarity: "starter", cost: 2, damage: 16, stunTarget: 1, text: "造成 16 傷害，封鎖目標下一次行動。", upgrade: { damage: 23 }, tags: ["自創主角", "犯罪側寫師"] },
    { id: "player-profiler-behavior-read", name: "行為預判", category: "general", type: "tactic", rarity: "starter", cost: 1, draw: 1, evadeAll: 1, text: "抽 1 張牌，全隊獲得 1 次閃避。", upgrade: { draw: 2 }, tags: ["自創主角", "智慧"] },
    { id: "player-archaeologist-stone-toss", name: "美工刀劃線", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 10, blockAll: 2, text: "造成 10 傷害，全隊獲得 2 護甲。", upgrade: { damage: 14, blockAll: 4 }, tags: ["自創主角", "平面設計師"] },
    { id: "player-archaeologist-symbol-blast", name: "色塊干擾", category: "general", type: "attack", rarity: "starter", cost: 2, damageAll: 9, weakAll: 2, text: "對所有敵人造成 9 傷害，並使其虛弱 2 點。", upgrade: { damageAll: 13, weakAll: 4 }, tags: ["自創主角", "平面設計師"] },
    { id: "player-archaeologist-ruin-scan", name: "版面重排", category: "general", type: "tactic", rarity: "starter", cost: 0, draw: 1, gainEnergy: 1, exhaust: true, text: "抽 1 張牌，獲得 1 能量，耗盡。", upgrade: { draw: 2 }, tags: ["自創主角", "智慧"] },
    { id: "player-merc-close-burst", name: "近距離點放", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 13, text: "造成 13 傷害。", upgrade: { damage: 18 }, tags: ["自創主角", "退役傭兵"] },
    { id: "player-merc-breach-sweep", name: "破門掃射", category: "general", type: "attack", rarity: "starter", cost: 2, damageAll: 11, text: "對所有敵人造成 11 傷害。", upgrade: { damageAll: 16 }, tags: ["自創主角", "退役傭兵"] },
    { id: "player-merc-tactical-cover", name: "戰術掩護", category: "general", type: "guard", rarity: "starter", cost: 1, blockAll: 10, text: "全隊獲得 10 護甲。", upgrade: { blockAll: 14 }, tags: ["自創主角", "力量"] },
    { id: "player-firefighter-breaching-axe", name: "鐵鎚破拆", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 12, blockAll: 2, text: "造成 12 傷害，全隊獲得 2 護甲。", upgrade: { damage: 17, blockAll: 4 }, tags: ["自創主角", "地盤工人"] },
    { id: "player-firefighter-water-jet", name: "鋼筋橫掃", category: "general", type: "attack", rarity: "starter", cost: 2, damage: 15, weakTarget: 5, text: "造成 15 傷害，使目標虛弱 5 點。", upgrade: { damage: 22, weakTarget: 8 }, tags: ["自創主角", "地盤工人"] },
    { id: "player-firefighter-rescue-line", name: "臨時支架", category: "general", type: "guard", rarity: "starter", cost: 1, blockAll: 8, healLowest: 5, text: "全隊獲得 8 護甲，治療生命最低隊員 5 點。", upgrade: { blockAll: 12, healLowest: 8 }, tags: ["自創主角", "力量"] },
    { id: "player-boxer-heavy-open", name: "重拳開路", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 14, addStress: 2, text: "造成 14 傷害；全隊壓力 +2。", upgrade: { damage: 20, addStress: 1 }, tags: ["自創主角", "地下拳手"] },
    { id: "player-boxer-rib-break", name: "肋骨碎擊", category: "general", type: "attack", rarity: "starter", cost: 2, damage: 22, text: "造成 22 傷害。", upgrade: { damage: 30 }, tags: ["自創主角", "地下拳手"] },
    { id: "player-boxer-hard-guard", name: "硬撐到底", category: "general", type: "guard", rarity: "starter", cost: 1, blockAll: 7, reduceStress: 2, text: "全隊獲得 7 護甲，壓力 -2。", upgrade: { blockAll: 11, reduceStress: 4 }, tags: ["自創主角", "力量"] },
    { id: "player-courier-wall-kick", name: "保溫袋撞擊", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 11, draw: 1, text: "造成 11 傷害，抽 1 張牌。", upgrade: { damage: 16 }, tags: ["自創主角", "外賣速遞員"] },
    { id: "player-courier-slide-throat", name: "後巷急轉", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 10, pierce: true, text: "穿透護甲造成 10 傷害。", upgrade: { damage: 15 }, tags: ["自創主角", "外賣速遞員"] },
    { id: "player-courier-extreme-route", name: "趕單路線", category: "general", type: "tactic", rarity: "starter", cost: 1, evadeAll: 1, draw: 1, text: "全隊獲得 1 次閃避，抽 1 張牌。", upgrade: { draw: 2 }, tags: ["自創主角", "技巧"] },
    { id: "player-magician-sleeve-knife", name: "掃碼器砸擊", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 10, pierce: true, text: "穿透護甲造成 10 傷害。", upgrade: { damage: 15 }, tags: ["自創主角", "便利店收銀員"] },
    { id: "player-magician-flash-point", name: "貨架燈爆閃", category: "general", type: "attack", rarity: "starter", cost: 2, damage: 12, stunTarget: 1, text: "造成 12 傷害，封鎖目標下一次行動。", upgrade: { damage: 18 }, tags: ["自創主角", "便利店收銀員"] },
    { id: "player-magician-misdirection", name: "收銀台死角", category: "general", type: "tactic", rarity: "starter", cost: 1, weakAll: 3, evadeOwner: 1, text: "所有敵人虛弱 3 點；自身獲得 1 次閃避。", upgrade: { weakAll: 5 }, tags: ["自創主角", "技巧"] },
    { id: "player-stunt-flip-kick", name: "低聲割喉", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 12, text: "造成 12 傷害。", upgrade: { damage: 17 }, tags: ["自創主角", "殺手"] },
    { id: "player-stunt-wire-counter", name: "雙點射擊", category: "general", type: "attack", rarity: "starter", cost: 2, damage: 18, blockAll: 4, text: "造成 18 傷害，全隊獲得 4 護甲。", upgrade: { damage: 25, blockAll: 7 }, tags: ["自創主角", "殺手"] },
    { id: "player-stunt-danger-move", name: "消失步", category: "general", type: "tactic", rarity: "starter", cost: 1, evadeOwner: 2, addStress: 3, text: "自身獲得 2 次閃避；全隊壓力 +3。", upgrade: { addStress: 1 }, tags: ["自創主角", "技巧"] }
  ];

  const playerPersonalityCards = [
    { id: "player-personality-calm", name: "危機降噪", category: "signature", type: "support", rarity: "signature", cost: 1, draw: 2, reduceStress: 6, text: "抽 2 張牌，全隊壓力 -6。", upgrade: { cost: 0, reduceStress: 8 }, tags: ["自創主角", "冷靜"] },
    { id: "player-personality-hotblood", name: "燃點衝鋒", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 18, gainEnergy: 1, addStress: 4, text: "造成 18 傷害，獲得 1 能量；全隊壓力 +4。", upgrade: { damage: 25, addStress: 2 }, tags: ["自創主角", "熱血"] },
    { id: "player-personality-cautious", name: "後撤線", category: "signature", type: "guard", rarity: "signature", cost: 1, blockAll: 10, evadeOwner: 1, text: "全隊獲得 10 護甲，自身獲得 1 次閃避。", upgrade: { blockAll: 15 }, tags: ["自創主角", "謹慎"] },
    { id: "player-personality-curious", name: "異常觀察", category: "signature", type: "tactic", rarity: "signature", cost: 1, draw: 2, weakTarget: 4, text: "抽 2 張牌，使目標虛弱 4 點。", upgrade: { draw: 3, weakTarget: 6 }, tags: ["自創主角", "好奇"] },
    { id: "player-personality-selfless", name: "替身救援", category: "signature", type: "support", rarity: "signature", cost: 1, healAll: 5, blockAll: 4, text: "全隊恢復 5 生命並獲得 4 護甲。", upgrade: { healAll: 8, blockAll: 7 }, tags: ["自創主角", "利他"] },
    { id: "player-personality-solitary", name: "單人死角", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 13, pierce: true, evadeOwner: 1, text: "穿透護甲造成 13 傷害，自身獲得 1 次閃避。", upgrade: { damage: 20 }, tags: ["自創主角", "孤僻"] },
    { id: "player-personality-obsessive", name: "重複推演", category: "signature", type: "tactic", rarity: "signature", cost: 0, draw: 1, gainEnergy: 1, addStress: 3, exhaust: true, text: "抽 1 張牌，獲得 1 能量；全隊壓力 +3，耗盡。", upgrade: { draw: 2, addStress: 1 }, tags: ["自創主角", "偏執"] },
    { id: "player-personality-humorous", name: "斷線吐槽", category: "signature", type: "support", rarity: "signature", cost: 1, reduceStress: 8, draw: 1, text: "全隊壓力 -8，抽 1 張牌。", upgrade: { reduceStress: 12, draw: 2 }, tags: ["自創主角", "幽默"] },
    { id: "player-personality-cruel", name: "補刀規則", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 20, executeBelow: 0.35, executeDamage: 10, text: "造成 20 傷害；目標生命低於 35% 時追加 10 穿甲傷害。", upgrade: { damage: 28, executeDamage: 16 }, tags: ["自創主角", "殘酷"] },
    { id: "player-personality-conviction", name: "不退一步", category: "signature", type: "guard", rarity: "signature", cost: 2, blockAll: 14, healLowest: 5, text: "全隊獲得 14 護甲，治療生命最低隊員 5 點。", upgrade: { blockAll: 20, healLowest: 8 }, tags: ["自創主角", "信念"] }
  ];

  const cards = [
    { id: "combat-knife", name: "軍用匕首", category: "general", type: "attack", rarity: "starter", cost: 1, damage: 8, text: "造成 8 點傷害。", upgrade: { damage: 12 }, tags: ["攻擊", "近戰"] },
    { id: "guard-stance", name: "防護姿態", category: "general", type: "guard", rarity: "starter", cost: 1, blockAll: 6, text: "全隊獲得 6 護甲。", upgrade: { blockAll: 9 }, tags: ["防護", "全隊"] },
    { id: "adrenaline-rush", name: "腎上腺素", category: "general", type: "tactic", rarity: "starter", cost: 0, gainEnergy: 1, draw: 1, addStress: 4, exhaust: true, text: "獲得 1 能量，抽 1 張牌；全隊壓力 +4，耗盡。", upgrade: { addStress: 1 }, tags: ["戰術", "耗盡"] },
    ...playerProfessionCards,
    ...playerPersonalityCards,
    { id: "wide-burst", name: "橫掃火力", category: "general", type: "attack", rarity: "common", cost: 2, damageAll: 9, text: "對所有敵人造成 9 點傷害。", upgrade: { damageAll: 13 }, tags: ["攻擊", "群體"] },
    { id: "emergency-dodge", name: "緊急迴避", category: "general", type: "guard", rarity: "common", cost: 1, blockAll: 8, text: "全隊獲得 8 護甲。", upgrade: { blockAll: 11 }, tags: ["防護", "全隊"] },
    { id: "focus-fire", name: "集中射擊", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 18, text: "造成 18 點傷害。", upgrade: { damage: 25 }, tags: ["攻擊", "遠程"] },
    { id: "field-medicine", name: "戰地醫療", category: "general", type: "support", rarity: "common", cost: 1, healLowest: 9, reduceStress: 4, text: "治療生命最低隊員 9 點，全隊壓力 -4。", upgrade: { healLowest: 14, reduceStress: 6 }, tags: ["治療", "支援"] },
    { id: "team-tactics", name: "團隊戰術", category: "general", type: "tactic", rarity: "common", cost: 1, draw: 2, blockAll: 2, text: "抽 2 張牌，全隊獲得 2 護甲。", upgrade: { blockAll: 5 }, tags: ["戰術", "抽牌"] },
    { id: "psychic-barrier", name: "精神屏障", category: "general", type: "guard", rarity: "uncommon", cost: 1, blockAll: 10, text: "全隊獲得 10 護甲。", upgrade: { blockAll: 14 }, tags: ["精神", "防護"] },
    { id: "main-god-repair", name: "主神修復", category: "general", type: "support", rarity: "uncommon", cost: 2, healLowest: 12, reduceStress: 10, text: "治療生命最低隊員 12 點，全隊壓力 -10。", upgrade: { healLowest: 18, reduceStress: 14 }, tags: ["治療", "主神"] },
    { id: "desperate-counter", name: "絕境反擊", category: "general", type: "attack", rarity: "rare", cost: 3, damage: 30, blockAll: 6, text: "造成 30 點傷害，全隊獲得 6 護甲。", upgrade: { damage: 40, blockAll: 9 }, tags: ["攻擊", "反擊"] },
    { id: "gene-lock", name: "基因鎖", category: "general", type: "tactic", rarity: "rare", cost: 1, gainEnergy: 2, draw: 1, addStress: 10, exhaust: true, text: "獲得 2 能量，抽 1 張牌；全隊壓力 +10，耗盡。", upgrade: { cost: 0, addStress: 6 }, tags: ["基因鎖", "耗盡"] },
    { id: "cold-command", name: "冷靜指揮", category: "general", type: "tactic", rarity: "uncommon", cost: 1, draw: 2, reduceStress: 3, text: "抽 2 張牌，全隊壓力 -3。", upgrade: { draw: 3, reduceStress: 5 }, tags: ["戰術", "支援"] },
    { id: "water-breathing-surface-slash", name: "水之呼吸·水面斬", category: "general", type: "attack", rarity: "common", cost: 1, damage: 12, weakTarget: 2, text: "造成 12 傷害，並使目標虛弱 2 點。", upgrade: { damage: 17, weakTarget: 4 }, tags: ["鬼滅之刃", "水之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "water-breathing-waterfall", name: "水之呼吸·瀧壺", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 10, blockAll: 4, text: "對所有敵人造成 10 傷害，全隊獲得 4 護甲。", upgrade: { damageAll: 14, blockAll: 7 }, tags: ["鬼滅之刃", "水之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "flame-breathing-unknown-fire", name: "炎之呼吸·不知火", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 20, burnTarget: 4, text: "造成 20 傷害，並施加 4 燃燒。", upgrade: { damage: 27, burnTarget: 7 }, tags: ["鬼滅之刃", "炎之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "thunder-breathing-thunderclap", name: "雷之呼吸·霹靂一閃", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 24, pierce: true, draw: 1, text: "穿透護甲造成 24 傷害，抽 1 張牌。", upgrade: { damage: 32, draw: 2 }, tags: ["鬼滅之刃", "雷之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "water-breathing-dead-calm", name: "水之呼吸·拾壹之型 凪", category: "general", type: "guard", rarity: "rare", cost: 2, blockAll: 16, evadeAll: 1, text: "全隊獲得 16 護甲與 1 次閃避。", upgrade: { blockAll: 24 }, tags: ["鬼滅之刃", "水之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "hinokami-clear-blue-sky", name: "火之神神樂·碧羅天", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 24, burnTarget: 6, text: "造成 24 傷害，並施加 6 燃燒。", upgrade: { damage: 34, burnTarget: 10 }, tags: ["鬼滅之刃", "日之呼吸"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "red-blade-coordination", name: "赫刀合擊", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 20, pierce: true, burnAll: 4, weakAll: 4, exhaust: true, text: "穿透護甲，對所有敵人造成 20 傷害、4 燃燒與 4 虛弱，耗盡。", upgrade: { damageAll: 28, burnAll: 7, weakAll: 7 }, tags: ["鬼滅之刃", "赫刀"], sourceId: "demon-slayer", sourceName: "鬼滅之刃" },
    { id: "odm-dual-blade-slash", name: "立體機動·雙刃斬擊", category: "general", type: "attack", rarity: "common", cost: 1, damage: 13, pierce: true, draw: 1, text: "穿透護甲造成 13 傷害，抽 1 張牌。", upgrade: { damage: 19, draw: 2 }, tags: ["進擊的巨人", "立體機動"], sourceId: "attack-on-titan", sourceName: "進擊的巨人" },
    { id: "thunder-spear-salvo", name: "雷槍齊射", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 14, pierce: true, burnAll: 3, text: "穿透護甲，對所有敵人造成 14 傷害並施加 3 燃燒。", upgrade: { damageAll: 20, burnAll: 5 }, tags: ["進擊的巨人", "雷槍"], sourceId: "attack-on-titan", sourceName: "進擊的巨人" },
    { id: "survey-smoke-signal", name: "調查兵團煙霧信號", category: "general", type: "tactic", rarity: "uncommon", cost: 1, draw: 2, blockAll: 4, reduceStress: 2, text: "抽 2 張牌，全隊獲得 4 護甲並降低 2 壓力。", upgrade: { draw: 3, blockAll: 7, reduceStress: 4 }, tags: ["進擊的巨人", "戰術"], sourceId: "attack-on-titan", sourceName: "進擊的巨人" },
    { id: "colossal-transformation-blast", name: "超大型巨人化爆風", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 26, burnAll: 8, addStress: 6, exhaust: true, text: "對所有敵人造成 26 傷害並施加 8 燃燒；全隊壓力 +6，耗盡。", upgrade: { damageAll: 36, burnAll: 12, addStress: 3 }, tags: ["進擊的巨人", "巨人化"], sourceId: "attack-on-titan", sourceName: "進擊的巨人" },
    { id: "ff7-braver", name: "FF7·勇猛斬", category: "general", type: "attack", rarity: "common", cost: 1, damage: 14, text: "造成 14 傷害。", upgrade: { damage: 20 }, tags: ["Final Fantasy VII", "極限技"], sourceId: "ff7", sourceName: "Final Fantasy VII" },
    { id: "ff7-cross-slash", name: "FF7·凶斬", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 18, stunTarget: 1, text: "造成 18 傷害，封鎖目標下一次行動。", upgrade: { damage: 24 }, tags: ["Final Fantasy VII", "極限技"], sourceId: "ff7", sourceName: "Final Fantasy VII" },
    { id: "ff7-blade-beam", name: "FF7·破晄擊", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 11, pierce: true, text: "穿透護甲，對所有敵人造成 11 傷害。", upgrade: { damageAll: 16 }, tags: ["Final Fantasy VII", "劍技"], sourceId: "ff7", sourceName: "Final Fantasy VII" },
    { id: "ff7-omnislash", name: "FF7·超究武神霸斬", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 24, exhaust: true, text: "對所有敵人造成 24 傷害，耗盡。", upgrade: { damageAll: 32 }, tags: ["Final Fantasy VII", "極限技"], sourceId: "ff7", sourceName: "Final Fantasy VII" },
    { id: "yanyun-nameless-spear", name: "燕雲·無名槍法", category: "general", type: "attack", rarity: "common", cost: 1, damage: 11, pierce: true, text: "穿透護甲造成 11 傷害。", upgrade: { damage: 16 }, tags: ["燕雲十六聲", "槍法"], sourceId: "yanyun", sourceName: "燕雲十六聲" },
    { id: "yanyun-jiefu-blade", name: "燕雲·嗟夫刀法", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 19, blockAll: 3, text: "造成 19 傷害，全隊獲得 3 護甲。", upgrade: { damage: 26, blockAll: 6 }, tags: ["燕雲十六聲", "刀法"], sourceId: "yanyun", sourceName: "燕雲十六聲" },
    { id: "yanyun-drunken-spring", name: "燕雲·醉夢遊春", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 12, evadeAll: 1, text: "對所有敵人造成 12 傷害，全隊獲得 1 次閃避。", upgrade: { damageAll: 17 }, tags: ["燕雲十六聲", "傘武學"], sourceId: "yanyun", sourceName: "燕雲十六聲" },
    { id: "yanyun-millet-cloud", name: "燕雲·粟子行雲", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 10, draw: 1, text: "造成 10 傷害，抽 1 張牌。", upgrade: { damage: 15, draw: 2 }, tags: ["燕雲十六聲", "繩鏢"], sourceId: "yanyun", sourceName: "燕雲十六聲" },
    { id: "jy-dragon-palms", name: "降龍十八掌", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 22, weakAll: 3, text: "對所有敵人造成 22 傷害，並使其虛弱 3 點。", upgrade: { damageAll: 30, weakAll: 5 }, tags: ["金庸武俠", "掌法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-dugu-nine-swords", name: "獨孤九劍", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 24, pierce: true, draw: 1, text: "穿透護甲造成 24 傷害，抽 1 張牌。", upgrade: { damage: 32, draw: 2 }, tags: ["金庸武俠", "劍法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-six-meridian-sword", name: "六脈神劍", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 13, pierce: true, text: "穿透護甲，對所有敵人造成 13 傷害。", upgrade: { damageAll: 18 }, tags: ["金庸武俠", "指法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-ecstasy-palms", name: "黯然銷魂掌", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 20, weakTarget: 5, text: "造成 20 傷害，使目標虛弱 5 點。", upgrade: { damage: 28, weakTarget: 8 }, tags: ["金庸武俠", "掌法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-dog-beating-staff", name: "打狗棒法", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 9, stunTarget: 1, text: "造成 9 傷害，封鎖目標下一次行動。", upgrade: { damage: 14 }, tags: ["金庸武俠", "棒法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-nine-yin-claw", name: "九陰白骨爪", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 16, poisonTarget: 4, text: "造成 16 傷害，並施加 4 中毒。", upgrade: { damage: 22, poisonTarget: 7 }, tags: ["金庸武俠", "爪法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-yiyang-finger", name: "一陽指", category: "general", type: "attack", rarity: "common", cost: 1, damage: 10, stunTarget: 1, text: "造成 10 傷害，封鎖目標下一次行動。", upgrade: { damage: 15 }, tags: ["金庸武俠", "指法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "jy-taiji-sword", name: "太極劍", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 12, blockAll: 10, text: "造成 12 傷害，全隊獲得 10 護甲。", upgrade: { damage: 17, blockAll: 14 }, tags: ["金庸武俠", "劍法"], sourceId: "jinyong", sourceName: "金庸武俠" },
    { id: "gintama-wooden-sword-swing", name: "洞爺湖木刀·橫斬", category: "general", type: "attack", rarity: "common", cost: 1, damage: 13, blockAll: 3, text: "造成 13 傷害，全隊獲得 3 護甲。", upgrade: { damage: 19, blockAll: 5 }, tags: ["銀魂", "木刀"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-yato-umbrella-shot", name: "夜兔傘砲", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 14, pierce: true, text: "穿透護甲，對所有敵人造成 14 傷害。", upgrade: { damageAll: 20 }, tags: ["銀魂", "夜兔"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-hyakka-kunai-net", name: "百華苦無陣", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 10, poisonTarget: 4, draw: 1, text: "造成 10 傷害並施加 4 中毒，抽 1 張牌。", upgrade: { damage: 15, poisonTarget: 7, draw: 2 }, tags: ["銀魂", "百華"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-shinsengumi-breach", name: "真選組突入", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 18, stunTarget: 1, blockAll: 5, text: "造成 18 傷害，封鎖目標下一次行動，全隊獲得 5 護甲。", upgrade: { damage: 25, blockAll: 8 }, tags: ["銀魂", "真選組"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-odd-jobs-retort", name: "萬事屋吐槽連攜", category: "general", type: "support", rarity: "uncommon", cost: 1, draw: 2, reduceStress: 5, blockAll: 4, text: "抽 2 張牌，全隊壓力 -5 並獲得 4 護甲。", upgrade: { draw: 3, reduceStress: 8, blockAll: 6 }, tags: ["銀魂", "萬事屋"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-joy4-rally", name: "攘夷四人集結", category: "general", type: "tactic", rarity: "rare", cost: 2, damageAll: 16, weakAll: 5, gainEnergy: 1, text: "對所有敵人造成 16 傷害並虛弱 5 點，獲得 1 能量。", upgrade: { damageAll: 23, weakAll: 8 }, tags: ["銀魂", "攘夷"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "gintama-altana-final-cut", name: "阿爾塔納終局斬", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 24, pierce: true, exhaust: true, addStress: 5, text: "穿透護甲，對所有敵人造成 24 傷害；全隊壓力 +5，耗盡。", upgrade: { damageAll: 34, addStress: 2 }, tags: ["銀魂", "最終決戰"], sourceId: "gintama", sourceName: "銀魂" },
    { id: "avengers-repulsor-burst", name: "掌心脈衝炮", category: "general", type: "attack", rarity: "common", cost: 1, damage: 14, text: "造成 14 傷害。", upgrade: { damage: 20 }, tags: ["復仇者聯盟", "裝甲"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-shield-throw", name: "星盾迴旋", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 17, stunTarget: 1, blockAll: 5, text: "造成 17 傷害，封鎖目標下一次行動，全隊獲得 5 護甲。", upgrade: { damage: 24, blockAll: 8 }, tags: ["復仇者聯盟", "盾牌"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-mjolnir-lightning", name: "雷神之鎚落雷", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 16, stunTarget: 1, weakAll: 4, text: "對所有敵人造成 16 傷害，使所有敵人虛弱 4 點，並封鎖目標下一次行動。", upgrade: { damageAll: 23, weakAll: 7 }, tags: ["復仇者聯盟", "雷霆"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-hulk-ground-slam", name: "浩克地裂重砸", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 18, addStress: 3, text: "對所有敵人造成 18 傷害；全隊壓力 +3。", upgrade: { damageAll: 26, addStress: 1 }, tags: ["復仇者聯盟", "浩克"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-hawkeye-trick-arrow", name: "鷹眼機關箭", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 12, pierce: true, draw: 1, text: "穿透護甲造成 12 傷害，抽 1 張牌。", upgrade: { damage: 18, draw: 2 }, tags: ["復仇者聯盟", "弓箭"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-widow-bite", name: "黑寡婦電擊鎖", category: "general", type: "tactic", rarity: "uncommon", cost: 1, damage: 8, stunTarget: 1, draw: 1, text: "造成 8 傷害，封鎖目標下一次行動，抽 1 張牌。", upgrade: { damage: 13, draw: 2 }, tags: ["復仇者聯盟", "特工"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "avengers-assemble", name: "復仇者集結", category: "general", type: "support", rarity: "rare", cost: 2, blockAll: 12, draw: 2, reduceStress: 4, gainEnergy: 1, text: "全隊獲得 12 護甲，抽 2 張牌，壓力 -4，獲得 1 能量。", upgrade: { blockAll: 18, reduceStress: 7 }, tags: ["復仇者聯盟", "集結"], sourceId: "avengers", sourceName: "復仇者聯盟" },
    { id: "bvs-batarang-flurry", name: "蝙蝠鏢壓制", category: "general", type: "attack", rarity: "common", cost: 1, damage: 13, draw: 1, text: "造成 13 傷害，抽 1 張牌。", upgrade: { damage: 19, draw: 2 }, tags: ["超人大戰蝙蝠俠", "蝙蝠鏢"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "bvs-heat-vision-sweep", name: "熱視線掃射", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 18, burnAll: 4, text: "對所有敵人造成 18 傷害並施加 4 燃燒。", upgrade: { damageAll: 26, burnAll: 7 }, tags: ["超人大戰蝙蝠俠", "熱視線"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "bvs-amazon-sword-break", name: "亞馬遜破陣斬", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 22, blockAll: 6, text: "造成 22 傷害，全隊獲得 6 護甲。", upgrade: { damage: 30, blockAll: 10 }, tags: ["超人大戰蝙蝠俠", "亞馬遜"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "bvs-batmobile-ram", name: "蝙蝠車衝撞", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 16, stunTarget: 1, addStress: 2, text: "對所有敵人造成 16 傷害，封鎖目標下一次行動；全隊壓力 +2。", upgrade: { damageAll: 23, addStress: 0 }, tags: ["超人大戰蝙蝠俠", "蝙蝠車"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "bvs-kryptonite-gas-grenade", name: "氪石瓦斯彈", category: "general", type: "tactic", rarity: "uncommon", cost: 1, damage: 8, weakTarget: 8, stunTarget: 1, text: "造成 8 傷害，使目標虛弱 8 點並封鎖下一次行動。", upgrade: { damage: 13, weakTarget: 12 }, tags: ["超人大戰蝙蝠俠", "氪石"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "bvs-justice-dawn-stand", name: "正義黎明並肩", category: "general", type: "support", rarity: "rare", cost: 2, blockAll: 14, draw: 2, reduceStress: 5, text: "全隊獲得 14 護甲，抽 2 張牌，壓力 -5。", upgrade: { blockAll: 20, reduceStress: 8 }, tags: ["超人大戰蝙蝠俠", "正義黎明"], sourceId: "dc-movie", sourceName: "超人大戰蝙蝠俠" },
    { id: "pacrim-rocket-elbow", name: "火箭肘擊", category: "general", type: "attack", rarity: "common", cost: 1, damage: 14, blockAll: 3, text: "造成 14 傷害，全隊獲得 3 護甲。", upgrade: { damage: 20, blockAll: 5 }, tags: ["環太平洋", "機甲"], sourceId: "pacific-rim", sourceName: "環太平洋" },
    { id: "pacrim-plasma-caster", name: "電漿炮齊射", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 22, burnTarget: 4, text: "造成 22 傷害，並施加 4 燃燒。", upgrade: { damage: 30, burnTarget: 7 }, tags: ["環太平洋", "電漿炮"], sourceId: "pacific-rim", sourceName: "環太平洋" },
    { id: "pacrim-chain-sword", name: "鏈劍切開甲殼", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 25, pierce: true, draw: 1, text: "穿透護甲造成 25 傷害，抽 1 張牌。", upgrade: { damage: 34, draw: 2 }, tags: ["環太平洋", "鏈劍"], sourceId: "pacific-rim", sourceName: "環太平洋" },
    { id: "pacrim-drift-protocol", name: "神經共感協議", category: "general", type: "tactic", rarity: "rare", cost: 1, draw: 2, blockAll: 6, reduceStress: 2, text: "抽 2 張牌，全隊獲得 6 護甲並降低 2 壓力。", upgrade: { draw: 3, blockAll: 10, reduceStress: 4 }, tags: ["環太平洋", "神經共感"], sourceId: "pacific-rim", sourceName: "環太平洋" },
    { id: "fury-war-rig-ram", name: "戰爭車衝撞", category: "general", type: "attack", rarity: "common", cost: 1, damage: 12, blockAll: 5, text: "造成 12 傷害，全隊獲得 5 護甲。", upgrade: { damage: 18, blockAll: 8 }, tags: ["瘋狂麥斯", "戰爭車"], sourceId: "fury-road", sourceName: "瘋狂麥斯" },
    { id: "fury-thunderpoon-salvo", name: "雷矛齊射", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 14, burnAll: 4, text: "對所有敵人造成 14 傷害並施加 4 燃燒。", upgrade: { damageAll: 20, burnAll: 7 }, tags: ["瘋狂麥斯", "雷矛"], sourceId: "fury-road", sourceName: "瘋狂麥斯" },
    { id: "fury-polecat-boarding", name: "撐杆跳車突襲", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 11, evadeAll: 1, text: "造成 11 傷害，全隊獲得 1 次閃避。", upgrade: { damage: 16 }, tags: ["瘋狂麥斯", "車隊突襲"], sourceId: "fury-road", sourceName: "瘋狂麥斯" },
    { id: "fury-green-place-oath", name: "綠洲誓言", category: "general", type: "support", rarity: "rare", cost: 1, healAll: 5, reduceStress: 6, draw: 1, text: "全隊恢復 5 生命、壓力 -6，抽 1 張牌。", upgrade: { healAll: 8, reduceStress: 10, draw: 2 }, tags: ["瘋狂麥斯", "救援"], sourceId: "fury-road", sourceName: "瘋狂麥斯" },
    { id: "re6-wing-shooter-burst", name: "Wing Shooter連射", category: "general", type: "attack", rarity: "common", cost: 1, damage: 13, draw: 1, text: "造成 13 傷害，抽 1 張牌。", upgrade: { damage: 19, draw: 2 }, tags: ["生化危機6", "雙槍"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-hydra-shotgun-sweep", name: "Hydra霰彈橫掃", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 14, stunTarget: 1, text: "對所有敵人造成 14 傷害，封鎖目標下一次行動。", upgrade: { damageAll: 21 }, tags: ["生化危機6", "霰彈"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-bsaa-assault-fireline", name: "BSAA突擊火線", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 15, blockAll: 5, text: "對所有敵人造成 15 傷害，全隊獲得 5 護甲。", upgrade: { damageAll: 22, blockAll: 8 }, tags: ["生化危機6", "BSAA"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-anti-materiel-shot", name: "反器材狙擊", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 27, pierce: true, weakTarget: 4, text: "穿透護甲造成 27 傷害，並使目標虛弱 4 點。", upgrade: { damage: 38, weakTarget: 7 }, tags: ["生化危機6", "狙擊"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-elephant-killer", name: "象殺左輪重擊", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 34, addStress: 3, text: "造成 34 傷害；全隊壓力 +3。", upgrade: { damage: 46, addStress: 1 }, tags: ["生化危機6", "麥格農"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-remote-bomb-breach", name: "遙控炸彈破門", category: "general", type: "attack", rarity: "uncommon", cost: 1, damageAll: 10, burnAll: 3, text: "對所有敵人造成 10 傷害並施加 3 燃燒。", upgrade: { damageAll: 16, burnAll: 5 }, tags: ["生化危機6", "爆破"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-antiviral-serum", name: "抗病毒血清", category: "general", type: "support", rarity: "rare", cost: 1, healAll: 5, reduceStress: 7, draw: 1, text: "全隊恢復 5 生命、壓力 -7，抽 1 張牌。", upgrade: { healAll: 8, reduceStress: 11, draw: 2 }, tags: ["生化危機6", "抗體"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "re6-coop-quick-shot", name: "合作快射窗口", category: "general", type: "tactic", rarity: "rare", cost: 1, draw: 2, gainEnergy: 1, blockAll: 4, text: "抽 2 張牌，獲得 1 能量，全隊獲得 4 護甲。", upgrade: { draw: 3, blockAll: 7 }, tags: ["生化危機6", "合作"], sourceId: "re6", sourceName: "生化危機6" },
    { id: "er-transient-moonlight", name: "名刀月隱·居合光波", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 15, pierce: true, text: "穿透護甲造成 15 傷害。", upgrade: { damage: 22 }, tags: ["艾爾登法環", "月隱"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-corpse-piler-bloodflame", name: "屍山血海·連斬血焰", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 16, burnAll: 4, addStress: 2, text: "對所有敵人造成 16 傷害並施加 4 燃燒；全隊壓力 +2。", upgrade: { damageAll: 24, burnAll: 7, addStress: 0 }, tags: ["艾爾登法環", "血焰"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-blasphemous-flame", name: "褻瀆聖劍·掠奪火", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 26, burnTarget: 6, healLowest: 6, text: "造成 26 傷害並施加 6 燃燒，治療生命比例最低的隊員 6 生命。", upgrade: { damage: 36, burnTarget: 10, healLowest: 10 }, tags: ["艾爾登法環", "火焰"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-lion-claw-crush", name: "獅子斬重砸", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 28, blockAll: 5, text: "造成 28 傷害，全隊獲得 5 護甲。", upgrade: { damage: 39, blockAll: 8 }, tags: ["艾爾登法環", "重武器"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-black-knife-wave", name: "黑刀死亡波紋", category: "general", type: "attack", rarity: "rare", cost: 1, damage: 14, pierce: true, weakTarget: 5, poisonTarget: 4, text: "穿透護甲造成 14 傷害，使目標虛弱 5 點並中毒 4 點。", upgrade: { damage: 20, weakTarget: 8, poisonTarget: 7 }, tags: ["艾爾登法環", "黑刀"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-ancient-dragon-lightning", name: "古龍雷槍風暴", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 18, weakAll: 3, text: "對所有敵人造成 18 傷害，並使所有敵人虛弱 3 點。", upgrade: { damageAll: 27, weakAll: 5 }, tags: ["艾爾登法環", "古龍"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-scarlet-aeonia", name: "猩紅艾奧尼亞", category: "general", type: "attack", rarity: "rare", cost: 3, damageAll: 22, poisonAll: 8, exhaust: true, text: "對所有敵人造成 22 傷害並施加 8 中毒，耗盡。", upgrade: { damageAll: 32, poisonAll: 12 }, tags: ["艾爾登法環", "腐敗"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-starscourge-arrow-rain", name: "碎星箭雨", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 15, draw: 1, text: "對所有敵人造成 15 傷害，抽 1 張牌。", upgrade: { damageAll: 22, draw: 2 }, tags: ["艾爾登法環", "重力"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-flame-redmanes", name: "紅獅子火焰", category: "general", type: "attack", rarity: "uncommon", cost: 1, damageAll: 11, burnAll: 5, text: "對所有敵人造成 11 傷害並施加 5 燃燒。", upgrade: { damageAll: 17, burnAll: 8 }, tags: ["艾爾登法環", "戰灰"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-godslayer-blackflame", name: "狩神黑焰", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 24, pierce: true, burnTarget: 8, text: "穿透護甲造成 24 傷害，並施加 8 燃燒。", upgrade: { damage: 34, burnTarget: 12 }, tags: ["艾爾登法環", "黑焰"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-golden-vow", name: "黃金樹立誓", category: "general", type: "support", rarity: "rare", cost: 1, blockAll: 12, draw: 1, reduceStress: 4, text: "全隊獲得 12 護甲、抽 1 張牌，壓力 -4。", upgrade: { blockAll: 18, draw: 2, reduceStress: 7 }, tags: ["艾爾登法環", "祈禱"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "er-bloodhound-step", name: "獵犬步伐", category: "general", type: "tactic", rarity: "rare", cost: 1, evadeAll: 1, draw: 1, gainEnergy: 1, text: "全隊獲得 1 次閃避，抽 1 張牌並獲得 1 能量。", upgrade: { draw: 2 }, tags: ["艾爾登法環", "戰灰"], sourceId: "elden-ring", sourceName: "艾爾登法環" },
    { id: "blood-awakening", name: "血統覺醒", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 18, gainEnergy: 1, addStress: 8, text: "造成 18 點傷害，獲得 1 能量；全隊壓力 +8。", upgrade: { damage: 26, addStress: 4 }, tags: ["鄭吒", "專屬"] },
    { id: "mentor-demo", name: "引導者示範", category: "signature", type: "attack", rarity: "signature", cost: 0, damage: 24, blockAll: 8, exhaust: true, text: "造成 24 點傷害，全隊獲得 8 護甲，耗盡。", upgrade: { damage: 32, blockAll: 12 }, tags: ["張杰", "專屬"] },
    { id: "mental-link", name: "精神鏈接", category: "signature", type: "support", rarity: "signature", cost: 1, blockAll: 3, draw: 1, reduceStress: 4, text: "全隊獲得 3 護甲，抽 1 張牌，壓力 -4。", upgrade: { blockAll: 6, reduceStress: 7 }, tags: ["詹嵐", "專屬"] },
    { id: "sniper-line", name: "零點狙擊", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 22, text: "造成 22 點傷害。", upgrade: { damage: 32 }, tags: ["零點", "專屬"] },
    { id: "reckless-charge", name: "冒險突進", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 13, addStress: 3, text: "造成 13 點傷害；全隊壓力 +3。", upgrade: { damage: 19, addStress: 1 }, tags: ["李蕭毅", "專屬"] },
    { id: "iron-guard", name: "鐵壁守護", category: "signature", type: "guard", rarity: "signature", cost: 1, blockAll: 9, text: "全隊獲得 9 護甲。", upgrade: { blockAll: 14 }, tags: ["牟剛", "專屬"] },
    { id: "survival-instinct", name: "求生本能", category: "signature", type: "tactic", rarity: "signature", cost: 0, draw: 1, gainEnergy: 1, exhaust: true, text: "抽 1 張牌並獲得 1 能量，耗盡。", upgrade: { draw: 2 }, tags: ["李帥西", "專屬"] },
    { id: "strategist-calculation", name: "楚軒推演", category: "signature", type: "tactic", rarity: "signature", cost: 0, draw: 2, exhaust: true, text: "抽 2 張牌，耗盡。", upgrade: { draw: 3 }, tags: ["楚軒", "專屬"] },
    { id: "shadow-step", name: "影步刺殺", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 10, draw: 1, text: "造成 10 點傷害，抽 1 張牌。", upgrade: { damage: 16 }, tags: ["趙櫻空", "專屬"] },
    { id: "suppressive-fire", name: "重火力壓制", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 12, blockAll: 4, text: "對所有敵人造成 12 點傷害，全隊獲得 4 護甲。", upgrade: { damageAll: 17, blockAll: 7 }, tags: ["霸王", "專屬"] },
    { id: "crisis-preview", name: "危機預演", category: "signature", type: "tactic", rarity: "signature", cost: 1, draw: 1, blockAll: 5, text: "抽 1 張牌，全隊獲得 5 護甲。", upgrade: { draw: 2, blockAll: 7 }, tags: ["蕭宏律", "專屬"] },
    { id: "artifact-reading", name: "古物解讀", category: "signature", type: "support", rarity: "signature", cost: 1, draw: 2, blockAll: 3, text: "抽 2 張牌，全隊獲得 3 護甲。", upgrade: { cost: 0, blockAll: 5 }, tags: ["齊騰一", "專屬"] },
    { id: "wind-arrow", name: "風之矢", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 25, text: "對一名敵人造成 25 點傷害。", upgrade: { damage: 34 }, tags: ["張恆", "專屬"] },
    { id: "soul-volley", name: "靈魂齊射", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 14, text: "對所有敵人造成 14 點傷害。", upgrade: { damageAll: 20 }, tags: ["銘煙薇", "專屬"] },
    { id: "flying-needle", name: "飛針渡厄", category: "signature", type: "support", rarity: "signature", cost: 1, damage: 8, healLowest: 8, text: "造成 8 點傷害，治療生命比例最低的隊員 8 點生命。", upgrade: { damage: 12, healLowest: 12 }, tags: ["程嘯", "專屬"] },
    { id: "demolition-charge", name: "定向爆破", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 16, exhaust: true, text: "對所有敵人造成 16 點傷害，耗盡。", upgrade: { damageAll: 23 }, tags: ["王俠", "專屬"] },
    { id: "mecha-deploy", name: "機甲展開", category: "signature", type: "tactic", rarity: "signature", cost: 1, blockAll: 7, gainEnergy: 1, text: "全隊獲得 7 護甲，獲得 1 點能量。", upgrade: { blockAll: 11 }, tags: ["羅甘道", "專屬"] },
    { id: "clear-mind", name: "澄明心境", category: "signature", type: "support", rarity: "signature", cost: 1, draw: 2, reduceStress: 6, text: "抽 2 張牌，全隊壓力 -6。", upgrade: { cost: 0, reduceStress: 8 }, tags: ["劉鬱", "專屬"] },
    { id: "rapid-adaptation", name: "高速適應", category: "signature", type: "tactic", rarity: "signature", cost: 1, draw: 2, gainEnergy: 1, text: "抽 2 張牌，獲得 1 點能量。", upgrade: { draw: 3 }, tags: ["林俊天", "專屬"] },
    { id: "sand-burial", name: "黃沙埋葬", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 12, blockAll: 5, text: "對所有敵人造成 12 點傷害，全隊獲得 5 護甲。", upgrade: { damageAll: 18, blockAll: 8 }, tags: ["伊莫頓", "專屬"] },
    { id: "black-flame-annihilation", name: "原暗·黑炎寂滅", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 28, ownerStressDamageRatio: 0.25, ownerStressDamageCap: 20, burnTarget: 6, addStress: 10, text: "造成 28 傷害，依複製體鄭吒壓力追加最多 20 傷害，並施加 6 燃燒；全隊壓力 +10。", upgrade: { damage: 36, burnTarget: 9, addStress: 6 }, tags: ["複製體鄭吒", "黑炎"] },
    { id: "causality-bullet", name: "因果率彈道", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 15, pierce: true, stunTarget: 1, draw: 2, exhaust: true, text: "穿透護甲造成 15 傷害，封鎖目標下一次行動並抽 2 張牌，耗盡。", upgrade: { damage: 22, cost: 0 }, tags: ["複製體楚軒", "因果律"] },
    { id: "spatial-sever", name: "心靈之光·空裂", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 20, pierce: true, executeBelow: 0.35, executeDamage: 16, evadeOwner: 1, text: "穿透護甲造成 20 傷害；目標生命低於 35% 時追加 16 傷害，趙綴空獲得 1 次閃避。", upgrade: { damage: 27, executeDamage: 24 }, tags: ["趙綴空", "空間"] },
    { id: "eva-rampage", name: "初號機暴走", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 14, blockAll: 8, gainEnergy: 1, addStress: 8, text: "對所有敵人造成 14 傷害，全隊獲得 8 護甲與 1 能量；全隊壓力 +8。", upgrade: { damageAll: 20, blockAll: 12, addStress: 4 }, tags: ["複製體羅甘道", "機甲"] },
    { id: "psychic-crush", name: "念動力壓殺", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 8, weakTarget: 8, stunTarget: 1, text: "造成 8 傷害，使目標虛弱 8 點並封鎖下一次行動。", upgrade: { damage: 14, weakTarget: 12 }, tags: ["湯姆", "念動力"] },
    { id: "human-completion", name: "人類補全陣式", category: "signature", type: "support", rarity: "signature", cost: 2, healAll: 8, blockAll: 8, reduceStress: 6, draw: 2, exhaust: true, text: "全隊恢復 8 生命、獲得 8 護甲、壓力 -6，抽 2 張牌，耗盡。", upgrade: { healAll: 12, blockAll: 12, reduceStress: 10 }, tags: ["亞當", "補全"] },
    { id: "immortal-sword-array", name: "誅仙劍陣", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 18, burnAll: 6, exhaust: true, text: "對所有敵人造成 18 傷害並施加 6 燃燒，耗盡。", upgrade: { damageAll: 26, burnAll: 9 }, tags: ["羅應龍", "劍陣"] },
    { id: "heaven-cleaver", name: "斬天拔刀式", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 27, pierce: true, blockAll: 4, text: "穿透護甲造成 27 傷害，全隊獲得 4 護甲。", upgrade: { damage: 38, blockAll: 7 }, tags: ["宋天", "斬艦刀"] },
    { id: "probability-swindle", name: "概率欺詐", category: "signature", type: "tactic", rarity: "signature", cost: 0, draw: 3, gainEnergy: 1, addStress: 6, exhaust: true, text: "抽 3 張牌並獲得 1 能量；全隊壓力 +6，耗盡。", upgrade: { draw: 4, addStress: 3 }, tags: ["尼奧斯", "概率"] },
    { id: "absolute-zero-domain", name: "絕對零度領域", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 10, blockAll: 8, weakAll: 5, text: "對所有敵人造成 10 傷害並使其虛弱 5 點，全隊獲得 8 護甲。", upgrade: { damageAll: 15, blockAll: 12, weakAll: 8 }, tags: ["崗尼爾", "冰霜"] },
    { id: "brahma-fire-wheel", name: "梵天業火輪", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 13, burnAll: 5, text: "對所有敵人造成 13 傷害並施加 5 燃燒。", upgrade: { damageAll: 18, burnAll: 8 }, tags: ["濕婆·甘天", "業火"] },
    { id: "serpent-eye-curse", name: "蛇瞳咒殺", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 8, poisonTarget: 6, weakTarget: 5, stunTarget: 1, text: "造成 8 傷害，施加 6 中毒、5 虛弱，並阻斷目標下一次行動。", upgrade: { damage: 12, poisonTarget: 9, weakTarget: 8 }, tags: ["拉米亞", "蛇瞳"] },
    { id: "summoned-wraiths", name: "怨靈群召", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 10, poisonAll: 3, blockAll: 5, text: "對所有敵人造成 10 傷害並施加 3 中毒，全隊獲得 5 護甲。", upgrade: { damageAll: 15, poisonAll: 5, blockAll: 8 }, tags: ["阿羅特", "召喚"] },
    { id: "holy-bastion", name: "聖壁堡壘", category: "signature", type: "guard", rarity: "signature", cost: 2, blockAll: 16, healLowest: 8, text: "全隊獲得 16 護甲，治療生命比例最低的隊員 8 點生命。", upgrade: { blockAll: 22, healLowest: 12 }, tags: ["理查德", "聖盾"] },
    { id: "sanctuary-prayer", name: "聖域禱言", category: "signature", type: "support", rarity: "signature", cost: 1, healAll: 6, reduceStress: 5, draw: 1, text: "全隊恢復 6 生命、壓力 -5，抽 1 張牌。", upgrade: { healAll: 9, reduceStress: 8 }, tags: ["艾蓮娜", "聖光"] },
    { id: "dual-gun-execution", name: "雙槍處刑", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 23, pierce: true, draw: 1, text: "穿透護甲造成 23 傷害，抽 1 張牌。", upgrade: { damage: 32, draw: 2 }, tags: ["凱文", "槍鬥"] },
    { id: "bone-prison", name: "白骨牢城", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 9, stunTarget: 1, blockAll: 8, text: "對所有敵人造成 9 傷害，阻斷目標下一次行動，全隊獲得 8 護甲。", upgrade: { damageAll: 14, blockAll: 12 }, tags: ["阿蒙", "死靈"] },
    { id: "venom-hive", name: "萬蠱毒巢", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 8, poisonAll: 6, weakAll: 2, text: "對所有敵人造成 8 傷害，施加 6 中毒與 2 虛弱。", upgrade: { damageAll: 12, poisonAll: 9, weakAll: 4 }, tags: ["娜雅", "蠱毒"] },
    { id: "magnetic-railstorm", name: "磁軌雷暴", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 16, pierce: true, blockAll: 5, text: "穿透護甲對所有敵人造成 16 傷害，全隊獲得 5 護甲。", upgrade: { damageAll: 23, blockAll: 8 }, tags: ["維克多", "磁暴"] },
    { id: "phase-collapse", name: "相位塌縮", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 14, stunTarget: 1, evadeAll: 1, exhaust: true, text: "造成 14 傷害，阻斷目標下一次行動，全隊獲得 1 次閃避，耗盡。", upgrade: { damage: 21 }, tags: ["莎拉", "空間"] },
    { id: "hinokami-water-dragon", name: "火之神神樂·水龍轉生", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 22, burnAll: 8, blockAll: 8, text: "水之呼吸與日之呼吸交疊，對所有敵人造成 22 傷害、8 燃燒，全隊獲得 8 護甲。", upgrade: { damageAll: 32, burnAll: 12, blockAll: 12 }, tags: ["灶門炭治郎", "呼吸法"] },
    { id: "giyu-dead-calm", name: "水之呼吸·拾壹之型 凪", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 12, blockAll: 18, evadeAll: 1, text: "凪抹消斬擊軌跡，對所有敵人造成 12 傷害，全隊獲得 18 護甲與 1 次閃避。", upgrade: { damageAll: 18, blockAll: 26 }, tags: ["富岡義勇", "水柱"] },
    { id: "kurama-rasenshuriken", name: "九喇嘛·螺旋手裏劍", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 30, weakAll: 6, gainEnergy: 1, text: "尾獸查克拉凝成風遁，對所有敵人造成 30 傷害並虛弱 6 點，獲得 1 能量。", upgrade: { damageAll: 42, weakAll: 9 }, tags: ["漩渦鳴人", "九尾"] },
    { id: "gear-five-dawn", name: "五檔·黎明巨拳", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 28, stunAll: 1, evadeOwner: 2, addStress: 6, text: "尼卡形態扭曲戰場，對所有敵人造成 28 傷害並阻斷一次行動；路飛獲得 2 次閃避，全隊壓力 +6。", upgrade: { damageAll: 40, addStress: 3 }, tags: ["蒙奇·D·路飛", "尼卡"] },
    { id: "kamehameha-limit", name: "界王拳·龜派氣功", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 48, pierce: true, gainEnergy: 1, addStress: 8, text: "穿透護甲造成 48 傷害，獲得 1 能量；爆發後全隊壓力 +8。", upgrade: { damage: 66, addStress: 4 }, tags: ["孫悟空", "氣功"] },
    { id: "buddha-lotus-flame", name: "佛怒火蓮", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 32, burnAll: 12, exhaust: true, text: "融合異火爆裂，對所有敵人造成 32 傷害並施加 12 燃燒，耗盡。", upgrade: { damageAll: 45, burnAll: 18 }, tags: ["蕭炎", "異火"] },
    { id: "final-getsuga-tensho", name: "最後的月牙天衝", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 30, pierce: true, weakAll: 5, addStress: 6, text: "穿透護甲對所有敵人造成 30 傷害並虛弱 5 點；全隊壓力 +6。", upgrade: { damageAll: 42, weakAll: 8, addStress: 3 }, tags: ["黑崎一護", "月牙"] },
    { id: "truth-gate-alchemy", name: "真理之門鍊成", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 20, blockAll: 16, draw: 2, text: "鍊成戰場，對所有敵人造成 20 傷害，全隊獲得 16 護甲，抽 2 張牌。", upgrade: { damageAll: 28, blockAll: 22 }, tags: ["愛德華·艾力克", "鍊金"] },
    { id: "alphonse-soul-armor-guard", name: "阿爾馮斯·靈魂鎧甲", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 12, blockAll: 28, healAll: 5, text: "阿爾以鎧甲身體頂住衝擊，對所有敵人造成 12 傷害，全隊獲得 28 護甲並恢復 5 生命。", upgrade: { damageAll: 18, blockAll: 40, healAll: 8 }, tags: ["阿爾馮斯", "鎧甲"] },
    { id: "roy-flame-alchemy", name: "羅伊·焰之鍊成", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 24, burnAll: 8, weakAll: 4, text: "響指點燃氧氣線，對所有敵人造成 24 傷害、燃燒 8 點並虛弱 4 點。", upgrade: { damageAll: 34, burnAll: 12, weakAll: 7 }, tags: ["羅伊·馬斯坦古", "焰之鍊金術"] },
    { id: "riza-sniper-cover", name: "莉莎·鷹眼掩護", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 22, pierce: true, draw: 2, blockAll: 6, text: "精準射擊穿透護甲造成 22 傷害，抽 2 張牌，全隊獲得 6 護甲。", upgrade: { damage: 31, draw: 3, blockAll: 10 }, tags: ["莉莎·霍克愛", "狙擊"] },
    { id: "scar-deconstruction-array", name: "斯卡·破壞陣", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 36, pierce: true, weakTarget: 8, addStress: 3, text: "右臂破壞陣分解目標，穿透護甲造成 36 傷害並虛弱 8 點；全隊壓力 +3。", upgrade: { damage: 50, weakTarget: 12, addStress: 1 }, tags: ["斯卡", "破壞"] },
    { id: "izumi-curtis-counter", name: "伊茲米·主婦反擊", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 28, damageAll: 10, stunTarget: 1, blockAll: 8, text: "伊茲米把敵人摔進鍊成地刺，造成 28 傷害與 10 群體傷害，封鎖目標下一次行動，全隊獲得 8 護甲。", upgrade: { damage: 40, damageAll: 16, blockAll: 12 }, tags: ["伊茲米", "鍊金體術"] },
    { id: "hohenheim-sage-circle", name: "霍恩海姆·賢者反制陣", category: "signature", type: "support", rarity: "signature", cost: 3, healAll: 16, blockAll: 18, draw: 2, reduceStress: 8, text: "霍恩海姆啟動反制陣，全隊恢復 16 生命、獲得 18 護甲、壓力 -8，抽 2 張牌。", upgrade: { healAll: 24, blockAll: 26, draw: 3, reduceStress: 12 }, tags: ["霍恩海姆", "賢者之石"] },
    { id: "rumbling-founder-step", name: "地鳴·始祖踏平", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 36, weakAll: 8, blockAll: 10, addStress: 10, exhaust: true, text: "巨人群踐踏戰場，對所有敵人造成 36 傷害並虛弱 8 點，全隊獲得 10 護甲與 10 壓力，耗盡。", upgrade: { damageAll: 50, weakAll: 12, addStress: 6 }, tags: ["艾連·葉卡", "巨人"] },
    { id: "mikasa-neck-slice", name: "立體機動·圍巾斬頸", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 28, pierce: true, draw: 1, evadeOwner: 1, text: "穿透護甲造成 28 傷害，抽 1 張牌，米卡莎獲得 1 次閃避。", upgrade: { damage: 39, draw: 2 }, tags: ["米卡莎", "阿克曼"] },
    { id: "armin-colossal-blast", name: "超大型巨人化·爆風", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 34, burnAll: 8, blockAll: 8, addStress: 8, exhaust: true, text: "超大型爆風對所有敵人造成 34 傷害並燃燒 8 點，全隊獲得 8 護甲與 8 壓力，耗盡。", upgrade: { damageAll: 48, burnAll: 12, addStress: 4 }, tags: ["阿爾敏", "超大型巨人"] },
    { id: "levi-spinning-cleanup", name: "阿克曼旋斬", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 34, pierce: true, executeBelow: 0.4, executeDamage: 20, evadeOwner: 1, text: "穿透護甲造成 34 傷害；目標生命低於 40% 時追加 20 傷害，兵長獲得 1 次閃避。", upgrade: { damage: 46, executeDamage: 30 }, tags: ["兵長", "阿克曼"] },
    { id: "jajanken-covenant", name: "猜猜拳·制約一擊", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 46, stunTarget: 1, addStress: 10, text: "以制約換取爆發，造成 46 傷害並阻斷目標下一次行動；全隊壓力 +10。", upgrade: { damage: 64, addStress: 6 }, tags: ["小傑·富力士", "念能力"] },
    { id: "starburst-stream", name: "星爆氣流斬", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, pierce: true, draw: 2, evadeOwner: 1, text: "雙劍連斬穿透護甲造成 30 傷害，抽 2 張牌，桐人獲得 1 次閃避。", upgrade: { damage: 42, draw: 3 }, tags: ["桐人", "雙劍"] },
    { id: "devil-breaker-buster", name: "Devil Breaker·Buster Arm", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 32, executeBelow: 0.35, executeDamage: 18, evadeOwner: 1, text: "Devil Breaker抓取處刑，造成 32 傷害；目標生命低於 35% 時追加 18 穿甲傷害，尼祿獲得 1 次閃避。", upgrade: { damage: 44, executeDamage: 28 }, tags: ["尼祿", "Devil Breaker"] },
    { id: "nightmare-summon", name: "Nightmare召喚", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 22, weakAll: 6, draw: 2, exhaust: true, text: "V讀出詩句，Shadow與Griffon撕開破綻，Nightmare砸入戰場；對所有敵人造成 22 傷害並虛弱 6 點，抽 2 張牌，耗盡。", upgrade: { damageAll: 31, weakAll: 9, draw: 3 }, tags: ["V", "魔獸"] },
    { id: "sin-devil-trigger", name: "Sin Devil Trigger", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 36, burnAll: 10, gainEnergy: 1, addStress: 6, exhaust: true, text: "但丁解放真魔人，對所有敵人造成 36 傷害並施加 10 燃燒，獲得 1 能量；全隊壓力 +6，耗盡。", upgrade: { damageAll: 50, burnAll: 15, addStress: 3 }, tags: ["但丁", "真魔人"] },
    { id: "gintoki-toya-lake-cleave", name: "白夜叉·洞爺湖斬", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 32, pierce: true, blockAll: 6, text: "銀時以木刀正面劈開防線，穿透護甲造成 32 傷害，全隊獲得 6 護甲。", upgrade: { damage: 44, blockAll: 10 }, tags: ["坂田銀時", "白夜叉"] },
    { id: "shinpachi-glasses-retort", name: "眼鏡吐槽結界", category: "signature", type: "support", rarity: "signature", cost: 1, draw: 2, reduceStress: 8, blockAll: 5, text: "新八把失控場面拉回節奏，抽 2 張牌，全隊壓力 -8 並獲得 5 護甲。", upgrade: { draw: 3, reduceStress: 12, blockAll: 8 }, tags: ["志村新八", "吐槽"] },
    { id: "kagura-yato-umbrella", name: "夜兔血脈·傘砲亂舞", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 28, pierce: true, addStress: 5, text: "神樂以夜兔體術與傘砲掃平戰場，穿透護甲對所有敵人造成 28 傷害；全隊壓力 +5。", upgrade: { damageAll: 40, addStress: 2 }, tags: ["神樂", "夜兔"] },
    { id: "tsukuyo-kunai-rain", name: "百華·苦無雨", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 16, poisonAll: 6, evadeOwner: 1, text: "月詠投出苦無雨，對所有敵人造成 16 傷害並施加 6 中毒，自身獲得 1 次閃避。", upgrade: { damageAll: 23, poisonAll: 9 }, tags: ["月詠", "百華"] },
    { id: "hijikata-shinsengumi-charge", name: "鬼之副長·真選組突擊", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 12, blockAll: 18, weakAll: 3, text: "土方帶隊強行破門，對所有敵人造成 12 傷害並虛弱 3 點，全隊獲得 18 護甲。", upgrade: { damageAll: 18, blockAll: 26, weakAll: 5 }, tags: ["土方十四郎", "真選組"] },
    { id: "okita-bazooka-feint", name: "一番隊·火箭筒佯攻", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, stunTarget: 1, draw: 1, text: "沖田從死角開火，造成 30 傷害，封鎖目標下一次行動並抽 1 張牌。", upgrade: { damage: 42, draw: 2 }, tags: ["沖田總悟", "真選組"] },
    { id: "katsura-joyo-bomb-plan", name: "不是假髮·攘夷爆破案", category: "signature", type: "tactic", rarity: "signature", cost: 1, damageAll: 14, draw: 2, weakAll: 4, exhaust: true, text: "桂啟動早就埋好的路線，對所有敵人造成 14 傷害並虛弱 4 點，抽 2 張牌，耗盡。", upgrade: { damageAll: 20, weakAll: 7, draw: 3 }, tags: ["桂小太郎", "攘夷"] },
    { id: "takasugi-kiheitai-rend", name: "鬼兵隊·斬幕", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 34, executeBelow: 0.4, executeDamage: 22, addStress: 4, text: "高杉瞄準時代裂縫斬下，造成 34 傷害；目標生命低於 40% 時追加 22 穿甲傷害，全隊壓力 +4。", upgrade: { damage: 46, executeDamage: 32, addStress: 2 }, tags: ["高杉晉助", "鬼兵隊"] },
    { id: "mark-seven-repulsor-barrage", name: "Mark VII·脈衝齊射", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 26, pierce: true, blockAll: 8, text: "托尼展開環形火控，穿透護甲對所有敵人造成 26 傷害，全隊獲得 8 護甲。", upgrade: { damageAll: 36, blockAll: 12 }, tags: ["托尼·史塔克", "裝甲"] },
    { id: "captain-shield-rally", name: "隊長盾陣集結", category: "signature", type: "guard", rarity: "signature", cost: 2, damage: 14, blockAll: 20, weakTarget: 4, text: "盾牌砸開前線，造成 14 傷害，使目標虛弱 4 點，全隊獲得 20 護甲。", upgrade: { damage: 22, blockAll: 28, weakTarget: 7 }, tags: ["史蒂夫·羅傑斯", "盾牌"] },
    { id: "mjolnir-lightning-storm", name: "妙爾尼爾雷暴", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 30, stunTarget: 1, gainEnergy: 1, text: "索爾召下雷暴，對所有敵人造成 30 傷害，封鎖目標下一次行動，獲得 1 能量。", upgrade: { damageAll: 42 }, tags: ["索爾", "雷神"] },
    { id: "hulk-smash-leap", name: "浩克躍擊粉碎", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 52, stunTarget: 1, addStress: 8, executeBelow: 0.35, executeDamage: 20, text: "浩克躍入敵陣造成 52 傷害，封鎖目標下一次行動；目標生命低於 35% 時追加 20 穿甲傷害，全隊壓力 +8。", upgrade: { damage: 70, executeDamage: 32, addStress: 4 }, tags: ["布魯斯·班納", "浩克"] },
    { id: "widow-bite-lockdown", name: "黑寡婦拘束連擊", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 12, stunTarget: 1, draw: 2, weakTarget: 5, text: "造成 12 傷害，封鎖目標下一次行動，使其虛弱 5 點，抽 2 張牌。", upgrade: { damage: 18, draw: 3, weakTarget: 8 }, tags: ["娜塔莎·羅曼諾夫", "特工"] },
    { id: "hawkeye-trick-shot", name: "鷹眼穿城一箭", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 28, pierce: true, draw: 1, weakTarget: 4, text: "穿透護甲造成 28 傷害，使目標虛弱 4 點，抽 1 張牌。", upgrade: { damage: 40, draw: 2, weakTarget: 7 }, tags: ["克林特·巴頓", "弓箭"] },
    { id: "superman-heat-vision-dive", name: "超人·熱視線俯衝", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 32, burnAll: 6, blockAll: 8, text: "超人從高空俯衝，以熱視線切開戰場，對所有敵人造成 32 傷害與 6 燃燒，全隊獲得 8 護甲。", upgrade: { damageAll: 44, burnAll: 10, blockAll: 12 }, tags: ["克拉克·肯特", "超人"] },
    { id: "batman-kryptonite-trap", name: "蝙蝠俠·氪石陷阱", category: "signature", type: "tactic", rarity: "signature", cost: 2, damage: 18, stunTarget: 1, weakAll: 6, blockAll: 8, text: "布魯斯啟動預設陷阱，造成 18 傷害，封鎖目標下一次行動，使所有敵人虛弱 6 點，全隊獲得 8 護甲。", upgrade: { damage: 26, weakAll: 9, blockAll: 12 }, tags: ["布魯斯·韋恩", "蝙蝠俠"] },
    { id: "wonder-woman-lasso-smite", name: "神力女超人·真言套索斬", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, stunTarget: 1, blockAll: 10, draw: 1, text: "黛安娜以真言套索拉住敵人，造成 30 傷害，封鎖目標下一次行動，全隊獲得 10 護甲，抽 1 張牌。", upgrade: { damage: 42, blockAll: 15, draw: 2 }, tags: ["黛安娜·普林斯", "神力女超人"] },
    { id: "gipsy-danger-plasma-caster", name: "危險流浪者·電漿炮", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 30, pierce: true, burnAll: 6, blockAll: 8, text: "機甲掌心電漿撕開怪獸甲殼，穿透護甲對所有敵人造成 30 傷害並燃燒 6 點，全隊獲得 8 護甲。", upgrade: { damageAll: 42, burnAll: 10, blockAll: 12 }, tags: ["羅利·貝克特", "危險流浪者"] },
    { id: "mako-drift-counter", name: "真子·漂移反制", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 14, stunTarget: 1, draw: 2, blockAll: 8, text: "從神經共感裡讀出怪獸動作，造成 14 傷害，封鎖目標下一次行動，抽 2 張牌，全隊獲得 8 護甲。", upgrade: { damage: 22, draw: 3, blockAll: 12 }, tags: ["森真子", "神經共感"] },
    { id: "pentecost-final-march", name: "潘特考斯特·最後進軍", category: "signature", type: "guard", rarity: "signature", cost: 2, blockAll: 22, weakAll: 4, gainEnergy: 1, addStress: 4, text: "破碎穹頂發出最後命令，全隊獲得 22 護甲，所有敵人虛弱 4 點，獲得 1 能量；全隊壓力 +4。", upgrade: { blockAll: 30, weakAll: 7, addStress: 2 }, tags: ["史塔克·潘特考斯特", "破碎穹頂"] },
    { id: "striker-eureka-missile-run", name: "尤里卡突襲·導彈雨", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 34, pierce: true, weakAll: 4, exhaust: true, text: "尤里卡突襲者鎖定多重目標，穿透護甲對所有敵人造成 34 傷害並虛弱 4 點，耗盡。", upgrade: { damageAll: 48, weakAll: 7 }, tags: ["赫克·韓森", "尤里卡突襲者"] },
    { id: "max-shotgun-road-duel", name: "麥斯·雙管路戰", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, pierce: true, draw: 1, evadeOwner: 1, text: "近距離雙管霰彈打穿車門，穿透護甲造成 30 傷害，抽 1 張牌，麥斯獲得 1 次閃避。", upgrade: { damage: 42, draw: 2 }, tags: ["麥斯", "荒原"] },
    { id: "furiosa-war-rig-breakthrough", name: "芙莉歐莎·戰爭車破陣", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 14, blockAll: 20, weakAll: 3, text: "戰爭車頂著火線撞開追兵，對所有敵人造成 14 傷害並虛弱 3 點，全隊獲得 20 護甲。", upgrade: { damageAll: 21, blockAll: 30, weakAll: 5 }, tags: ["芙莉歐莎", "戰爭車"] },
    { id: "nux-witness-me-charge", name: "納克斯·見證我衝鋒", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 24, gainEnergy: 1, addStress: 8, exhaust: true, text: "納克斯踩死油門衝向火線，造成 24 傷害並獲得 1 能量；全隊壓力 +8，耗盡。", upgrade: { damage: 34, addStress: 4 }, tags: ["納克斯", "戰爭男孩"] },
    { id: "capable-redemption-signal", name: "卡帕布·救贖信號", category: "signature", type: "support", rarity: "signature", cost: 1, healLowest: 10, reduceStress: 8, draw: 1, blockAll: 4, text: "她在引擎轟鳴中拉回失控的人，治療生命最低隊員 10 點，全隊壓力 -8，抽 1 張牌並獲得 4 護甲。", upgrade: { healLowest: 15, reduceStress: 12, draw: 2, blockAll: 7 }, tags: ["卡帕布", "救援"] },
    { id: "leon-wing-shooter-quickshot", name: "里昂·雙槍快射", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, pierce: true, draw: 1, evadeOwner: 1, text: "Wing Shooter雙槍連射，穿透護甲造成 30 傷害，抽 1 張牌，里昂獲得 1 次閃避。", upgrade: { damage: 42, draw: 2 }, tags: ["里昂", "雙槍"] },
    { id: "helena-hydra-breaker", name: "海蓮娜·Hydra破圍", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 26, stunTarget: 1, blockAll: 8, text: "Hydra霰彈把包圍線轟開，對所有敵人造成 26 傷害，封鎖目標下一次行動，全隊獲得 8 護甲。", upgrade: { damageAll: 37, blockAll: 12 }, tags: ["海蓮娜", "霰彈"] },
    { id: "chris-bsaa-fireline", name: "克里斯·BSAA火線推進", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 16, blockAll: 20, weakAll: 3, text: "克里斯帶隊壓上火線，對所有敵人造成 16 傷害並虛弱 3 點，全隊獲得 20 護甲。", upgrade: { damageAll: 24, blockAll: 30, weakAll: 5 }, tags: ["克里斯", "BSAA"] },
    { id: "piers-anti-materiel-sacrifice", name: "皮爾斯·反器材犧牲射擊", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 46, pierce: true, weakTarget: 8, addStress: 6, text: "反器材步槍鎖定變異核心，穿透護甲造成 46 傷害並使目標虛弱 8 點；全隊壓力 +6。", upgrade: { damage: 64, weakTarget: 12, addStress: 3 }, tags: ["皮爾斯", "狙擊"] },
    { id: "jake-wesker-blood-combo", name: "傑克·威斯卡血脈連擊", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 32, executeBelow: 0.35, executeDamage: 18, evadeOwner: 1, text: "傑克近身連打感染核心，造成 32 傷害；目標生命低於 35% 時追加 18 穿甲傷害，傑克獲得 1 次閃避。", upgrade: { damage: 44, executeDamage: 28 }, tags: ["傑克", "血脈"] },
    { id: "sherry-g-virus-regeneration", name: "雪莉·G病毒再生", category: "signature", type: "support", rarity: "signature", cost: 1, healAll: 8, reduceStress: 6, blockAll: 6, draw: 1, text: "雪莉以再生能力穩住隊伍，全隊恢復 8 生命、壓力 -6、獲得 6 護甲，抽 1 張牌。", upgrade: { healAll: 12, reduceStress: 10, blockAll: 10 }, tags: ["雪莉", "再生"] },
    { id: "ada-crossbow-shadow", name: "艾達·弩箭暗線", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 18, poisonTarget: 6, stunTarget: 1, draw: 2, text: "艾達從暗處射出弩箭，造成 18 傷害，施加 6 中毒，封鎖目標下一次行動，抽 2 張牌。", upgrade: { damage: 26, poisonTarget: 9, draw: 3 }, tags: ["艾達", "弩箭"] },
    { id: "agent-coop-cover-fire", name: "BSAA特工·合作掩護", category: "signature", type: "guard", rarity: "signature", cost: 1, damage: 12, blockAll: 14, gainEnergy: 1, text: "特工以掩護射擊穩住隊形，造成 12 傷害，全隊獲得 14 護甲並獲得 1 能量。", upgrade: { damage: 18, blockAll: 20 }, tags: ["BSAA特工", "合作"] },
    { id: "tarnished-elden-lord-strike", name: "褪色者·王座破環斬", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 52, pierce: true, gainEnergy: 1, addStress: 6, text: "褪色者以大盧恩共鳴斬向王座，穿透護甲造成 52 傷害，獲得 1 能量；全隊壓力 +6。", upgrade: { damage: 72, addStress: 3 }, tags: ["褪色者", "艾爾登之王"] },
    { id: "melina-kindling-flame", name: "梅琳娜·火種引路", category: "signature", type: "support", rarity: "signature", cost: 1, healAll: 8, reduceStress: 10, blockAll: 8, draw: 1, text: "火種點亮賜福，全隊恢復 8 生命、壓力 -10、獲得 8 護甲，抽 1 張牌。", upgrade: { healAll: 12, reduceStress: 15, blockAll: 12, draw: 2 }, tags: ["梅琳娜", "火種"] },
    { id: "ranni-dark-moon-rite", name: "菈妮·暗月儀式", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 18, weakAll: 7, draw: 2, text: "暗月降下霜白光潮，對所有敵人造成 18 傷害並虛弱 7 點，抽 2 張牌。", upgrade: { damageAll: 26, weakAll: 11, draw: 3 }, tags: ["菈妮", "暗月"] },
    { id: "blaidd-royal-greatsword", name: "布萊澤·王室巨劍冰狼", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 48, weakTarget: 8, blockAll: 10, text: "半狼拖著王室巨劍斬落，造成 48 傷害，使目標虛弱 8 點，全隊獲得 10 護甲。", upgrade: { damage: 66, weakTarget: 12, blockAll: 16 }, tags: ["布萊澤", "王室巨劍"] },
    { id: "millicent-scarlet-waterfowl", name: "米莉森·腐敗水鳥", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 28, poisonAll: 8, evadeOwner: 1, text: "米莉森在腐敗花影中連斬，對所有敵人造成 28 傷害並施加 8 中毒，自身獲得 1 次閃避。", upgrade: { damageAll: 40, poisonAll: 12 }, tags: ["米莉森", "腐敗"] },
    { id: "alexander-jar-cannon-charge", name: "亞歷山大·戰士壺衝鋒", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 18, blockAll: 22, addStress: 3, text: "戰士壺用全身撞進敵陣，對所有敵人造成 18 傷害，全隊獲得 22 護甲；全隊壓力 +3。", upgrade: { damageAll: 26, blockAll: 32, addStress: 1 }, tags: ["亞歷山大", "戰士壺"] },
    { id: "tiche-destined-death", name: "狄希·命定之死黑刀", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 36, pierce: true, poisonTarget: 8, stunTarget: 1, text: "黑刀劃過生命線，穿透護甲造成 36 傷害，施加 8 中毒並封鎖目標下一次行動。", upgrade: { damage: 50, poisonTarget: 12 }, tags: ["黑刀狄希", "命定之死"] },
    { id: "nepheli-stormhawk-axe", name: "涅斐麗·風暴鷹戰斧", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 22, blockAll: 10, draw: 1, text: "風暴鷹盤旋，戰斧劈開前線，對所有敵人造成 22 傷害，全隊獲得 10 護甲，抽 1 張牌。", upgrade: { damageAll: 32, blockAll: 15, draw: 2 }, tags: ["涅斐麗", "風暴"] },
    { id: "jjk-divergent-fist", name: "逕庭拳", category: "general", type: "attack", rarity: "common", cost: 1, damage: 13, weakTarget: 2, text: "造成 13 傷害，使目標虛弱 2 點。咒力延遲命中會讓敵人節奏錯拍。", upgrade: { damage: 19, weakTarget: 4 }, tags: ["咒術回戰", "虎杖"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-black-flash-chain", name: "黑閃連打", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 26, pierce: true, gainEnergy: 1, text: "穿透護甲造成 26 傷害，獲得 1 能量。命中後的空間扭曲會把下一擊推到臨界。", upgrade: { damage: 36 }, tags: ["咒術回戰", "黑閃"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-ten-shadows-nue", name: "十種影法術·鵺", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 13, weakAll: 3, text: "對所有敵人造成 13 傷害，並使其虛弱 3 點。鵺從陰影上方落雷。", upgrade: { damageAll: 19, weakAll: 5 }, tags: ["咒術回戰", "十種影法術"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-straw-doll-resonance", name: "芻靈咒法·共鳴", category: "general", type: "attack", rarity: "uncommon", cost: 1, damage: 11, poisonTarget: 5, draw: 1, text: "造成 11 傷害並施加 5 中毒，抽 1 張牌。稻草人與釘子把傷害回傳本體。", upgrade: { damage: 16, poisonTarget: 8, draw: 2 }, tags: ["咒術回戰", "芻靈咒法"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-cursed-speech-stop", name: "咒言·停下", category: "general", type: "tactic", rarity: "uncommon", cost: 1, damage: 8, stunTarget: 1, draw: 1, text: "造成 8 傷害，封鎖目標下一次行動，抽 1 張牌。聲音先於動作抵達。", upgrade: { damage: 13, draw: 2 }, tags: ["咒術回戰", "咒言"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-ratio-collapse", name: "十劃咒法·瓦落瓦落", category: "general", type: "attack", rarity: "uncommon", cost: 2, damage: 22, blockAll: 5, text: "造成 22 傷害，全隊獲得 5 護甲。七三分點被切開後，崩塌會沿著弱點擴散。", upgrade: { damage: 30, blockAll: 8 }, tags: ["咒術回戰", "十劃咒法"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-simple-domain-guard", name: "簡易領域", category: "general", type: "guard", rarity: "rare", cost: 2, blockAll: 18, evadeAll: 1, text: "全隊獲得 18 護甲與 1 次閃避。用最小術式抵住必中效果。", upgrade: { blockAll: 26 }, tags: ["咒術回戰", "領域對策"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-reverse-cursed-technique", name: "反轉術式", category: "general", type: "support", rarity: "rare", cost: 2, healAll: 10, reduceStress: 8, draw: 1, text: "全隊恢復 10 生命並降低 8 壓力，抽 1 張牌。將負的咒力反轉成治療。", upgrade: { healAll: 15, reduceStress: 12, draw: 2 }, tags: ["咒術回戰", "反轉術式"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "jjk-domain-clash", name: "領域展開對抗", category: "general", type: "tactic", rarity: "rare", cost: 3, damageAll: 18, weakAll: 6, blockAll: 12, exhaust: true, text: "對所有敵人造成 18 傷害並虛弱 6 點，全隊獲得 12 護甲，耗盡。用領域邊界撞開必中規則。", upgrade: { damageAll: 26, weakAll: 9, blockAll: 18 }, tags: ["咒術回戰", "領域展開"], sourceId: "jujutsu-kaisen", sourceName: "咒術回戰" },
    { id: "fma-ground-spike", name: "地刺鍊成", category: "general", type: "attack", rarity: "common", cost: 1, damage: 14, blockAll: 4, text: "造成 14 傷害，全隊獲得 4 護甲。將腳下地面重新鍊成突刺與掩體。", upgrade: { damage: 21, blockAll: 7 }, tags: ["鋼之鍊金術師", "鍊成"], sourceId: "fullmetal-alchemist", sourceName: "鋼之鍊金術師" },
    { id: "fma-flame-burst", name: "焰之鍊金術", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 15, burnAll: 5, text: "對所有敵人造成 15 傷害並施加 5 燃燒。氧氣線被點燃時，戰場會先亮成白色。", upgrade: { damageAll: 23, burnAll: 8 }, tags: ["鋼之鍊金術師", "火焰"], sourceId: "fullmetal-alchemist", sourceName: "鋼之鍊金術師" },
    { id: "fma-deconstruction-touch", name: "分解之掌", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 28, pierce: true, weakTarget: 5, text: "穿透護甲造成 28 傷害並使目標虛弱 5 點。破壞陣會跳過多餘步驟，直接拆到結構核心。", upgrade: { damage: 40, weakTarget: 8 }, tags: ["鋼之鍊金術師", "分解"], sourceId: "fullmetal-alchemist", sourceName: "鋼之鍊金術師" },
    { id: "fma-transmutation-wall", name: "鍊成防壁", category: "general", type: "guard", rarity: "uncommon", cost: 1, blockAll: 14, draw: 1, text: "全隊獲得 14 護甲，抽 1 張牌。等價交換先把碎石換成活下去的空間。", upgrade: { blockAll: 22, draw: 2 }, tags: ["鋼之鍊金術師", "防壁"], sourceId: "fullmetal-alchemist", sourceName: "鋼之鍊金術師" },
    { id: "fma-alkahestry-rebuild", name: "煉丹術重構", category: "general", type: "support", rarity: "rare", cost: 2, healAll: 8, reduceStress: 6, blockAll: 8, text: "全隊恢復 8 生命、壓力 -6，並獲得 8 護甲。龍脈循環把崩壞陣式重新接回身體。", upgrade: { healAll: 13, reduceStress: 10, blockAll: 12 }, tags: ["鋼之鍊金術師", "煉丹術"], sourceId: "fullmetal-alchemist", sourceName: "鋼之鍊金術師" },
    { id: "yuji-black-flash-core", name: "虎杖·黑閃核心", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 34, pierce: true, gainEnergy: 1, addStress: 3, text: "虎杖把咒力與拳頭壓進同一瞬間，穿透護甲造成 34 傷害，獲得 1 能量；全隊壓力 +3。", upgrade: { damage: 48, addStress: 1 }, tags: ["虎杖悠仁", "黑閃"] },
    { id: "megumi-chimera-shadow-garden", name: "伏黑·嵌合暗翳庭", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 18, draw: 2, weakAll: 5, blockAll: 8, text: "未完成領域吞下地面，對所有敵人造成 18 傷害並虛弱 5 點，抽 2 張牌，全隊獲得 8 護甲。", upgrade: { damageAll: 26, draw: 3, weakAll: 8 }, tags: ["伏黑惠", "領域展開"] },
    { id: "nobara-resonance-hairpin", name: "釘崎·共鳴簪", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, poisonTarget: 8, weakTarget: 5, draw: 1, text: "釘崎將咒釘打進媒介，造成 30 傷害，施加 8 中毒與 5 虛弱，抽 1 張牌。", upgrade: { damage: 42, poisonTarget: 12, weakTarget: 8 }, tags: ["釘崎野薔薇", "芻靈咒法"] },
    { id: "yuta-rika-copy", name: "乙骨·里香完全顯現", category: "signature", type: "support", rarity: "signature", cost: 3, damageAll: 24, healAll: 12, draw: 2, blockAll: 10, text: "里香完全顯現，對所有敵人造成 24 傷害，全隊恢復 12 生命、獲得 10 護甲，抽 2 張牌。", upgrade: { damageAll: 34, healAll: 18, blockAll: 15, draw: 3 }, tags: ["乙骨憂太", "里香"] },
    { id: "maki-playful-cloud", name: "真希·游雲破陣", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 38, pierce: true, blockAll: 8, text: "真希以純粹肉體揮下游雲，穿透護甲造成 38 傷害，全隊獲得 8 護甲。", upgrade: { damage: 54, blockAll: 12 }, tags: ["禪院真希", "咒具"] },
    { id: "toge-cursed-speech-crush", name: "狗卷·咒言崩碎", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 16, stunTarget: 1, weakAll: 6, addStress: 3, text: "狗卷以咒言壓碎敵意，對所有敵人造成 16 傷害並虛弱 6 點，封鎖目標下一次行動；全隊壓力 +3。", upgrade: { damageAll: 24, weakAll: 9, addStress: 1 }, tags: ["狗卷棘", "咒言"] },
    { id: "panda-gorilla-mode", name: "熊貓·猩猩核心", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 15, blockAll: 24, text: "熊貓切換猩猩核心，對所有敵人造成 15 傷害，全隊獲得 24 護甲。", upgrade: { damageAll: 22, blockAll: 34 }, tags: ["熊貓", "咒骸"] },
    { id: "nanami-ratio-overtime", name: "七海·十劃加班", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 48, executeBelow: 0.4, executeDamage: 24, blockAll: 6, text: "七海進入加班時間，造成 48 傷害；目標生命低於 40% 時追加 24 穿甲傷害，全隊獲得 6 護甲。", upgrade: { damage: 66, executeDamage: 36, blockAll: 10 }, tags: ["七海建人", "十劃咒法"] },
    { id: "aoi-todo-boogie-woogie", name: "東堂·不義遊戲", category: "signature", type: "tactic", rarity: "signature", cost: 1, damage: 16, draw: 3, gainEnergy: 1, weakTarget: 4, text: "拍手換位打亂敵我距離，造成 16 傷害，使目標虛弱 4 點，抽 3 張牌並獲得 1 能量。", upgrade: { damage: 24, weakTarget: 7 }, tags: ["東堂葵", "不義遊戲"] },
    { id: "choso-piercing-blood", name: "脹相·穿血", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 36, pierce: true, poisonTarget: 7, text: "高速壓縮血線貫穿目標，穿透護甲造成 36 傷害並施加 7 中毒。", upgrade: { damage: 50, poisonTarget: 11 }, tags: ["脹相", "赤血操術"] },
    { id: "hakari-jackpot-domain", name: "秤·坐殺博徒大獎", category: "signature", type: "support", rarity: "signature", cost: 2, healAll: 16, blockAll: 16, gainEnergy: 2, addStress: 6, exhaust: true, text: "領域抽中大獎，全隊恢復 16 生命、獲得 16 護甲與 2 能量；全隊壓力 +6，耗盡。", upgrade: { healAll: 24, blockAll: 24, addStress: 3 }, tags: ["秤金次", "領域展開"] },
    { id: "higuruma-deadly-sentencing", name: "日車·誅伏賜死", category: "signature", type: "tactic", rarity: "signature", cost: 2, damage: 22, stunTarget: 1, weakAll: 8, draw: 2, text: "審判領域宣讀罪狀，造成 22 傷害，封鎖目標下一次行動，使所有敵人虛弱 8 點，抽 2 張牌。", upgrade: { damage: 32, weakAll: 12, draw: 3 }, tags: ["日車寬見", "領域展開"] },
    { id: "satoru-gojo-limitless-void", name: "五條悟·無量空處", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 60, pierce: true, stunTarget: 1, weakAll: 12, draw: 3, gainEnergy: 1, text: "五條展開無量空處，穿透護甲對所有敵人造成 60 傷害，使所有敵人虛弱 12 點，封鎖目標下一次行動，抽 3 張牌並獲得 1 能量。", upgrade: { damageAll: 82, weakAll: 16, draw: 4 }, tags: ["五條悟", "無下限", "領域展開"] },
    { id: "curse-panic", name: "恐慌殘響", category: "curse", type: "curse", rarity: "curse", cost: 99, unplayable: true, onDrawStress: 5, text: "抽到時全隊壓力 +5；無法打出。", tags: ["詛咒"] },
    { id: "curse-drain", name: "生命流失", category: "curse", type: "curse", rarity: "curse", cost: 99, unplayable: true, onDrawDamage: 2, text: "抽到時全隊失去 2 生命；無法打出。", tags: ["詛咒"] }
  ];

  const equipment = [
    { id: "infinite-desert-eagle", name: "無限子彈沙漠之鷹", rarity: "uncommon", effect: "attackBonus", amount: 2, upgradedAmount: 4, weaponClass: "firearm", text: "持有者存活時，所有攻擊牌傷害 +2。" },
    { id: "gauss-pistol", name: "高斯手槍", rarity: "rare", effect: "firstAttackBonus", amount: 7, upgradedAmount: 11, weaponClass: "firearm", text: "每回合第一張攻擊牌額外造成 7 點傷害。" },
    { id: "na-ring", name: "納戒", rarity: "rare", effect: "openingDraw", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外抽 1 張牌。" },
    { id: "jade-amulet", name: "防護玉佩", rarity: "rare", effect: "turnBlock", amount: 3, upgradedAmount: 5, text: "回合開始時全隊獲得 3 護甲。" },
    { id: "book-of-the-dead", name: "亡靈聖經", rarity: "legendary", effect: "turnStressRelief", amount: 2, upgradedAmount: 4, text: "回合開始時全隊壓力 -2。" },
    { id: "incendiary-magazine", name: "煉金燃燒彈匣", rarity: "rare", effect: "firstAttackBurn", amount: 4, upgradedAmount: 7, weaponClass: "firearm", text: "每回合第一張攻擊牌使命中的敵人燃燒 4 點。" },
    { id: "medical-nanites", name: "醫療奈米機群", rarity: "rare", effect: "turnHealLowest", amount: 3, upgradedAmount: 5, text: "回合開始時治療生命比例最低的隊員 3 點。" },
    { id: "phase-cloak", name: "相位隱匿斗篷", rarity: "legendary", effect: "openingEvade", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合，全隊獲得 1 次閃避。" },
    { id: "armor-piercing-core", name: "高密度破甲核心", rarity: "legendary", effect: "firstAttackPierce", amount: 3, upgradedAmount: 6, weaponClass: "firearm", text: "每回合第一張攻擊牌穿透護甲，並額外造成 3 點傷害。" },
    { id: "tactical-battery", name: "戰術能量電池", rarity: "rare", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外獲得 1 點能量。" },
    { id: "avalon-sheath", name: "阿瓦隆劍鞘", rarity: "legendary", effect: "turnStressRelief", amount: 3, upgradedAmount: 5, text: "回合開始時全隊壓力 -3。", sourceId: "anime-artifacts", sourceName: "動漫神器" },
    { id: "ea-sword-rupture", name: "乖離劍 Ea", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。", sourceId: "anime-artifacts", sourceName: "動漫神器" },
    { id: "gates-of-babylon-key", name: "王之財寶鑰匙", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。", sourceId: "anime-artifacts", sourceName: "動漫神器" },
    { id: "zangetsu-blade", name: "斬月", rarity: "rare", effect: "firstAttackBonus", amount: 10, upgradedAmount: 15, text: "每回合第一張攻擊牌額外造成 10 點傷害。", sourceId: "anime-artifacts", sourceName: "動漫神器" },
    { id: "enma-blade", name: "閻魔", rarity: "rare", effect: "firstAttackPierce", amount: 5, upgradedAmount: 8, text: "每回合第一張攻擊牌穿透護甲，並額外造成 5 點傷害。", sourceId: "anime-artifacts", sourceName: "動漫神器" },
    { id: "odm-gear", name: "立體機動裝置", rarity: "rare", effect: "openingEvade", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合，全隊獲得 1 次閃避。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "thunder-spear-pack", name: "雷槍套組", rarity: "legendary", effect: "firstAttackPierce", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌穿透護甲，並額外造成 8 點傷害。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "survey-blades", name: "調查兵團替換刀刃", rarity: "rare", effect: "firstAttackBonus", amount: 10, upgradedAmount: 15, text: "每回合第一張攻擊牌額外造成 10 點傷害。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "mikasa-red-scarf", name: "米卡莎的紅圍巾", rarity: "legendary", effect: "turnStressRelief", amount: 4, upgradedAmount: 6, text: "回合開始時全隊壓力 -4。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "armin-seashell", name: "阿爾敏的貝殼", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "tanjiro-nichirin-blade", name: "炭治郎的日輪刀", rarity: "rare", effect: "firstAttackBurn", amount: 5, upgradedAmount: 8, text: "每回合第一張攻擊牌使目標燃燒 5 點。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "water-hashira-nichirin", name: "水柱日輪刀", rarity: "legendary", effect: "firstAttackPierce", amount: 6, upgradedAmount: 10, text: "每回合第一張攻擊牌穿透護甲，並額外造成 6 點傷害。", sourceId: "final-battle-weapons", sourceName: "原作決戰武器" },
    { id: "pan-gu-axe", name: "盤古斧", rarity: "legendary", effect: "attackBonus", amount: 6, upgradedAmount: 9, text: "持有者存活時，所有攻擊牌傷害 +6。", sourceId: "novel-artifacts", sourceName: "小說神器" },
    { id: "xuan-yuan-sword", name: "軒轅劍", rarity: "legendary", effect: "firstAttackBonus", amount: 12, upgradedAmount: 18, text: "每回合第一張攻擊牌額外造成 12 點傷害。", sourceId: "novel-artifacts", sourceName: "小說神器" },
    { id: "donghuang-bell", name: "東皇鐘", rarity: "legendary", effect: "turnBlock", amount: 7, upgradedAmount: 10, text: "回合開始時全隊獲得 7 護甲。", sourceId: "novel-artifacts", sourceName: "小說神器" },
    { id: "haotian-tower", name: "昊天塔", rarity: "legendary", effect: "openingEnergy", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外獲得 2 點能量。", sourceId: "novel-artifacts", sourceName: "小說神器" },
    { id: "zhuxian-sword", name: "誅仙劍", rarity: "legendary", effect: "firstAttackPierce", amount: 7, upgradedAmount: 11, text: "每回合第一張攻擊牌穿透護甲，並額外造成 7 點傷害。", sourceId: "novel-artifacts", sourceName: "小說神器" },
    { id: "heaven-sword", name: "倚天劍", rarity: "rare", effect: "firstAttackPierce", amount: 4, upgradedAmount: 7, text: "每回合第一張攻擊牌穿透護甲，並額外造成 4 點傷害。", sourceId: "wuxia-artifacts", sourceName: "武俠神兵" },
    { id: "dragon-saber", name: "屠龍刀", rarity: "rare", effect: "firstAttackBonus", amount: 9, upgradedAmount: 14, text: "每回合第一張攻擊牌額外造成 9 點傷害。", sourceId: "wuxia-artifacts", sourceName: "武俠神兵" },
    { id: "soft-hedgehog-armor", name: "軟蝟甲", rarity: "rare", effect: "turnBlock", amount: 5, upgradedAmount: 8, text: "回合開始時全隊獲得 5 護甲。", sourceId: "wuxia-artifacts", sourceName: "武俠神兵" },
    { id: "black-iron-heavy-sword", name: "玄鐵重劍", rarity: "legendary", effect: "attackBonus", amount: 4, upgradedAmount: 7, text: "持有者存活時，所有攻擊牌傷害 +4。", sourceId: "wuxia-artifacts", sourceName: "武俠神兵" },
    { id: "red-queen-blue-rose", name: "Red Queen與Blue Rose", rarity: "legendary", effect: "firstAttackBonus", amount: 12, upgradedAmount: 18, text: "每回合第一張攻擊牌額外造成 12 點傷害。尼祿的劍槍連段適合搶開局。", sourceId: "dmc5-equipment", sourceName: "Devil May Cry 5" },
    { id: "v-cane-book", name: "V的手杖與詩集", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。魔獸會在詩句落下前找到破綻。", sourceId: "dmc5-equipment", sourceName: "Devil May Cry 5" },
    { id: "devil-sword-dante", name: "Devil Sword Dante", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。真魔人之力會把普通斬擊推成處刑。", sourceId: "dmc5-equipment", sourceName: "Devil May Cry 5" },
    { id: "toya-lake-bokuto", name: "洞爺湖木刀", rarity: "legendary", effect: "firstAttackBonus", amount: 11, upgradedAmount: 17, text: "每回合第一張攻擊牌額外造成 11 點傷害。看似木刀，砍下去比真刀還不講理。", sourceId: "gintama-equipment", sourceName: "銀魂道具" },
    { id: "yato-umbrella", name: "夜兔戰傘", rarity: "legendary", effect: "firstAttackPierce", amount: 7, upgradedAmount: 11, text: "每回合第一張攻擊牌穿透護甲，並額外造成 7 點傷害。傘面能擋雨，傘尖能開戰。", sourceId: "gintama-equipment", sourceName: "銀魂道具" },
    { id: "hyakka-kunai-belt", name: "百華苦無帶", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。袖口與腰封裡都藏著下一輪苦無。", sourceId: "gintama-equipment", sourceName: "銀魂道具" },
    { id: "shinsengumi-uniform", name: "真選組隊服", rarity: "rare", effect: "turnBlock", amount: 5, upgradedAmount: 8, text: "回合開始時全隊獲得 5 護甲。紀律不一定存在，但防線會被硬撐起來。", sourceId: "gintama-equipment", sourceName: "銀魂道具" },
    { id: "shoyo-wooden-tag", name: "松陽的木牌", rarity: "legendary", effect: "turnStressRelief", amount: 4, upgradedAmount: 6, text: "回合開始時全隊壓力 -4。舊時代的名字讓最後一戰仍然有人記得回家的路。", sourceId: "gintama-equipment", sourceName: "銀魂道具" },
    { id: "arc-reactor-core", name: "方舟反應爐核心", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外獲得 1 點能量。掌心炮與戰術牌都需要穩定供能。", sourceId: "avengers-equipment", sourceName: "復仇者裝備" },
    { id: "vibranium-shield", name: "汎合金星盾", rarity: "legendary", effect: "turnBlock", amount: 5, upgradedAmount: 8, text: "回合開始時全隊獲得 5 護甲。盾牌回到手上前，防線也會跟著回來。", sourceId: "avengers-equipment", sourceName: "復仇者裝備" },
    { id: "mjolnir-fragment", name: "妙爾尼爾雷霆碎片", rarity: "legendary", effect: "firstAttackBonus", amount: 12, upgradedAmount: 18, text: "每回合第一張攻擊牌額外造成 12 點傷害。雷霆會替第一擊標記落點。", sourceId: "avengers-equipment", sourceName: "復仇者裝備" },
    { id: "hawkeye-quiver", name: "鷹眼機關箭袋", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。每支箭都對應一種場面失控方式。", sourceId: "avengers-equipment", sourceName: "復仇者裝備" },
    { id: "widow-bite-gauntlets", name: "黑寡婦電擊護腕", rarity: "rare", effect: "firstAttackPierce", amount: 5, upgradedAmount: 8, text: "每回合第一張攻擊牌穿透護甲，並額外造成 5 點傷害。特工裝備專打防禦空檔。", sourceId: "avengers-equipment", sourceName: "復仇者裝備" },
    { id: "kryptonite-spear", name: "氪石長矛", rarity: "legendary", effect: "firstAttackPierce", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌穿透護甲，並額外造成 8 點傷害。只在最壞結局前才會被拿起。", sourceId: "dc-equipment", sourceName: "正義黎明裝備" },
    { id: "armored-batsuit", name: "重裝蝙蝠戰甲", rarity: "legendary", effect: "turnBlock", amount: 6, upgradedAmount: 9, text: "回合開始時全隊獲得 6 護甲。裝甲不讓人變強，只讓人多撐幾秒。", sourceId: "dc-equipment", sourceName: "正義黎明裝備" },
    { id: "amazonian-shield", name: "亞馬遜神盾", rarity: "legendary", effect: "openingEvade", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合，全隊獲得 1 次閃避。盾面能把末日衝擊偏轉成反擊窗口。", sourceId: "dc-equipment", sourceName: "正義黎明裝備" },
    { id: "batwing-remote", name: "蝙蝠翼遠端火控", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。空中火控會先標出不能失手的目標。", sourceId: "dc-equipment", sourceName: "正義黎明裝備" },
    { id: "neural-drift-rig", name: "神經共感駕駛艙", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。兩個意識同步時，戰場會先慢半拍。", sourceId: "pacific-rim-equipment", sourceName: "環太平洋武裝" },
    { id: "jaeger-plasma-cannon", name: "獵人機甲電漿炮", rarity: "legendary", effect: "firstAttackBurn", amount: 7, upgradedAmount: 11, weaponClass: "firearm", text: "每回合第一張攻擊牌使命中的敵人燃燒 7 點。電漿會把怪獸甲殼燒出登陸缺口。", sourceId: "pacific-rim-equipment", sourceName: "環太平洋武裝" },
    { id: "jaeger-chain-sword", name: "機甲鏈劍", rarity: "legendary", effect: "firstAttackPierce", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌穿透護甲，並額外造成 8 點傷害。鏈鋸刃專為切開巨獸甲殼準備。", sourceId: "pacific-rim-equipment", sourceName: "環太平洋武裝" },
    { id: "striker-reactor-core", name: "尤里卡反應爐核心", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外獲得 1 點能量。反應爐會把開場推成全火力突入。", sourceId: "pacific-rim-equipment", sourceName: "環太平洋武裝" },
    { id: "max-double-barrel", name: "麥斯的雙管霰彈槍", rarity: "rare", effect: "firstAttackBonus", amount: 11, upgradedAmount: 17, weaponClass: "firearm", text: "每回合第一張攻擊牌額外造成 11 點傷害。荒原上的第一槍通常就是談判。", sourceId: "fury-road-equipment", sourceName: "狂怒公路武裝" },
    { id: "war-rig-armored-cab", name: "戰爭車裝甲駕駛艙", rarity: "legendary", effect: "turnBlock", amount: 6, upgradedAmount: 9, text: "回合開始時全隊獲得 6 護甲。車頭不只是載具，是會移動的防線。", sourceId: "fury-road-equipment", sourceName: "狂怒公路武裝" },
    { id: "thunderpoon-rack", name: "雷矛發射架", rarity: "rare", effect: "firstAttackBurn", amount: 6, upgradedAmount: 10, weaponClass: "firearm", text: "每回合第一張攻擊牌使命中的敵人燃燒 6 點。刺進車身後才是真正的爆炸。", sourceId: "fury-road-equipment", sourceName: "狂怒公路武裝" },
    { id: "green-place-seed-bag", name: "綠洲種子袋", rarity: "legendary", effect: "turnStressRelief", amount: 4, upgradedAmount: 6, text: "回合開始時全隊壓力 -4。哪怕只剩一把種子，也足夠提醒隊伍還有去處。", sourceId: "fury-road-equipment", sourceName: "狂怒公路武裝" },
    { id: "wing-shooter-pistols", name: "Wing Shooter雙槍", rarity: "rare", effect: "firstAttackBonus", amount: 10, upgradedAmount: 16, weaponClass: "firearm", text: "每回合第一張攻擊牌額外造成 10 點傷害。雙槍快射能在感染體撲上來前打出空隙。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "hydra-shotgun", name: "Hydra三管霰彈槍", rarity: "legendary", effect: "firstAttackBurn", amount: 6, upgradedAmount: 10, weaponClass: "firearm", text: "每回合第一張攻擊牌使命中的敵人燃燒 6 點。三管火舌會把屍潮推回門外。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "bsaa-assault-kit", name: "BSAA突擊套件", rarity: "rare", effect: "attackBonus", amount: 3, upgradedAmount: 5, weaponClass: "firearm", text: "持有者存活時，所有攻擊牌傷害 +3。彈匣、護具與通訊模組讓火線更穩。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "anti-materiel-rifle", name: "反器材狙擊步槍", rarity: "legendary", effect: "firstAttackPierce", amount: 10, upgradedAmount: 15, weaponClass: "firearm", text: "每回合第一張攻擊牌穿透護甲，並額外造成 10 點傷害。專門瞄準變異核心與厚甲外殼。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "elephant-killer-magnum", name: "Elephant Killer麥格農", rarity: "legendary", effect: "firstAttackBonus", amount: 14, upgradedAmount: 21, weaponClass: "firearm", text: "每回合第一張攻擊牌額外造成 14 點傷害。巨大後座力換來的是能讓怪物停步的一槍。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "ada-tactical-crossbow", name: "艾達戰術弩", rarity: "rare", effect: "firstAttackPierce", amount: 7, upgradedAmount: 11, text: "每回合第一張攻擊牌穿透護甲，並額外造成 7 點傷害。無聲弩箭適合在混亂裡切斷指揮者。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "c-virus-antibody-serum", name: "C病毒抗體血清", rarity: "legendary", effect: "turnHealLowest", amount: 5, upgradedAmount: 8, text: "回合開始時治療生命比例最低的隊員 5 點。雪莉與傑克的抗體樣本把戰線從崩潰邊緣拉回來。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "quad-tower-command-key", name: "四塔指揮密鑰", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。蘭祥四塔的控制權能先暴露戰場的真正路線。", sourceId: "re6-equipment", sourceName: "C病毒武裝" },
    { id: "rivers-of-blood-katana", name: "屍山血海", rarity: "legendary", effect: "firstAttackBurn", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌使命中的敵人燃燒 8 點。血焰沿著刀口蔓延，逼頭目提早露出硬直。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "moonveil-katana", name: "名刀月隱", rarity: "legendary", effect: "firstAttackPierce", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌穿透護甲，並額外造成 8 點傷害。居合光波專切盔甲縫隙。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "blasphemous-blade", name: "褻瀆聖劍", rarity: "legendary", effect: "turnHealLowest", amount: 5, upgradedAmount: 8, text: "回合開始時治療生命比例最低的隊員 5 點。掠奪火會把死亡邊緣換成下一次揮劍。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "dark-moon-greatsword", name: "暗月大劍", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。暗月光刃會把普通攻擊推成儀式斬。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "maliketh-black-blade", name: "瑪利喀斯黑劍", rarity: "legendary", effect: "firstAttackPierce", amount: 12, upgradedAmount: 18, text: "每回合第一張攻擊牌穿透護甲，並額外造成 12 點傷害。命定之死只需要第一刀命中。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "hand-of-malenia", name: "瑪蓮妮亞義手刀", rarity: "legendary", effect: "openingEvade", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合，全隊獲得 1 次閃避。水鳥亂舞前，身形會先消失在刀光裡。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "starscourge-greatbow", name: "碎星大弓", rarity: "rare", effect: "firstAttackBonus", amount: 13, upgradedAmount: 20, text: "每回合第一張攻擊牌額外造成 13 點傷害。重力箭雨會先壓碎最外層防線。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "grafted-blade-greatsword", name: "劍骸大劍", rarity: "legendary", effect: "turnBlock", amount: 7, upgradedAmount: 10, text: "回合開始時全隊獲得 7 護甲。無數誓約壓在劍脊上，也壓住戰線。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "azur-glintstone-staff", name: "亞茲勒輝石杖", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外獲得 1 點能量。魔力洪流會把開場變成彗星窗口。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "dragon-communion-seal", name: "龍饗印記", rarity: "rare", effect: "firstAttackBurn", amount: 7, upgradedAmount: 11, text: "每回合第一張攻擊牌使命中的敵人燃燒 7 點。龍焰會替第一擊補上古龍怒火。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "mimic-tear-ashes", name: "仿身淚滴骨灰", rarity: "legendary", effect: "openingDraw", amount: 3, upgradedAmount: 4, text: "每場戰鬥第一回合額外抽 3 張牌。另一個自己會把手牌路線提前展開。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "flask-wondrous-physick", name: "靈藥聖杯瓶", rarity: "rare", effect: "turnStressRelief", amount: 4, upgradedAmount: 6, text: "回合開始時全隊壓力 -4。調配後的靈藥能把一次失誤從腦中洗掉。", sourceId: "elden-ring-equipment", sourceName: "交界地神兵" },
    { id: "slaughter-demon-dagger", name: "屠坐魔", rarity: "rare", effect: "firstAttackBonus", amount: 10, upgradedAmount: 16, text: "每回合第一張攻擊牌額外造成 10 點傷害。新手咒具也能在咒胎裂口裡切出第一條生路。", sourceId: "jujutsu-tools", sourceName: "咒術咒具" },
    { id: "playful-cloud-staff", name: "特級咒具·游雲", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。游雲不講術式，只把身體能力放大到能砸碎結界。", sourceId: "jujutsu-tools", sourceName: "咒術咒具" },
    { id: "inverted-spear-fragment", name: "天逆鉾碎片", rarity: "legendary", effect: "firstAttackPierce", amount: 9, upgradedAmount: 14, text: "每回合第一張攻擊牌穿透護甲，並額外造成 9 點傷害。殘片仍能短暫切斷術式防線。", sourceId: "jujutsu-tools", sourceName: "咒術咒具" },
    { id: "prison-realm-shard", name: "獄門疆殘片", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。封印碎片會把不存在的縫隙提前暴露給隊伍。", sourceId: "jujutsu-tools", sourceName: "咒術咒具" },
    { id: "automail-right-arm", name: "愛德華的機械鎧右臂", rarity: "legendary", effect: "firstAttackPierce", amount: 7, upgradedAmount: 11, text: "每回合第一張攻擊牌穿透護甲，並額外造成 7 點傷害。機械鎧會把突入角度固定到最硬的位置。", sourceId: "fma-equipment", sourceName: "鍊金術裝備" },
    { id: "flame-alchemy-gloves", name: "火布手套", rarity: "legendary", effect: "firstAttackBurn", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌使命中的敵人燃燒 8 點。手套的火星會把第一個窗口燒成整條火線。", sourceId: "fma-equipment", sourceName: "鍊金術裝備" },
    { id: "philosopher-stone-shard", name: "賢者之石碎片", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "每場戰鬥第一回合額外獲得 1 點能量。碎片能換來起手優勢，但代價仍會被主神記錄。", sourceId: "fma-equipment", sourceName: "鍊金術裝備" },
    { id: "scar-brother-notes", name: "斯卡兄長研究筆記", rarity: "rare", effect: "turnBlock", amount: 5, upgradedAmount: 8, text: "回合開始時全隊獲得 5 護甲。破壞與重構的筆記能把崩壞路線重新接成防線。", sourceId: "fma-equipment", sourceName: "鍊金術裝備" }
  ];

  const bloodlines = [
    { characterId: "player-avatar", name: "未定義心靈之光", text: "自創主角的性格專屬牌額外抽 1 張牌，並為全隊提供 4 護甲。", sideStoryCost: 2, effect: { draw: 1, blockAll: 4 } },
    { characterId: "zheng-zha", name: "高級吸血鬼血統", text: "血統覺醒造成 2 倍暴擊傷害，鄭吒恢復 6 生命。", sideStoryCost: 2, effect: { criticalMultiplier: 2, healOwner: 6 } },
    { characterId: "zhang-jie", name: "引導者權限", text: "引導者示範使所有敵人下一次行動失效。", tutorialOnly: true, effect: { stunAll: 1 } },
    { characterId: "zhan-lan", name: "精神力控制者", text: "精神鏈接使所有隊員獲得 1 次閃避。", sideStoryCost: 2, effect: { evadeAll: 1 } },
    { characterId: "zero", name: "鷹眼強化", text: "零點狙擊穿透護甲並追加 8 點傷害。", sideStoryCost: 2, effect: { pierce: true, extraDamageTarget: 8 } },
    { characterId: "li-xiaoyi", name: "疾風血統", text: "冒險突進後獲得 1 次閃避與 1 點能量。", sideStoryCost: 2, effect: { evadeOwner: 1, gainEnergy: 1 } },
    { characterId: "mou-gang", name: "巨人血統", text: "鐵壁守護額外提供全隊 8 護甲，並使所有敵人虛弱 4 點。", sideStoryCost: 2, effect: { blockAll: 8, weakAll: 4 } },
    { characterId: "li-shuaixi", name: "命運偏轉", text: "求生本能使李帥西獲得 2 次閃避並抽 1 張牌。", sideStoryCost: 2, effect: { evadeOwner: 2, draw: 1 } },
    { characterId: "chu-xuan", name: "三眼族推演", text: "楚軒推演使所有敵人虛弱 10 點，並額外抽 1 張牌。", sideStoryCost: 2, effect: { weakAll: 10, draw: 1 } },
    { characterId: "zhao-yingkong", name: "閃靈血統", text: "影步刺殺造成 2 倍暴擊傷害，趙櫻空獲得 1 次閃避。", sideStoryCost: 2, effect: { criticalMultiplier: 2, evadeOwner: 1 } },
    { characterId: "ba-wang", name: "狂戰士血統", text: "重火力壓制對所有敵人追加 6 點傷害。", sideStoryCost: 2, effect: { extraDamageAll: 6 } },
    { characterId: "xiao-honglu", name: "先知之眼", text: "危機預演封鎖一名敵人的下一次行動，並額外抽 1 張牌。", sideStoryCost: 2, effect: { stunTarget: 1, draw: 1 } },
    { characterId: "qi-tengyi", name: "修真納氣", text: "古物解讀額外獲得 2 點能量與全隊 4 護甲。", sideStoryCost: 2, effect: { gainEnergy: 2, blockAll: 4 } },
    { characterId: "zhang-heng", name: "精靈風行者", text: "風之矢穿透護甲並造成 1.5 倍暴擊傷害。", sideStoryCost: 2, effect: { pierce: true, criticalMultiplier: 1.5 } },
    { characterId: "ming-yanwei", name: "女妖靈魂弓", text: "靈魂齊射使所有敵人中毒 5 點。", sideStoryCost: 2, effect: { poisonAll: 5 } },
    { characterId: "cheng-xiao", name: "南斗醫脈", text: "飛針渡厄治療全隊 7 生命並降低 3 壓力。", sideStoryCost: 2, effect: { healAll: 7, reduceStress: 3 } },
    { characterId: "wang-xia", name: "爆炎血統", text: "定向爆破使所有敵人燃燒 7 點。", sideStoryCost: 2, effect: { burnAll: 7 } },
    { characterId: "luo-gandao", name: "龍晶機甲同步", text: "機甲展開額外提供全隊 10 護甲，羅甘道獲得 1 次閃避。", sideStoryCost: 2, effect: { blockAll: 10, evadeOwner: 1 } },
    { characterId: "liu-yu", name: "心靈干涉", text: "澄明心境封鎖一名敵人的下一次行動，並額外降低全隊 4 壓力。", sideStoryCost: 2, effect: { stunTarget: 1, reduceStress: 4 } },
    { characterId: "lin-juntian", name: "模擬適應", text: "高速適應額外抽 2 張牌並獲得 2 點能量。", sideStoryCost: 2, effect: { draw: 2, gainEnergy: 2 } },
    { characterId: "imhotep", name: "不死祭司血統", text: "黃沙埋葬使所有敵人中毒 4 點，伊莫頓恢復 10 生命。", sideStoryCost: 2, effect: { poisonAll: 4, healOwner: 10 } },
    { characterId: "clone-zheng-zha", name: "毀滅心靈之光", text: "原暗·黑炎寂滅造成 1.5 倍傷害，追加 4 燃燒並恢復自身 8 生命。", sideStoryCost: 3, effect: { criticalMultiplier: 1.5, burnTarget: 4, healOwner: 8 } },
    { characterId: "clone-chu-xuan", name: "信念之力", text: "因果率彈道封鎖所有敵人下一次行動，並額外抽 1 張牌。", sideStoryCost: 3, effect: { stunAll: 1, draw: 1 } },
    { characterId: "zhao-zhuikong", name: "空間心靈之光", text: "心靈之光·空裂造成 2 倍暴擊傷害，趙綴空獲得 2 次閃避。", sideStoryCost: 3, effect: { criticalMultiplier: 2, evadeOwner: 2 } },
    { characterId: "clone-luo-gandao", name: "EVA 無限同步", text: "初號機暴走額外提供全隊 12 護甲與 1 能量。", sideStoryCost: 3, effect: { blockAll: 12, gainEnergy: 1 } },
    { characterId: "tom", name: "念動力奇點", text: "念動力壓殺使所有敵人虛弱 8 點，並再次封鎖目標。", sideStoryCost: 2, effect: { weakAll: 8, stunTarget: 1 } },
    { characterId: "adam", name: "人類意識集合體", text: "人類補全陣式額外治療全隊 10 生命並降低 8 壓力。", sideStoryCost: 3, effect: { healAll: 10, reduceStress: 8 } },
    { characterId: "luo-yinglong", name: "元嬰劍意", text: "誅仙劍陣穿透護甲，並使所有敵人額外燃燒 8 點。", sideStoryCost: 3, effect: { pierce: true, burnAll: 8 } },
    { characterId: "song-tian", name: "極意斬道", text: "斬天拔刀式穿透護甲並追加 12 點傷害。", sideStoryCost: 2, effect: { pierce: true, extraDamageTarget: 12 } },
    { characterId: "nios", name: "計算領域", text: "概率欺詐額外抽 3 張牌並獲得 2 能量。", sideStoryCost: 2, effect: { draw: 3, gainEnergy: 2 } },
    { characterId: "gangnir", name: "冰霜巨人血統", text: "絕對零度領域額外使所有敵人虛弱 8 點，全隊獲得 10 護甲。", sideStoryCost: 2, effect: { weakAll: 8, blockAll: 10 } },
    { characterId: "shiva-gangtian", name: "濕婆業火血統", text: "梵天業火輪穿透護甲，並使所有敵人額外燃燒 6 點。", sideStoryCost: 3, effect: { pierce: true, burnAll: 6 } },
    { characterId: "lamia", name: "娜迦蛇瞳", text: "蛇瞳咒殺擴散蛇毒，使所有敵人中毒 5 點並虛弱 4 點。", sideStoryCost: 2, effect: { poisonAll: 5, weakAll: 4 } },
    { characterId: "arot", name: "亡靈祭司契約", text: "怨靈群召在隊伍周圍築起骨牆，全隊獲得 6 護甲並使敵人中毒 4 點。", sideStoryCost: 2, effect: { poisonAll: 4, blockAll: 6 } },
    { characterId: "richard", name: "聖盾騎士血統", text: "聖壁堡壘強化全隊防線，全隊額外獲得 12 護甲並恢復 4 生命。", sideStoryCost: 2, effect: { blockAll: 12, healAll: 4 } },
    { characterId: "elena", name: "熾天使祝禱", text: "聖域禱言變成大範圍治癒，全隊恢復 10 生命並降低 8 壓力。", sideStoryCost: 2, effect: { healAll: 10, reduceStress: 8 } },
    { characterId: "kevin", name: "槍神反射神經", text: "雙槍處刑穿透護甲並額外造成 10 點單體傷害。", sideStoryCost: 2, effect: { pierce: true, extraDamageTarget: 10 } },
    { characterId: "amon", name: "冥府骨王血統", text: "白骨牢城阻斷目標下一次行動，並使所有敵人中毒 4 點。", sideStoryCost: 3, effect: { stunTarget: 1, poisonAll: 4 } },
    { characterId: "naya", name: "萬蠱母巢", text: "萬蠱毒巢額外使所有敵人中毒 7 點並虛弱 3 點。", sideStoryCost: 2, effect: { poisonAll: 7, weakAll: 3 } },
    { characterId: "victor", name: "磁暴義體核心", text: "磁軌雷暴完全穿甲，並對所有敵人額外造成 8 傷害。", sideStoryCost: 2, effect: { pierce: true, extraDamageAll: 8 } },
    { characterId: "sarah", name: "折躍心靈之光", text: "相位塌縮讓全隊獲得 1 次閃避，並阻斷目標下一次行動。", sideStoryCost: 3, effect: { evadeAll: 1, stunTarget: 1 } },
    { characterId: "tanjiro-kamado", name: "斑紋赫刀覺醒", text: "火之神神樂·水龍轉生穿透護甲，額外對所有敵人造成 6 傷害並燃燒 10 點。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 6, burnAll: 10 } },
    { characterId: "giyu-tomioka", name: "水柱斑紋與赫刀", text: "水之呼吸·拾壹之型 凪額外提供全隊 12 護甲與 1 次閃避，並阻斷目標下一次行動。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { blockAll: 12, evadeAll: 1, stunTarget: 1 } },
    { characterId: "naruto-uzumaki", name: "六道仙人模式", text: "九喇嘛·螺旋手裏劍額外對所有敵人造成 10 傷害，抽 2 張牌並獲得 1 能量。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { extraDamageAll: 10, draw: 2, gainEnergy: 1 } },
    { characterId: "luffy-nika", name: "太陽神尼卡解放", text: "五檔·黎明巨拳造成 1.5 倍暴擊，路飛獲得 2 次閃避，所有敵人再被阻斷一次行動。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.5, evadeOwner: 2, stunAll: 1 } },
    { characterId: "son-goku", name: "超級賽亞人界限突破", text: "界王拳·龜派氣功造成 2 倍暴擊、穿透護甲，並額外造成 18 點單體傷害。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { criticalMultiplier: 2, pierce: true, extraDamageTarget: 18 } },
    { characterId: "xiao-yan", name: "帝炎本源", text: "佛怒火蓮穿透護甲，額外對所有敵人造成 8 傷害並燃燒 12 點。", sideStoryCost: { rewardPointCost: 9500, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 8, burnAll: 12 } },
    { characterId: "ichigo-kurosaki", name: "無月·斬魄合一", text: "最後的月牙天衝造成 1.8 倍暴擊、穿透護甲，並使所有敵人額外虛弱 6 點。", sideStoryCost: { rewardPointCost: 10500, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.8, pierce: true, weakAll: 6 } },
    { characterId: "edward-elric", name: "賢者之石鍊成陣", text: "真理之門鍊成額外抽 2 張牌，全隊獲得 10 護甲並恢復 6 生命。", sideStoryCost: { rewardPointCost: 8500, sideStoryCost: 4 }, effect: { draw: 2, blockAll: 10, healAll: 6 } },
    { characterId: "alphonse-elric", name: "血印靈魂定著", text: "靈魂鎧甲額外提供全隊 14 護甲，並讓阿爾馮斯獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 4 }, effect: { blockAll: 14, evadeOwner: 1 } },
    { characterId: "roy-mustang", name: "焰之鍊成精密控制", text: "焰之鍊成額外燃燒所有敵人 8 點，並使所有敵人虛弱 4 點。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { burnAll: 8, weakAll: 4 } },
    { characterId: "riza-hawkeye", name: "鷹眼火線校準", text: "鷹眼掩護穿透護甲，額外抽 1 張牌並讓全隊獲得 8 護甲。", sideStoryCost: { rewardPointCost: 8200, sideStoryCost: 3 }, effect: { pierce: true, draw: 1, blockAll: 8 } },
    { characterId: "scar-ishvalan", name: "破壞與重構臂陣", text: "破壞陣造成 1.6 倍暴擊傷害，並使目標額外虛弱 8 點。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, weakTarget: 8 } },
    { characterId: "izumi-curtis", name: "真理門後的師傅", text: "主婦反擊額外封鎖所有敵人下一次行動，並為全隊恢復 6 生命。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { stunAll: 1, healAll: 6 } },
    { characterId: "van-hohenheim", name: "五十萬靈魂反制陣", text: "賢者反制陣額外抽 2 張牌，並使全隊壓力再降低 8 點。", sideStoryCost: { rewardPointCost: 12000, sideStoryCost: 5 }, effect: { draw: 2, reduceStress: 8 } },
    { characterId: "eren-yeager", name: "始祖座標開放", text: "地鳴·始祖踏平穿透護甲，額外對所有敵人造成 12 傷害並虛弱 6 點。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { pierce: true, extraDamageAll: 12, weakAll: 6 } },
    { characterId: "mikasa-ackerman", name: "阿克曼覺醒", text: "立體機動·圍巾斬頸造成 1.5 倍暴擊，追加 12 點單體傷害，米卡莎獲得 2 次閃避。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.5, extraDamageTarget: 12, evadeOwner: 2 } },
    { characterId: "armin-arlert", name: "超大型巨人化決意", text: "超大型巨人化·爆風穿透護甲，額外對所有敵人造成 14 傷害並燃燒 8 點。", sideStoryCost: { rewardPointCost: 10500, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 14, burnAll: 8 } },
    { characterId: "levi-ackerman", name: "阿克曼兵長極限", text: "阿克曼旋斬造成 1.8 倍暴擊、穿透護甲，額外追加 14 點單體傷害。", sideStoryCost: { rewardPointCost: 10500, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.8, pierce: true, extraDamageTarget: 14, evadeOwner: 1 } },
    { characterId: "gon-freecss", name: "成長制約誓約", text: "猜猜拳·制約一擊造成 2 倍暴擊並額外造成 16 點單體傷害，但爆發代價極高。", sideStoryCost: { rewardPointCost: 9500, sideStoryCost: 4 }, effect: { criticalMultiplier: 2, extraDamageTarget: 16 } },
    { characterId: "kirito-kazuto", name: "二刀流完全解放", text: "星爆氣流斬穿透護甲，額外造成 14 點傷害，桐人獲得 2 次閃避。", sideStoryCost: { rewardPointCost: 9500, sideStoryCost: 4 }, effect: { pierce: true, extraDamageTarget: 14, evadeOwner: 2 } },
    { characterId: "nero-dmc5", name: "魔人化斷臂覺醒", text: "Devil Breaker·Buster Arm額外造成 12 點穿甲傷害、封鎖目標下一次行動，尼祿獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9500, sideStoryCost: 4 }, effect: { extraDamageTarget: 12, stunTarget: 1, evadeOwner: 1 } },
    { characterId: "v-dmc5", name: "魔獸契約完全同步", text: "Nightmare召喚額外封鎖所有敵人下一次行動，並再抽 1 張牌。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { stunAll: 1, draw: 1 } },
    { characterId: "dante-dmc5", name: "真魔人核心", text: "Sin Devil Trigger造成 1.5 倍暴擊傷害，額外施加 8 燃燒，並治療但丁 8 生命。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { criticalMultiplier: 1.5, burnAll: 8, healOwner: 8 } },
    { characterId: "gintoki-sakata", name: "白夜叉心靈之光", text: "白夜叉·洞爺湖斬造成 1.5 倍暴擊傷害，並額外治療銀時 8 生命。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.5, healOwner: 8 } },
    { characterId: "shinpachi-shimura", name: "萬事屋常識防線", text: "眼鏡吐槽結界額外抽 2 張牌，全隊再獲得 8 護甲。", sideStoryCost: { rewardPointCost: 8200, sideStoryCost: 3 }, effect: { draw: 2, blockAll: 8 } },
    { characterId: "kagura-yato", name: "夜兔血統暴走", text: "夜兔血脈·傘砲亂舞穿透護甲，額外對所有敵人造成 8 傷害並使神樂獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 8, evadeOwner: 1 } },
    { characterId: "tsukuyo-hyakka", name: "百華煙管秘術", text: "百華·苦無雨額外使所有敵人中毒 6 點並虛弱 4 點。", sideStoryCost: { rewardPointCost: 8600, sideStoryCost: 3 }, effect: { poisonAll: 6, weakAll: 4 } },
    { characterId: "toshirou-hijikata", name: "鬼之副長鐵令", text: "鬼之副長·真選組突擊額外提供全隊 12 護甲，並封鎖目標下一次行動。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { blockAll: 12, stunTarget: 1 } },
    { characterId: "sougo-okita", name: "一番隊處刑節奏", text: "一番隊·火箭筒佯攻造成 1.5 倍暴擊傷害，並讓沖田獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 3 }, effect: { criticalMultiplier: 1.5, evadeOwner: 1 } },
    { characterId: "kotaro-katsura", name: "攘夷逃走路線", text: "不是假髮·攘夷爆破案額外獲得 2 能量，並使所有敵人再虛弱 4 點。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 4 }, effect: { gainEnergy: 2, weakAll: 4 } },
    { characterId: "shinsuke-takasugi", name: "鬼兵隊終幕刀", text: "鬼兵隊·斬幕穿透護甲，造成 1.8 倍暴擊傷害，並追加 6 燃燒。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { pierce: true, criticalMultiplier: 1.8, burnTarget: 6 } },
    { characterId: "tony-stark", name: "反應爐過載演算", text: "Mark VII·脈衝齊射額外對所有敵人造成 10 點穿甲傷害，抽 1 張牌並獲得 1 能量。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { extraDamageAll: 10, draw: 1, gainEnergy: 1 } },
    { characterId: "steve-rogers", name: "超級士兵血清", text: "隊長盾陣集結額外提供全隊 10 護甲，並封鎖目標下一次行動。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { blockAll: 10, stunTarget: 1 } },
    { characterId: "thor-odinson", name: "奧丁之力雷霆", text: "妙爾尼爾雷暴造成 1.5 倍暴擊傷害，並使所有敵人額外虛弱 5 點。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { criticalMultiplier: 1.5, weakAll: 5 } },
    { characterId: "bruce-banner-hulk", name: "伽瑪暴走血清", text: "浩克躍擊粉碎造成 1.8 倍暴擊傷害，額外追加 16 點單體穿甲傷害。", sideStoryCost: { rewardPointCost: 10600, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.8, extraDamageTarget: 16 } },
    { characterId: "natasha-romanoff", name: "紅房間反制術", text: "黑寡婦拘束連擊額外封鎖目標一次行動，抽 1 張牌，並使所有敵人虛弱 3 點。", sideStoryCost: { rewardPointCost: 8400, sideStoryCost: 3 }, effect: { stunTarget: 1, draw: 1, weakAll: 3 } },
    { characterId: "clint-barton", name: "鷹眼預判射線", text: "鷹眼穿城一箭穿透護甲，造成 1.6 倍暴擊傷害，並額外抽 1 張牌。", sideStoryCost: { rewardPointCost: 8600, sideStoryCost: 3 }, effect: { pierce: true, criticalMultiplier: 1.6, draw: 1 } },
    { characterId: "clark-kent-superman", name: "黃太陽細胞充能", text: "超人·熱視線俯衝造成 1.5 倍暴擊傷害，額外對所有敵人造成 10 點穿甲傷害。", sideStoryCost: { rewardPointCost: 11200, sideStoryCost: 5 }, effect: { criticalMultiplier: 1.5, extraDamageAll: 10 } },
    { characterId: "bruce-wayne-batman", name: "蝙蝠洞反制預案", text: "蝙蝠俠·氪石陷阱額外封鎖所有敵人一次行動，並抽 1 張牌。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { stunAll: 1, draw: 1 } },
    { characterId: "diana-prince-wonder-woman", name: "亞馬遜半神血脈", text: "神力女超人·真言套索斬造成 1.6 倍暴擊傷害，並使黛安娜獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 10400, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, evadeOwner: 1 } },
    { characterId: "raleigh-becket", name: "流浪者老兵漂移", text: "危險流浪者·電漿炮額外對所有敵人造成 10 點穿甲傷害，並使敵人燃燒加深。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { extraDamageAll: 10, burnAll: 6, pierce: true } },
    { characterId: "mako-mori", name: "真子記憶校準", text: "真子·漂移反制額外抽 1 張牌，並讓全隊獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { draw: 1, evadeAll: 1 } },
    { characterId: "stacker-pentecost", name: "末日鐘聲指揮權", text: "潘特考斯特·最後進軍額外提供全隊 12 護甲，並使所有敵人再虛弱 4 點。", sideStoryCost: { rewardPointCost: 10200, sideStoryCost: 4 }, effect: { blockAll: 12, weakAll: 4 } },
    { characterId: "herc-hansen", name: "尤里卡反應爐同步", text: "尤里卡突襲·導彈雨穿透護甲，額外造成 12 點群體傷害並獲得 1 能量。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 12, gainEnergy: 1 } },
    { characterId: "max-rockatansky", name: "荒原求生本能", text: "麥斯·雙管路戰造成 1.6 倍暴擊傷害，麥斯獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 3 }, effect: { criticalMultiplier: 1.6, evadeOwner: 1 } },
    { characterId: "imperator-furiosa", name: "不死老喬叛逃路線", text: "芙莉歐莎·戰爭車破陣額外提供全隊 12 護甲並降低 6 壓力。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { blockAll: 12, reduceStress: 6 } },
    { characterId: "nux-war-boy", name: "英靈殿錯位信仰", text: "納克斯·見證我衝鋒造成 1.8 倍暴擊傷害，並額外獲得 1 能量。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 3 }, effect: { criticalMultiplier: 1.8, gainEnergy: 1 } },
    { characterId: "capable", name: "荒原人性錨點", text: "卡帕布·救贖信號額外治療全隊 6 生命，並使全隊壓力再降低 5 點。", sideStoryCost: { rewardPointCost: 8200, sideStoryCost: 3 }, effect: { healAll: 6, reduceStress: 5 } },
    { characterId: "leon-kennedy", name: "浣熊市倖存者反射", text: "里昂·雙槍快射造成 1.6 倍暴擊傷害，里昂額外獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, evadeOwner: 1 } },
    { characterId: "helena-harper", name: "教堂事件贖罪線", text: "海蓮娜·Hydra破圍額外封鎖目標下一次行動，並使所有敵人虛弱 4 點。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 3 }, effect: { stunTarget: 1, weakAll: 4 } },
    { characterId: "chris-redfield", name: "BSAA隊長意志", text: "克里斯·BSAA火線推進額外提供全隊 12 護甲，並對所有敵人追加 8 點穿甲傷害。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { blockAll: 12, extraDamageAll: 8 } },
    { characterId: "piers-nivans", name: "皮爾斯最後電流", text: "皮爾斯·反器材犧牲射擊造成 1.8 倍暴擊傷害，並額外抽 1 張牌。", sideStoryCost: { rewardPointCost: 10400, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.8, draw: 1 } },
    { characterId: "jake-muller", name: "威斯卡抗體血脈", text: "傑克·威斯卡血脈連擊穿透護甲，追加 14 點單體傷害並恢復自身 6 生命。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { pierce: true, extraDamageTarget: 14, healOwner: 6 } },
    { characterId: "sherry-birkin", name: "G病毒穩定再生", text: "雪莉·G病毒再生額外治療全隊 8 生命，並讓全隊壓力再降低 5 點。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { healAll: 8, reduceStress: 5 } },
    { characterId: "ada-wong", name: "間諜暗線權限", text: "艾達·弩箭暗線穿透護甲，額外使所有敵人中毒 5 點並虛弱 3 點。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { pierce: true, poisonAll: 5, weakAll: 3 } },
    { characterId: "bsaa-agent", name: "合作模式戰術鏈", text: "BSAA特工·合作掩護額外抽 1 張牌，全隊再獲得 8 護甲。", sideStoryCost: { rewardPointCost: 8200, sideStoryCost: 3 }, effect: { draw: 1, blockAll: 8 } },
    { characterId: "tarnished-elden-lord", name: "大盧恩承載者", text: "褪色者·王座破環斬造成 1.8 倍暴擊傷害、穿透護甲，並額外獲得 1 能量。", sideStoryCost: { rewardPointCost: 12000, sideStoryCost: 5 }, effect: { criticalMultiplier: 1.8, pierce: true, gainEnergy: 1 } },
    { characterId: "melina-kindling-maiden", name: "火種少女契約", text: "梅琳娜·火種引路額外治療全隊 8 生命，並讓全隊壓力再降低 6 點。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { healAll: 8, reduceStress: 6 } },
    { characterId: "ranni-dark-moon", name: "暗月律法", text: "菈妮·暗月儀式額外使所有敵人虛弱 6 點，抽 1 張牌，並封鎖目標下一次行動。", sideStoryCost: { rewardPointCost: 11200, sideStoryCost: 5 }, effect: { weakAll: 6, draw: 1, stunTarget: 1 } },
    { characterId: "blaidd-half-wolf", name: "半狼忠誓", text: "布萊澤·王室巨劍冰狼造成 1.6 倍暴擊傷害，並額外提供全隊 8 護甲。", sideStoryCost: { rewardPointCost: 10400, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, blockAll: 8 } },
    { characterId: "millicent-valkyrie", name: "腐敗義手劍舞", text: "米莉森·腐敗水鳥穿透護甲，額外對所有敵人造成 10 傷害並中毒 6 點。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { pierce: true, extraDamageAll: 10, poisonAll: 6 } },
    { characterId: "alexander-warrior-jar", name: "戰士壺碎片", text: "亞歷山大·戰士壺衝鋒額外提供全隊 14 護甲，並使所有敵人虛弱 4 點。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { blockAll: 14, weakAll: 4 } },
    { characterId: "black-knife-tiche", name: "命定之死殘片", text: "狄希·命定之死黑刀造成 1.7 倍暴擊傷害，追加 8 中毒，並讓狄希獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 10800, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.7, poisonTarget: 8, evadeOwner: 1 } },
    { characterId: "nepheli-loux", name: "風暴王血脈", text: "涅斐麗·風暴鷹戰斧額外對所有敵人造成 8 點穿甲傷害，全隊再獲得 8 護甲。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { extraDamageAll: 8, blockAll: 8 } },
    { characterId: "yuji-itadori", name: "宿儺容器黑閃連鎖", text: "虎杖·黑閃臨界額外造成 1.6 倍暴擊傷害，並使目標虛弱 6 點。", sideStoryCost: { rewardPointCost: 10200, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, weakAll: 6 } },
    { characterId: "megumi-fushiguro", name: "十種影法術調伏線", text: "伏黑·嵌合暗翳庭額外抽 2 張牌，全隊獲得 8 護甲，並封鎖目標下一次行動。", sideStoryCost: { rewardPointCost: 10400, sideStoryCost: 4 }, effect: { draw: 2, blockAll: 8, stunTarget: 1 } },
    { characterId: "nobara-kugisaki", name: "共鳴釘咒反饋", text: "釘崎·共鳴簪額外使所有敵人中毒 6 點並虛弱 4 點。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { poisonAll: 6, weakAll: 4 } },
    { characterId: "yuta-okkotsu", name: "里香完全顯現", text: "乙骨·里香複寫額外治療全隊 10 生命，抽 1 張牌並獲得 1 能量。", sideStoryCost: { rewardPointCost: 12000, sideStoryCost: 5 }, effect: { healAll: 10, draw: 1, gainEnergy: 1 } },
    { characterId: "maki-zenin", name: "天與咒縛完全解放", text: "真希·游雲破陣穿透護甲，額外對所有敵人造成 12 傷害並獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 10800, sideStoryCost: 4 }, effect: { pierce: true, extraDamageAll: 12, evadeOwner: 1 } },
    { characterId: "toge-inumaki", name: "咒言反噬控制", text: "狗卷·咒言壓碎額外封鎖所有敵人下一次行動，並讓全隊壓力降低 6 點。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { stunAll: 1, reduceStress: 6 } },
    { characterId: "panda-jjk", name: "三核心咒骸切換", text: "熊貓·大猩猩模式額外提供全隊 14 護甲並恢復 4 生命。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 3 }, effect: { blockAll: 14, healAll: 4 } },
    { characterId: "nanami-kento", name: "七三分點加班解放", text: "七海·十劃加班造成 1.7 倍暴擊傷害，穿透護甲並額外追加 10 單體傷害。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.7, pierce: true, extraDamageTarget: 10 } },
    { characterId: "aoi-todo", name: "不義遊戲換位拍手", text: "東堂·不義遊戲額外抽 2 張牌，獲得 1 能量，並使所有敵人虛弱 4 點。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { draw: 2, gainEnergy: 1, weakAll: 4 } },
    { characterId: "choso", name: "赤血操術長兄誓約", text: "脹相·穿血穿透護甲，額外使所有敵人中毒 7 點並提供全隊 6 護甲。", sideStoryCost: { rewardPointCost: 10000, sideStoryCost: 4 }, effect: { pierce: true, poisonAll: 7, blockAll: 6 } },
    { characterId: "hakari-kinji", name: "坐殺博徒大獎連轉", text: "秤·大獎不死額外恢復全隊 12 生命，獲得 2 能量並降低 8 壓力。", sideStoryCost: { rewardPointCost: 11800, sideStoryCost: 5 }, effect: { healAll: 12, gainEnergy: 2, reduceStress: 8 } },
    { characterId: "higuruma-hiromi", name: "誅伏賜死審判", text: "日車·誅伏賜死額外封鎖目標下一次行動，抽 2 張牌並使所有敵人虛弱 7 點。", sideStoryCost: { rewardPointCost: 11200, sideStoryCost: 5 }, effect: { stunTarget: 1, draw: 2, weakAll: 7 } },
    { characterId: "satoru-gojo", name: "六眼無下限完全校準", text: "五條悟·無量空處穿透護甲，額外對所有敵人造成 20 傷害，使所有敵人虛弱 8 點，抽 1 張牌並獲得 1 能量。", sideStoryCost: { rewardPointCost: 16000, sideStoryCost: 6 }, effect: { pierce: true, extraDamageAll: 20, weakAll: 8, draw: 1, gainEnergy: 1 } }
  ];

  const enemies = [
    { id: "infected-worker", name: "感染者", maxHp: 34, stressAura: 1, intents: [{ kind: "attack", label: "撲咬", amount: 7, targetMode: "front" }, { kind: "guard", label: "僵直防禦", amount: 5 }] },
    { id: "mutant-dog", name: "變異犬", maxHp: 42, stressAura: 2, intents: [{ kind: "attack", label: "高速撕咬", amount: 10, targetMode: "random" }, { kind: "cleave", label: "瘋狂撲擊", amount: 5, targetMode: "all" }] },
    { id: "crawler", name: "爬行者", maxHp: 126, stressAura: 4, intents: [{ kind: "attack", label: "利爪貫穿", amount: 16, targetMode: "front" }, { kind: "cleave", label: "橫掃", amount: 8, targetMode: "all" }, { kind: "guard", label: "獵食姿態", amount: 12 }] },
    { id: "facehugger", name: "抱臉蟲", maxHp: 28, stressAura: 2, intents: [{ kind: "attack", label: "纏繞突襲", amount: 8, targetMode: "random" }, { kind: "stress", label: "窒息威脅", amount: 5, targetMode: "all" }] },
    { id: "chestburster", name: "異形幼體", maxHp: 40, stressAura: 3, intents: [{ kind: "attack", label: "尖牙撕咬", amount: 11, targetMode: "random" }, { kind: "guard", label: "鑽入陰影", amount: 7 }] },
    { id: "alien-warrior", name: "異形戰士", maxHp: 78, stressAura: 4, intents: [{ kind: "attack", label: "尾刃突刺", amount: 15, targetMode: "front" }, { kind: "cleave", label: "酸血飛濺", amount: 7, targetMode: "all" }, { kind: "guard", label: "甲殼收縮", amount: 10 }] },
    { id: "alien-praetorian", name: "禁衛異形", maxHp: 164, stressAura: 5, intents: [{ kind: "cleave", label: "重甲衝撞", amount: 10, targetMode: "all" }, { kind: "attack", label: "處決撕裂", amount: 22, targetMode: "front" }, { kind: "guard", label: "甲殼壁壘", amount: 18 }] },
    { id: "alien-queen", name: "異形皇后", maxHp: 258, stressAura: 6, intents: [{ kind: "cleave", label: "皇后怒擊", amount: 13, targetMode: "all" }, { kind: "attack", label: "尾刃處決", amount: 27, targetMode: "random" }, { kind: "stress", label: "巢穴尖嘯", amount: 11, targetMode: "all" }, { kind: "guard", label: "護巢姿態", amount: 24 }] },
    { id: "cursed-victim", name: "受咒者", maxHp: 46, stressAura: 4, intents: [{ kind: "stress", label: "死前凝視", amount: 7, targetMode: "all" }, { kind: "attack", label: "扭曲抓擊", amount: 9, targetMode: "random" }] },
    { id: "grudge-shadow", name: "怨影", maxHp: 58, stressAura: 5, intents: [{ kind: "stress", label: "怨念低語", amount: 9, targetMode: "all" }, { kind: "guard", label: "融入黑暗", amount: 10 }, { kind: "attack", label: "陰影掠過", amount: 12, targetMode: "random" }] },
    { id: "toshio-shadow", name: "俊雄怨影", maxHp: 72, stressAura: 6, intents: [{ kind: "cleave", label: "貓叫迴響", amount: 7, targetMode: "all" }, { kind: "stress", label: "蒼白凝視", amount: 11, targetMode: "all" }] },
    { id: "curse-matriarch", name: "咒怨母體", maxHp: 176, stressAura: 7, intents: [{ kind: "stress", label: "詛咒擴散", amount: 13, targetMode: "all" }, { kind: "cleave", label: "黑髮纏殺", amount: 11, targetMode: "all" }, { kind: "guard", label: "怨念聚合", amount: 18 }] },
    { id: "kayako", name: "伽椰子", maxHp: 280, stressAura: 9, intents: [{ kind: "stress", label: "死亡喉音", amount: 16, targetMode: "all" }, { kind: "attack", label: "咒殺", amount: 28, targetMode: "random" }, { kind: "cleave", label: "黑髮覆蓋", amount: 14, targetMode: "all" }, { kind: "guard", label: "無盡怨念", amount: 28 }] },
    { id: "drowned-diver", name: "溺亡潛水員", maxHp: 60, stressAura: 4, intents: [{ kind: "attack", label: "鏽斧劈砍", amount: 12, targetMode: "front" }, { kind: "stress", label: "破裂面罩", amount: 6, targetMode: "all" }] },
    { id: "abyss-larva", name: "深淵寄生體", maxHp: 50, stressAura: 4, intents: [{ kind: "attack", label: "吸盤纏咬", amount: 10, targetMode: "random" }, { kind: "guard", label: "甲殼收攏", amount: 8 }] },
    { id: "pressure-wraith", name: "壓力幽影", maxHp: 72, stressAura: 7, intents: [{ kind: "stress", label: "深海耳鳴", amount: 10, targetMode: "all" }, { kind: "cleave", label: "壓力爆裂", amount: 8, targetMode: "all" }] },
    { id: "trench-warden", name: "海溝守衛", maxHp: 190, stressAura: 8, intents: [{ kind: "cleave", label: "錨鏈橫掃", amount: 12, targetMode: "all" }, { kind: "attack", label: "重潛處刑", amount: 24, targetMode: "front" }, { kind: "guard", label: "深潛裝甲", amount: 20 }] },
    { id: "leviathan-core", name: "利維坦核心", maxHp: 320, stressAura: 11, intents: [{ kind: "attack", label: "吞噬觸鬚", amount: 30, targetMode: "random" }, { kind: "cleave", label: "海嘯震盪", amount: 16, targetMode: "all" }, { kind: "stress", label: "深淵呼喚", amount: 15, targetMode: "all" }, { kind: "guard", label: "再生組織", amount: 30 }] },
    { id: "blood-thrall", name: "血僕", maxHp: 65, stressAura: 5, intents: [{ kind: "attack", label: "血刃突刺", amount: 13, targetMode: "random" }, { kind: "guard", label: "血霧護身", amount: 8 }] },
    { id: "gargoyle-sentry", name: "石像鬼哨兵", maxHp: 85, stressAura: 5, intents: [{ kind: "attack", label: "俯衝撕裂", amount: 16, targetMode: "front" }, { kind: "guard", label: "岩翼閉合", amount: 14 }] },
    { id: "crimson-hound", name: "緋紅獵犬", maxHp: 70, stressAura: 6, intents: [{ kind: "cleave", label: "獵群撲殺", amount: 9, targetMode: "all" }, { kind: "attack", label: "追血咬殺", amount: 15, targetMode: "random" }] },
    { id: "blood-countess", name: "血月伯爵夫人", maxHp: 210, stressAura: 9, intents: [{ kind: "stress", label: "魅惑凝視", amount: 13, targetMode: "all" }, { kind: "cleave", label: "緋紅風暴", amount: 13, targetMode: "all" }, { kind: "guard", label: "血池再生", amount: 22 }] },
    { id: "night-sovereign", name: "夜之君王", maxHp: 350, stressAura: 12, intents: [{ kind: "attack", label: "王權處決", amount: 32, targetMode: "front" }, { kind: "cleave", label: "血月降臨", amount: 18, targetMode: "all" }, { kind: "stress", label: "永夜敕令", amount: 17, targetMode: "all" }, { kind: "guard", label: "不死王座", amount: 32 }] },
    { id: "mummy-scarab", name: "聖甲蟲群", maxHp: 52, stressAura: 5, intents: [{ kind: "attack", label: "鑽咬血肉", amount: 11, targetMode: "random" }, { kind: "stress", label: "蟲潮窒息", amount: 7, targetMode: "all" }] },
    { id: "mummy-guard", name: "木乃伊守衛", maxHp: 78, stressAura: 5, intents: [{ kind: "attack", label: "乾枯重擊", amount: 14, targetMode: "front" }, { kind: "guard", label: "砂岩護身", amount: 12 }] },
    { id: "desert-priest", name: "亡靈祭司", maxHp: 68, stressAura: 6, intents: [{ kind: "stress", label: "古咒低誦", amount: 9, targetMode: "all" }, { kind: "cleave", label: "黃沙割裂", amount: 8, targetMode: "all" }, { kind: "guard", label: "祭壇結界", amount: 10 }] },
    { id: "anubis-guardian", name: "阿努比斯守衛", maxHp: 170, stressAura: 8, intents: [{ kind: "attack", label: "審判斬擊", amount: 24, targetMode: "front" }, { kind: "cleave", label: "胡狼軍勢", amount: 12, targetMode: "all" }, { kind: "guard", label: "亡者鎧甲", amount: 20 }] },
    { id: "immortal-priest", name: "不死祭司伊莫頓", maxHp: 300, stressAura: 10, intents: [{ kind: "stress", label: "亡者黑經", amount: 15, targetMode: "all" }, { kind: "attack", label: "吸魂之吻", amount: 28, targetMode: "random" }, { kind: "cleave", label: "沙暴吞沒", amount: 14, targetMode: "all" }, { kind: "guard", label: "不死再生", amount: 28 }] },
    { id: "compy-pack", name: "細顎龍群", maxHp: 44, stressAura: 3, intents: [{ kind: "cleave", label: "群體啃咬", amount: 6, targetMode: "all" }, { kind: "attack", label: "跳撲撕咬", amount: 9, targetMode: "random" }] },
    { id: "raptor-stalker", name: "迅猛龍獵手", maxHp: 74, stressAura: 5, intents: [{ kind: "attack", label: "側翼突襲", amount: 16, targetMode: "random" }, { kind: "cleave", label: "獵群包抄", amount: 8, targetMode: "all" }, { kind: "guard", label: "伏低潛行", amount: 8 }] },
    { id: "dilophosaurus", name: "雙脊龍伏擊者", maxHp: 66, stressAura: 4, intents: [{ kind: "stress", label: "毒液威嚇", amount: 7, targetMode: "all" }, { kind: "attack", label: "毒牙撕裂", amount: 13, targetMode: "random" }] },
    { id: "triceratops-bull", name: "暴躁三角龍", maxHp: 150, stressAura: 5, intents: [{ kind: "attack", label: "角冠衝撞", amount: 22, targetMode: "front" }, { kind: "guard", label: "厚皮抵抗", amount: 18 }, { kind: "cleave", label: "巨尾掃擊", amount: 9, targetMode: "all" }] },
    { id: "tyrannosaurus-rex", name: "暴龍", maxHp: 285, stressAura: 8, intents: [{ kind: "attack", label: "王者咬殺", amount: 32, targetMode: "front" }, { kind: "cleave", label: "巨獸踐踏", amount: 15, targetMode: "all" }, { kind: "stress", label: "震天怒吼", amount: 12, targetMode: "all" }, { kind: "guard", label: "獵場霸主", amount: 24 }] },
    { id: "black-flame-shard", name: "黑炎殘像", maxHp: 92, stressAura: 8, intents: [{ kind: "cleave", label: "黑炎擴散", amount: 12, targetMode: "all" }, { kind: "attack", label: "毀滅突進", amount: 20, targetMode: "random" }, { kind: "guard", label: "燃燒再構", amount: 14 }] },
    { id: "causality-sniper", name: "因果律狙擊點", maxHp: 76, stressAura: 7, intents: [{ kind: "attack", label: "預判射擊", amount: 24, targetMode: "random" }, { kind: "stress", label: "演算壓迫", amount: 12, targetMode: "all" }, { kind: "guard", label: "戰術掩體", amount: 10 }] },
    { id: "void-assassin", name: "空間裂隙刺客", maxHp: 88, stressAura: 8, intents: [{ kind: "attack", label: "背刺斷層", amount: 22, targetMode: "random" }, { kind: "cleave", label: "裂隙連斬", amount: 10, targetMode: "all" }, { kind: "guard", label: "相位隱匿", amount: 16 }] },
    { id: "causality-commander", name: "因果律楚軒投影", maxHp: 260, stressAura: 11, intents: [{ kind: "stress", label: "零失誤推演", amount: 17, targetMode: "all" }, { kind: "guard", label: "封鎖陣列", amount: 30 }, { kind: "attack", label: "因果彈道", amount: 28, targetMode: "random" }, { kind: "cleave", label: "交叉火網", amount: 16, targetMode: "all" }] },
    { id: "devil-zheng-avatar", name: "惡魔鄭吒投影", maxHp: 440, stressAura: 14, intents: [{ kind: "attack", label: "黑炎處刑", amount: 38, targetMode: "front" }, { kind: "cleave", label: "毀滅展開", amount: 20, targetMode: "all" }, { kind: "stress", label: "殺意碾壓", amount: 18, targetMode: "all" }, { kind: "guard", label: "黑炎護體", amount: 36 }] },
    { id: "white-light-oracle", name: "主神白光使徒", maxHp: 110, stressAura: 9, intents: [{ kind: "stress", label: "白光審訊", amount: 14, targetMode: "all" }, { kind: "guard", label: "修復反轉", amount: 18 }, { kind: "cleave", label: "光矛掃射", amount: 13, targetMode: "all" }] },
    { id: "erasure-guardian", name: "抹殺守衛", maxHp: 128, stressAura: 10, intents: [{ kind: "attack", label: "抹殺斬擊", amount: 26, targetMode: "front" }, { kind: "cleave", label: "白光震爆", amount: 14, targetMode: "all" }, { kind: "guard", label: "審判壁壘", amount: 22 }] },
    { id: "cycle-arbiter", name: "輪迴仲裁者", maxHp: 250, stressAura: 12, intents: [{ kind: "cleave", label: "輪迴剪裁", amount: 17, targetMode: "all" }, { kind: "stress", label: "記憶回收", amount: 18, targetMode: "all" }, { kind: "guard", label: "時間封存", amount: 28 }] },
    { id: "main-god-avatar", name: "主神終局投影", maxHp: 520, stressAura: 16, intents: [{ kind: "stress", label: "全隊抹殺倒數", amount: 20, targetMode: "all" }, { kind: "attack", label: "白光裁決", amount: 42, targetMode: "random" }, { kind: "cleave", label: "空間坍縮", amount: 22, targetMode: "all" }, { kind: "guard", label: "絕對修復場", amount: 42 }] },
    { id: "st-warrior-bug", name: "戰蟲群", maxHp: 170, stressAura: 8, intents: [{ kind: "cleave", label: "蟲潮撕裂", amount: 16, targetMode: "all" }, { kind: "attack", label: "刀肢突刺", amount: 30, targetMode: "front" }, { kind: "guard", label: "甲殼衝陣", amount: 24 }] },
    { id: "st-plasma-bug", name: "電漿蟲", maxHp: 240, stressAura: 12, intents: [{ kind: "cleave", label: "電漿轟炸", amount: 20, targetMode: "all" }, { kind: "stress", label: "軌道火雨", amount: 18, targetMode: "all" }, { kind: "guard", label: "岩脊掩護", amount: 34 }] },
    { id: "st-tanker-bug", name: "坦克蟲", maxHp: 460, stressAura: 15, intents: [{ kind: "attack", label: "重甲碾壓", amount: 50, targetMode: "front" }, { kind: "cleave", label: "腐蝕火流", amount: 23, targetMode: "all" }, { kind: "guard", label: "厚重甲殼", amount: 52 }, { kind: "stress", label: "巨蟲迫近", amount: 20, targetMode: "all" }] },
    { id: "st-brain-bug", name: "腦蟲", maxHp: 620, stressAura: 19, intents: [{ kind: "stress", label: "集群精神壓迫", amount: 27, targetMode: "all" }, { kind: "cleave", label: "蟲巢指令", amount: 26, targetMode: "all" }, { kind: "attack", label: "心靈鑽取", amount: 56, targetMode: "random" }, { kind: "guard", label: "護衛蟲牆", amount: 58 }] },
    { id: "avp-hatchling-swarm", name: "祭壇孵化群", maxHp: 142, stressAura: 9, intents: [{ kind: "attack", label: "寄生撲擊", amount: 26, targetMode: "random" }, { kind: "stress", label: "卵囊破裂", amount: 16, targetMode: "all" }, { kind: "guard", label: "酸霧伏低", amount: 18 }] },
    { id: "avp-grid-warrior", name: "網紋巢穴戰士", maxHp: 228, stressAura: 11, intents: [{ kind: "attack", label: "尾刃穿刺", amount: 34, targetMode: "front" }, { kind: "cleave", label: "酸血飛濺", amount: 18, targetMode: "all" }, { kind: "guard", label: "甲殼伏擊", amount: 30 }] },
    { id: "avp-predator-hunter", name: "鐵血獵人", maxHp: 360, stressAura: 14, intents: [{ kind: "attack", label: "腕刃處刑", amount: 46, targetMode: "front" }, { kind: "cleave", label: "肩炮掃射", amount: 22, targetMode: "all" }, { kind: "stress", label: "熱視鎖定", amount: 20, targetMode: "all" }, { kind: "guard", label: "隱形護甲", amount: 42 }] },
    { id: "avp-alien-queen", name: "南極異形皇后", maxHp: 640, stressAura: 18, intents: [{ kind: "cleave", label: "皇后怒擊", amount: 28, targetMode: "all" }, { kind: "attack", label: "尾槍處刑", amount: 58, targetMode: "random" }, { kind: "stress", label: "巢穴尖嘯", amount: 25, targetMode: "all" }, { kind: "guard", label: "護巢甲殼", amount: 58 }] },
    { id: "elm-sleepwalker", name: "夢遊者", maxHp: 136, stressAura: 11, intents: [{ kind: "stress", label: "半醒夢步", amount: 17, targetMode: "all" }, { kind: "attack", label: "夢境拖拽", amount: 28, targetMode: "random" }, { kind: "guard", label: "床單迷霧", amount: 20 }] },
    { id: "elm-boiler-phantom", name: "鍋爐房夢魘", maxHp: 190, stressAura: 13, intents: [{ kind: "cleave", label: "蒸汽灼燒", amount: 18, targetMode: "all" }, { kind: "stress", label: "童謠回聲", amount: 20, targetMode: "all" }, { kind: "guard", label: "管線纏繞", amount: 28 }] },
    { id: "elm-claw-shadow", name: "利爪夢影", maxHp: 300, stressAura: 16, intents: [{ kind: "attack", label: "利爪標記", amount: 44, targetMode: "random" }, { kind: "cleave", label: "夢影切割", amount: 22, targetMode: "all" }, { kind: "stress", label: "不准醒來", amount: 23, targetMode: "all" }, { kind: "guard", label: "陰影退場", amount: 34 }] },
    { id: "elm-freddy-core", name: "弗萊迪夢魘核心", maxHp: 620, stressAura: 21, intents: [{ kind: "stress", label: "全員入夢倒數", amount: 30, targetMode: "all" }, { kind: "attack", label: "夢中處刑", amount: 62, targetMode: "random" }, { kind: "cleave", label: "鍋爐房崩塌", amount: 30, targetMode: "all" }, { kind: "guard", label: "醒夢反轉", amount: 60 }] },
    { id: "moria-goblin-swarm", name: "摩瑞亞哥布林群", maxHp: 150, stressAura: 8, intents: [{ kind: "cleave", label: "礦坑箭雨", amount: 15, targetMode: "all" }, { kind: "attack", label: "黑鐵彎刀", amount: 25, targetMode: "front" }, { kind: "guard", label: "洞穴伏擊", amount: 20 }] },
    { id: "mordor-orc-legion", name: "魔多半獸人大軍", maxHp: 210, stressAura: 10, intents: [{ kind: "cleave", label: "黑門衝鋒", amount: 18, targetMode: "all" }, { kind: "attack", label: "長槍穿刺", amount: 32, targetMode: "front" }, { kind: "guard", label: "盾牆推進", amount: 30 }] },
    { id: "nazgul-wraith", name: "戒靈", maxHp: 260, stressAura: 14, intents: [{ kind: "stress", label: "黑語尖嘯", amount: 22, targetMode: "all" }, { kind: "attack", label: "魔刃標記", amount: 40, targetMode: "random" }, { kind: "guard", label: "幽影披風", amount: 32 }] },
    { id: "balrog-flame", name: "炎魔", maxHp: 440, stressAura: 16, intents: [{ kind: "cleave", label: "火鞭橫掃", amount: 24, targetMode: "all" }, { kind: "attack", label: "深淵重劍", amount: 48, targetMode: "front" }, { kind: "stress", label: "古老恐懼", amount: 20, targetMode: "all" }, { kind: "guard", label: "烈焰護身", amount: 44 }] },
    { id: "sauron-eye", name: "索倫之眼", maxHp: 720, stressAura: 20, intents: [{ kind: "stress", label: "黑暗凝視", amount: 28, targetMode: "all" }, { kind: "cleave", label: "末日火山噴發", amount: 30, targetMode: "all" }, { kind: "attack", label: "至尊魔戒召喚", amount: 60, targetMode: "random" }, { kind: "guard", label: "魔多意志", amount: 58 }] },
    { id: "rumbling-titan-line", name: "地鳴巨人群", maxHp: 190, stressAura: 9, intents: [{ kind: "cleave", label: "萬足踐踏", amount: 16, targetMode: "all" }, { kind: "stress", label: "世界震顫", amount: 15, targetMode: "all" }, { kind: "guard", label: "蒸汽牆", amount: 26 }] },
    { id: "colossal-titan", name: "超大型巨人", maxHp: 430, stressAura: 13, intents: [{ kind: "cleave", label: "超大型踐踏", amount: 21, targetMode: "all" }, { kind: "attack", label: "巨掌壓碎", amount: 40, targetMode: "front" }, { kind: "stress", label: "高熱蒸汽", amount: 19, targetMode: "all" }, { kind: "guard", label: "厚重身軀", amount: 44 }] },
    { id: "war-hammer-titan", name: "戰槌巨人殘影", maxHp: 230, stressAura: 10, intents: [{ kind: "attack", label: "硬質戰槌", amount: 30, targetMode: "front" }, { kind: "cleave", label: "尖刺地鳴", amount: 15, targetMode: "all" }, { kind: "guard", label: "硬質化裝甲", amount: 28 }] },
    { id: "founding-eren", name: "終尾始祖巨人", maxHp: 680, stressAura: 17, intents: [{ kind: "cleave", label: "始祖骨架橫掃", amount: 25, targetMode: "all" }, { kind: "stress", label: "道路的呼喚", amount: 22, targetMode: "all" }, { kind: "attack", label: "終尾碾壓", amount: 48, targetMode: "random" }, { kind: "guard", label: "歷代巨人護衛", amount: 50 }] },
    { id: "infinity-castle-demon", name: "無限城鬼群", maxHp: 118, stressAura: 8, regen: 8, intents: [{ kind: "attack", label: "血鬼撕咬", amount: 21, targetMode: "random" }, { kind: "regen", label: "血肉自我修復", amount: 18, block: 8 }, { kind: "stress", label: "鬼氣壓迫", amount: 12, targetMode: "all" }] },
    { id: "biwa-castle-demon", name: "鳴女空間術", maxHp: 160, stressAura: 10, regen: 10, intents: [{ kind: "stress", label: "琵琶換位", amount: 15, targetMode: "all" }, { kind: "guard", label: "無限城摺疊", amount: 24 }, { kind: "cleave", label: "房室切斷", amount: 14, targetMode: "all" }, { kind: "regen", label: "鬼血再構", amount: 20, block: 10 }] },
    { id: "upper-moon-demon", name: "上弦血鬼術使", maxHp: 176, stressAura: 10, regen: 12, intents: [{ kind: "attack", label: "血鬼術處刑", amount: 28, targetMode: "front" }, { kind: "cleave", label: "鬼血亂舞", amount: 16, targetMode: "all" }, { kind: "regen", label: "斷肢再生", amount: 24, block: 12 }] },
    { id: "kokushibo-moon-breath", name: "黑死牟（月之呼吸）", maxHp: 410, stressAura: 14, regen: 16, intents: [{ kind: "cleave", label: "月之呼吸·陸之型", amount: 22, targetMode: "all" }, { kind: "attack", label: "虛哭神去", amount: 42, targetMode: "front" }, { kind: "regen", label: "鬼身修復", amount: 34, block: 18 }, { kind: "stress", label: "上弦之一威壓", amount: 20, targetMode: "all" }] },
    { id: "muzan-kibutsuji", name: "鬼舞辻無慘", maxHp: 560, stressAura: 16, regen: 18, intents: [{ kind: "cleave", label: "肉鞭暴雨", amount: 24, targetMode: "all" }, { kind: "attack", label: "毒血穿刺", amount: 46, targetMode: "random" }, { kind: "regen", label: "高速再生", amount: 38, block: 18 }, { kind: "stress", label: "鬼王殺意", amount: 24, targetMode: "all" }], phaseTwo: { name: "鬼舞辻無慘 第二階段", maxHp: 500, stressAura: 20, regen: 26, intents: [{ kind: "cleave", label: "異形觸手亂舞", amount: 30, targetMode: "all" }, { kind: "attack", label: "細胞崩壞毒", amount: 56, targetMode: "front" }, { kind: "stress", label: "逃亡黎明倒數", amount: 28, targetMode: "all" }, { kind: "regen", label: "鬼王完全再生", amount: 48, block: 24 }] } },
    { id: "war-zetsu-swarm", name: "白絕戰場分身", maxHp: 168, stressAura: 9, intents: [{ kind: "cleave", label: "孢子圍殺", amount: 16, targetMode: "all" }, { kind: "stress", label: "忍軍擾亂", amount: 14, targetMode: "all" }, { kind: "guard", label: "木遁偽裝", amount: 24 }] },
    { id: "ten-tails-remnant", name: "十尾殘骸", maxHp: 360, stressAura: 13, regen: 12, intents: [{ kind: "cleave", label: "尾獸玉餘波", amount: 23, targetMode: "all" }, { kind: "attack", label: "查克拉根貫穿", amount: 42, targetMode: "front" }, { kind: "regen", label: "神樹汲取", amount: 28, block: 12 }, { kind: "stress", label: "十尾咆哮", amount: 21, targetMode: "all" }] },
    { id: "susanoo-guardian", name: "完全體須佐能乎殘影", maxHp: 440, stressAura: 15, intents: [{ kind: "attack", label: "雷刃斬落", amount: 48, targetMode: "front" }, { kind: "cleave", label: "紫電劍壓", amount: 24, targetMode: "all" }, { kind: "guard", label: "須佐骨甲", amount: 48 }, { kind: "stress", label: "因陀羅威壓", amount: 22, targetMode: "all" }] },
    { id: "final-valley-sasuke", name: "終末之谷佐助", maxHp: 720, stressAura: 19, intents: [{ kind: "attack", label: "千鳥突刺", amount: 58, targetMode: "random" }, { kind: "cleave", label: "須佐雷光", amount: 29, targetMode: "all" }, { kind: "guard", label: "輪迴眼預判", amount: 58 }, { kind: "stress", label: "決裂宣言", amount: 27, targetMode: "all" }], phaseTwo: { name: "因陀羅須佐能乎", maxHp: 560, stressAura: 23, intents: [{ kind: "cleave", label: "因陀羅之矢", amount: 36, targetMode: "all" }, { kind: "attack", label: "天手力換位", amount: 68, targetMode: "random" }, { kind: "guard", label: "完全體防壁", amount: 64 }, { kind: "stress", label: "宿命終局", amount: 32, targetMode: "all" }] } },
    { id: "hollow-echo-swarm", name: "虛圈殘響群", maxHp: 180, stressAura: 10, intents: [{ kind: "cleave", label: "虛閃亂射", amount: 17, targetMode: "all" }, { kind: "attack", label: "骨爪撲殺", amount: 31, targetMode: "random" }, { kind: "stress", label: "假面尖嘯", amount: 16, targetMode: "all" }] },
    { id: "arrancar-warrior", name: "破面刀兵", maxHp: 252, stressAura: 12, intents: [{ kind: "attack", label: "響轉斬擊", amount: 38, targetMode: "front" }, { kind: "cleave", label: "王虛閃光", amount: 20, targetMode: "all" }, { kind: "guard", label: "鋼皮防禦", amount: 36 }] },
    { id: "hogyoku-aizen", name: "崩玉藍染", maxHp: 480, stressAura: 16, regen: 18, intents: [{ kind: "stress", label: "鏡花水月", amount: 24, targetMode: "all" }, { kind: "attack", label: "靈壓壓潰", amount: 50, targetMode: "random" }, { kind: "regen", label: "崩玉再構", amount: 38, block: 18 }, { kind: "cleave", label: "黑棺詠唱", amount: 26, targetMode: "all" }] },
    { id: "transcendent-aizen", name: "超越者藍染", maxHp: 780, stressAura: 21, regen: 20, intents: [{ kind: "cleave", label: "崩玉光翼", amount: 32, targetMode: "all" }, { kind: "attack", label: "完全催眠處刑", amount: 64, targetMode: "front" }, { kind: "stress", label: "靈壓斷層", amount: 31, targetMode: "all" }, { kind: "regen", label: "超速進化", amount: 52, block: 24 }], phaseTwo: { name: "超越者藍染 最終融合", maxHp: 620, stressAura: 25, regen: 28, intents: [{ kind: "cleave", label: "終局靈壓爆裂", amount: 39, targetMode: "all" }, { kind: "attack", label: "黑棺終式", amount: 72, targetMode: "random" }, { kind: "stress", label: "世界錯位", amount: 36, targetMode: "all" }, { kind: "regen", label: "崩玉完全適應", amount: 60, block: 28 }] } },
    { id: "yoshiwara-ronin", name: "吉原浪人打手", maxHp: 160, stressAura: 10, intents: [{ kind: "attack", label: "暗巷斬擊", amount: 28, targetMode: "front" }, { kind: "cleave", label: "巷戰包圍", amount: 15, targetMode: "all" }, { kind: "guard", label: "燈籠街防線", amount: 22 }] },
    { id: "hyakka-turncoat", name: "百華叛忍", maxHp: 138, stressAura: 11, intents: [{ kind: "attack", label: "苦無急射", amount: 30, targetMode: "random" }, { kind: "stress", label: "煙霧割裂", amount: 16, targetMode: "all" }, { kind: "guard", label: "屋簷翻身", amount: 18 }] },
    { id: "yato-raider", name: "夜兔傭兵", maxHp: 210, stressAura: 13, intents: [{ kind: "attack", label: "怪力踏碎", amount: 38, targetMode: "front" }, { kind: "cleave", label: "傘砲掃射", amount: 20, targetMode: "all" }, { kind: "guard", label: "戰傘格擋", amount: 30 }] },
    { id: "abuto-yato", name: "阿伏兔", maxHp: 420, stressAura: 15, intents: [{ kind: "attack", label: "夜兔老兵拳", amount: 48, targetMode: "front" }, { kind: "guard", label: "老練防守", amount: 46 }, { kind: "stress", label: "戰場勸告", amount: 22, targetMode: "all" }, { kind: "cleave", label: "傘刃回掃", amount: 24, targetMode: "all" }] },
    { id: "kamui-yato", name: "神威", maxHp: 520, stressAura: 18, intents: [{ kind: "attack", label: "夜兔笑顏突擊", amount: 56, targetMode: "random" }, { kind: "cleave", label: "兄妹戰場餘波", amount: 28, targetMode: "all" }, { kind: "stress", label: "戰鬥狂邀請", amount: 27, targetMode: "all" }, { kind: "guard", label: "本能卸力", amount: 48 }] },
    { id: "hosen-night-king", name: "鳳仙 夜王", maxHp: 720, stressAura: 21, regen: 16, intents: [{ kind: "cleave", label: "夜王掌壓", amount: 31, targetMode: "all" }, { kind: "attack", label: "太陽下的殺意", amount: 62, targetMode: "front" }, { kind: "stress", label: "吉原支配", amount: 30, targetMode: "all" }, { kind: "regen", label: "夜兔霸氣", amount: 44, block: 20 }], phaseTwo: { name: "鳳仙 日輪下的夜王", maxHp: 520, stressAura: 24, regen: 22, intents: [{ kind: "cleave", label: "燃燒屋簷崩落", amount: 36, targetMode: "all" }, { kind: "attack", label: "夜王最後一拳", amount: 70, targetMode: "random" }, { kind: "stress", label: "陽光刺眼", amount: 34, targetMode: "all" }, { kind: "regen", label: "夜兔不倒", amount: 54, block: 24 }] } },
    { id: "naraku-assassin", name: "奈落暗殺者", maxHp: 175, stressAura: 12, intents: [{ kind: "attack", label: "暗殺短刃", amount: 34, targetMode: "random" }, { kind: "stress", label: "處刑密令", amount: 18, targetMode: "all" }, { kind: "guard", label: "黑衣潛伏", amount: 24 }] },
    { id: "liberation-army", name: "解放軍突擊兵", maxHp: 190, stressAura: 12, intents: [{ kind: "cleave", label: "艦砲掃街", amount: 18, targetMode: "all" }, { kind: "attack", label: "外星步兵刺突", amount: 32, targetMode: "front" }, { kind: "guard", label: "裝甲盾列", amount: 26 }] },
    { id: "altana-core-guard", name: "阿爾塔納核心守衛", maxHp: 260, stressAura: 15, regen: 12, intents: [{ kind: "regen", label: "阿爾塔納回流", amount: 28, block: 16 }, { kind: "cleave", label: "能量震盪", amount: 22, targetMode: "all" }, { kind: "stress", label: "核心共鳴", amount: 24, targetMode: "all" }] },
    { id: "utsuro-shadow", name: "虛之影", maxHp: 500, stressAura: 18, regen: 18, intents: [{ kind: "attack", label: "不死劍影", amount: 54, targetMode: "random" }, { kind: "cleave", label: "松陽殘響", amount: 28, targetMode: "all" }, { kind: "regen", label: "阿爾塔納再生", amount: 42, block: 18 }, { kind: "stress", label: "永劫空洞", amount: 28, targetMode: "all" }] },
    { id: "utsuro-final", name: "虛 最終不死身", maxHp: 820, stressAura: 23, regen: 24, intents: [{ kind: "cleave", label: "終幕阿爾塔納爆裂", amount: 36, targetMode: "all" }, { kind: "attack", label: "不死斬首", amount: 72, targetMode: "front" }, { kind: "stress", label: "老師的空洞", amount: 36, targetMode: "all" }, { kind: "regen", label: "不死身重構", amount: 62, block: 28 }], phaseTwo: { name: "虛 最終的松陽殘光", maxHp: 640, stressAura: 27, regen: 30, intents: [{ kind: "cleave", label: "江戶終局斬波", amount: 42, targetMode: "all" }, { kind: "attack", label: "永劫一刀", amount: 82, targetMode: "random" }, { kind: "stress", label: "離別之名", amount: 40, targetMode: "all" }, { kind: "regen", label: "阿爾塔納不滅", amount: 70, block: 32 }] } },
    { id: "chitauri-scout", name: "齊塔瑞突擊兵", maxHp: 164, stressAura: 10, intents: [{ kind: "attack", label: "能量矛刺突", amount: 30, targetMode: "front" }, { kind: "cleave", label: "滑翔艇掃射", amount: 16, targetMode: "all" }, { kind: "guard", label: "外骨骼護甲", amount: 22 }] },
    { id: "chitauri-gunner", name: "齊塔瑞重火槍兵", maxHp: 190, stressAura: 11, intents: [{ kind: "cleave", label: "等離子連射", amount: 19, targetMode: "all" }, { kind: "attack", label: "高塔狙擊", amount: 34, targetMode: "random" }, { kind: "guard", label: "街車掩體", amount: 26 }] },
    { id: "chitauri-captain", name: "齊塔瑞指揮官", maxHp: 260, stressAura: 14, intents: [{ kind: "stress", label: "蜂群戰術指令", amount: 20, targetMode: "all" }, { kind: "cleave", label: "空艇交叉火力", amount: 22, targetMode: "all" }, { kind: "guard", label: "傳送門護衛", amount: 38 }] },
    { id: "chitauri-leviathan", name: "齊塔瑞利維坦巨獸", maxHp: 520, stressAura: 17, intents: [{ kind: "cleave", label: "巨獸街區碾壓", amount: 28, targetMode: "all" }, { kind: "attack", label: "鋼牙咬合", amount: 58, targetMode: "front" }, { kind: "stress", label: "天空崩落陰影", amount: 26, targetMode: "all" }, { kind: "guard", label: "生體裝甲", amount: 54 }] },
    { id: "loki-scepter", name: "洛基與心靈權杖", maxHp: 560, stressAura: 18, regen: 10, intents: [{ kind: "stress", label: "權杖幻惑", amount: 27, targetMode: "all" }, { kind: "attack", label: "詭計突刺", amount: 56, targetMode: "random" }, { kind: "guard", label: "幻影替身", amount: 48 }, { kind: "cleave", label: "權杖能量弧", amount: 26, targetMode: "all" }] },
    { id: "tesseract-portal-core", name: "宇宙魔方傳送門核心", maxHp: 780, stressAura: 22, regen: 22, intents: [{ kind: "regen", label: "魔方能量回流", amount: 52, block: 24 }, { kind: "cleave", label: "傳送門能量雨", amount: 34, targetMode: "all" }, { kind: "stress", label: "外星艦隊壓境", amount: 34, targetMode: "all" }, { kind: "attack", label: "光柱切割", amount: 68, targetMode: "random" }], phaseTwo: { name: "宇宙魔方核心 過載", maxHp: 640, stressAura: 26, regen: 30, intents: [{ kind: "cleave", label: "紐約上空裂縫", amount: 40, targetMode: "all" }, { kind: "attack", label: "魔方光束穿刺", amount: 78, targetMode: "front" }, { kind: "stress", label: "艦隊全面降臨", amount: 40, targetMode: "all" }, { kind: "regen", label: "核心自我穩定", amount: 68, block: 32 }] } },
    { id: "lexcorp-mercenary", name: "LexCorp傭兵", maxHp: 176, stressAura: 10, intents: [{ kind: "attack", label: "戰術步槍點射", amount: 30, targetMode: "random" }, { kind: "cleave", label: "黑箱火力壓制", amount: 16, targetMode: "all" }, { kind: "guard", label: "企業裝甲掩護", amount: 24 }] },
    { id: "kryptonite-militia", name: "氪石武裝小隊", maxHp: 210, stressAura: 12, intents: [{ kind: "stress", label: "氪石輻射封鎖", amount: 18, targetMode: "all" }, { kind: "attack", label: "氪石彈頭", amount: 36, targetMode: "front" }, { kind: "guard", label: "鉛箱防護", amount: 30 }] },
    { id: "armored-batman-duel", name: "重裝蝙蝠俠對決", maxHp: 440, stressAura: 15, intents: [{ kind: "attack", label: "動力拳套重擊", amount: 48, targetMode: "front" }, { kind: "stress", label: "恐懼聲納", amount: 22, targetMode: "all" }, { kind: "guard", label: "重甲卸力", amount: 48 }, { kind: "cleave", label: "氪石煙霧爆破", amount: 22, targetMode: "all" }] },
    { id: "lex-luthor-genesis", name: "路瑟創生艙", maxHp: 520, stressAura: 18, regen: 14, intents: [{ kind: "regen", label: "創生液回流", amount: 36, block: 16 }, { kind: "stress", label: "操控證據鏈", amount: 26, targetMode: "all" }, { kind: "cleave", label: "外星資料脈衝", amount: 25, targetMode: "all" }, { kind: "guard", label: "實驗艙封鎖", amount: 50 }] },
    { id: "doomsday-abomination", name: "毀滅日", maxHp: 840, stressAura: 24, regen: 24, intents: [{ kind: "cleave", label: "毀滅日熱爆", amount: 38, targetMode: "all" }, { kind: "attack", label: "骨刺重擊", amount: 76, targetMode: "front" }, { kind: "stress", label: "末日咆哮", amount: 38, targetMode: "all" }, { kind: "regen", label: "氪星異變再生", amount: 62, block: 28 }], phaseTwo: { name: "毀滅日 進化形態", maxHp: 680, stressAura: 28, regen: 32, intents: [{ kind: "cleave", label: "核火能量爆裂", amount: 46, targetMode: "all" }, { kind: "attack", label: "骨刺處刑", amount: 88, targetMode: "random" }, { kind: "stress", label: "城市末日倒數", amount: 42, targetMode: "all" }, { kind: "regen", label: "越戰越強", amount: 76, block: 34 }] } },
    { id: "red-grave-demon", name: "紅墓市惡魔群", maxHp: 150, stressAura: 9, intents: [{ kind: "cleave", label: "街區撲殺", amount: 15, targetMode: "all" }, { kind: "attack", label: "魔爪撕裂", amount: 28, targetMode: "front" }, { kind: "guard", label: "血霧聚攏", amount: 24 }] },
    { id: "empusa-swarm", name: "Empusa蟲群", maxHp: 128, stressAura: 8, regen: 6, intents: [{ kind: "attack", label: "吸血撲咬", amount: 24, targetMode: "random" }, { kind: "stress", label: "蟲潮尖嘯", amount: 15, targetMode: "all" }, { kind: "regen", label: "吞食回血", amount: 20, block: 8 }] },
    { id: "riot-demon", name: "Riot裂甲惡魔", maxHp: 190, stressAura: 10, intents: [{ kind: "attack", label: "裂甲突進", amount: 34, targetMode: "front" }, { kind: "cleave", label: "尾刃連斬", amount: 18, targetMode: "all" }, { kind: "guard", label: "硬殼翻滾", amount: 30 }] },
    { id: "qiliphoth-root", name: "Qliphoth魔樹根脈", maxHp: 220, stressAura: 11, regen: 10, intents: [{ kind: "stress", label: "血脈汲取", amount: 18, targetMode: "all" }, { kind: "cleave", label: "根鬚絞殺", amount: 19, targetMode: "all" }, { kind: "regen", label: "魔樹再生", amount: 30, block: 14 }] },
    { id: "proto-angelo", name: "Proto Angelo騎士", maxHp: 430, stressAura: 14, intents: [{ kind: "attack", label: "魔劍裁斷", amount: 46, targetMode: "front" }, { kind: "guard", label: "騎士格擋", amount: 44 }, { kind: "cleave", label: "劍陣橫掃", amount: 23, targetMode: "all" }, { kind: "stress", label: "魔甲威壓", amount: 20, targetMode: "all" }] },
    { id: "urizen-crystal", name: "Urizen魔王水晶座", maxHp: 760, stressAura: 18, regen: 18, intents: [{ kind: "guard", label: "水晶王座", amount: 60 }, { kind: "cleave", label: "魔樹血潮", amount: 28, targetMode: "all" }, { kind: "attack", label: "王座重擊", amount: 54, targetMode: "front" }, { kind: "stress", label: "魔王壓迫", amount: 26, targetMode: "all" }], phaseTwo: { name: "Urizen魔王 第二階段", maxHp: 620, stressAura: 22, regen: 24, intents: [{ kind: "cleave", label: "王座崩解衝擊", amount: 34, targetMode: "all" }, { kind: "attack", label: "魔王處刑", amount: 64, targetMode: "random" }, { kind: "stress", label: "Qliphoth核心共鳴", amount: 30, targetMode: "all" }, { kind: "regen", label: "魔樹果實再生", amount: 50, block: 26 }] } },
    { id: "fd-premonition-shard", name: "預感碎片", maxHp: 150, stressAura: 11, intents: [{ kind: "stress", label: "死亡閃回", amount: 17, targetMode: "all" }, { kind: "attack", label: "錯位玻璃", amount: 30, targetMode: "random" }, { kind: "guard", label: "因果延遲", amount: 22 }] },
    { id: "fd-chain-accident", name: "連鎖事故", maxHp: 230, stressAura: 13, intents: [{ kind: "cleave", label: "碎片連環爆", amount: 20, targetMode: "all" }, { kind: "attack", label: "鋼索絞殺", amount: 38, targetMode: "front" }, { kind: "stress", label: "逃不掉的順序", amount: 20, targetMode: "all" }, { kind: "guard", label: "事故重排", amount: 30 }] },
    { id: "fd-design-core", name: "死亡設計核心", maxHp: 520, stressAura: 18, regen: 14, intents: [{ kind: "regen", label: "死線校正", amount: 38, block: 18 }, { kind: "cleave", label: "環境殺局", amount: 27, targetMode: "all" }, { kind: "attack", label: "命定墜落", amount: 56, targetMode: "random" }, { kind: "stress", label: "下一個名字", amount: 29, targetMode: "all" }] },
    { id: "fd-death-shadow", name: "死神陰影", maxHp: 780, stressAura: 24, regen: 24, intents: [{ kind: "stress", label: "死亡名單", amount: 36, targetMode: "all" }, { kind: "cleave", label: "全域意外", amount: 38, targetMode: "all" }, { kind: "attack", label: "抹除倖存者", amount: 76, targetMode: "front" }, { kind: "regen", label: "順序復位", amount: 62, block: 28 }], phaseTwo: { name: "死神陰影 終局設計", maxHp: 620, stressAura: 28, regen: 30, intents: [{ kind: "cleave", label: "機率坍縮", amount: 44, targetMode: "all" }, { kind: "attack", label: "無聲處刑", amount: 86, targetMode: "random" }, { kind: "stress", label: "死亡無處不在", amount: 42, targetMode: "all" }, { kind: "regen", label: "命運閉環", amount: 72, block: 34 }] } },
    { id: "jy-mongol-vanguard", name: "蒙古鐵騎前鋒", maxHp: 180, stressAura: 10, intents: [{ kind: "cleave", label: "鐵騎衝陣", amount: 18, targetMode: "all" }, { kind: "attack", label: "長槊破門", amount: 34, targetMode: "front" }, { kind: "guard", label: "盾陣壓城", amount: 26 }] },
    { id: "jy-poison-cultist", name: "星宿毒徒", maxHp: 158, stressAura: 12, intents: [{ kind: "stress", label: "毒功嘲弄", amount: 18, targetMode: "all" }, { kind: "attack", label: "化功毒掌", amount: 31, targetMode: "random" }, { kind: "guard", label: "毒霧護身", amount: 22 }] },
    { id: "jy-beggar-staff-line", name: "丐幫棍陣", maxHp: 220, stressAura: 11, intents: [{ kind: "cleave", label: "打狗棒陣", amount: 19, targetMode: "all" }, { kind: "attack", label: "伏虎截脈", amount: 36, targetMode: "front" }, { kind: "guard", label: "八方呼應", amount: 32 }] },
    { id: "jy-tomb-sword-shadow", name: "古墓劍影", maxHp: 270, stressAura: 14, intents: [{ kind: "attack", label: "玉女素心劍", amount: 42, targetMode: "random" }, { kind: "cleave", label: "雙劍合璧", amount: 22, targetMode: "all" }, { kind: "guard", label: "寒玉床息", amount: 36 }, { kind: "stress", label: "斷腸回聲", amount: 22, targetMode: "all" }] },
    { id: "jy-five-absolute-avatar", name: "五絕論劍投影", maxHp: 560, stressAura: 18, intents: [{ kind: "cleave", label: "東邪西毒南帝北丐", amount: 30, targetMode: "all" }, { kind: "attack", label: "一陽指破脈", amount: 58, targetMode: "front" }, { kind: "guard", label: "九陰護體", amount: 54 }, { kind: "stress", label: "宗師威壓", amount: 30, targetMode: "all" }] },
    { id: "jy-mount-hua-master", name: "華山劍意核心", maxHp: 820, stressAura: 23, regen: 18, intents: [{ kind: "attack", label: "獨孤破式", amount: 72, targetMode: "random" }, { kind: "cleave", label: "六脈劍氣縱橫", amount: 36, targetMode: "all" }, { kind: "stress", label: "天下第一之名", amount: 36, targetMode: "all" }, { kind: "regen", label: "真氣回環", amount: 54, block: 24 }], phaseTwo: { name: "華山劍意 無招勝有招", maxHp: 660, stressAura: 27, regen: 24, intents: [{ kind: "cleave", label: "萬劍歸宗", amount: 42, targetMode: "all" }, { kind: "attack", label: "玄鐵重劍壓頂", amount: 84, targetMode: "front" }, { kind: "stress", label: "武林氣運倒卷", amount: 40, targetMode: "all" }, { kind: "regen", label: "先天真氣", amount: 66, block: 30 }] } },
    { id: "pr-kaiju-spawn", name: "裂隙幼獸群", maxHp: 185, stressAura: 11, intents: [{ kind: "cleave", label: "酸液撲擊", amount: 19, targetMode: "all" }, { kind: "attack", label: "甲爪穿刺", amount: 34, targetMode: "random" }, { kind: "guard", label: "外骨骼蜷縮", amount: 26 }] },
    { id: "pr-knifehead", name: "刀鋒頭怪獸", maxHp: 320, stressAura: 14, intents: [{ kind: "attack", label: "頭刃撞擊", amount: 48, targetMode: "front" }, { kind: "cleave", label: "港口掀翻", amount: 24, targetMode: "all" }, { kind: "guard", label: "厚甲壓進", amount: 38 }] },
    { id: "pr-leatherback", name: "棱背怪獸", maxHp: 440, stressAura: 16, intents: [{ kind: "cleave", label: "電磁脈衝", amount: 27, targetMode: "all" }, { kind: "stress", label: "機甲斷訊", amount: 26, targetMode: "all" }, { kind: "guard", label: "厚背甲殼", amount: 46 }, { kind: "attack", label: "巨臂碾壓", amount: 56, targetMode: "front" }] },
    { id: "pr-otachi", name: "尾立鼠怪獸", maxHp: 560, stressAura: 18, intents: [{ kind: "attack", label: "酸液噴吐", amount: 58, targetMode: "random" }, { kind: "cleave", label: "翼膜俯衝", amount: 30, targetMode: "all" }, { kind: "stress", label: "高空拖拽", amount: 30, targetMode: "all" }, { kind: "guard", label: "尾刃盤繞", amount: 50 }] },
    { id: "pr-slattern", name: "毒婦裂隙巨獸", maxHp: 900, stressAura: 26, regen: 20, intents: [{ kind: "cleave", label: "三冠巨獸衝擊", amount: 42, targetMode: "all" }, { kind: "attack", label: "深海處刑", amount: 82, targetMode: "front" }, { kind: "stress", label: "裂隙召喚", amount: 42, targetMode: "all" }, { kind: "regen", label: "怪獸群護衛", amount: 64, block: 30 }], phaseTwo: { name: "毒婦巨獸 裂隙過載", maxHp: 720, stressAura: 30, regen: 28, intents: [{ kind: "cleave", label: "核爆前衝鋒", amount: 48, targetMode: "all" }, { kind: "attack", label: "深海尾刃貫穿", amount: 92, targetMode: "random" }, { kind: "stress", label: "太平洋裂開", amount: 46, targetMode: "all" }, { kind: "regen", label: "裂隙再生", amount: 76, block: 34 }] } },
    { id: "fr-war-boy-raiders", name: "戰爭男孩車隊", maxHp: 175, stressAura: 11, intents: [{ kind: "attack", label: "引擎矛刺", amount: 32, targetMode: "front" }, { kind: "cleave", label: "車隊掃射", amount: 18, targetMode: "all" }, { kind: "guard", label: "鋼板車門", amount: 24 }] },
    { id: "fr-buzzard-spike-cars", name: "尖刺車獵團", maxHp: 210, stressAura: 12, intents: [{ kind: "cleave", label: "尖刺夾擊", amount: 20, targetMode: "all" }, { kind: "attack", label: "鋸輪切入", amount: 38, targetMode: "random" }, { kind: "guard", label: "廢鐵裝甲", amount: 30 }] },
    { id: "fr-polecat-boarders", name: "撐杆跳車兵", maxHp: 250, stressAura: 14, intents: [{ kind: "attack", label: "空中登車", amount: 42, targetMode: "random" }, { kind: "cleave", label: "撐杆掃落", amount: 22, targetMode: "all" }, { kind: "stress", label: "引擎咆哮", amount: 21, targetMode: "all" }, { kind: "guard", label: "高桿迴避", amount: 34 }] },
    { id: "fr-bullet-farmer", name: "子彈農場領主", maxHp: 520, stressAura: 18, intents: [{ kind: "cleave", label: "雙機槍盲射", amount: 30, targetMode: "all" }, { kind: "attack", label: "重彈點名", amount: 60, targetMode: "random" }, { kind: "stress", label: "火線壓迫", amount: 30, targetMode: "all" }, { kind: "guard", label: "彈藥車掩體", amount: 52 }] },
    { id: "fr-immortan-joe-war-party", name: "不死老喬戰團", maxHp: 860, stressAura: 25, regen: 18, intents: [{ kind: "cleave", label: "狂信車隊碾壓", amount: 40, targetMode: "all" }, { kind: "attack", label: "呼吸面具處刑", amount: 80, targetMode: "front" }, { kind: "stress", label: "見證我的恐懼", amount: 40, targetMode: "all" }, { kind: "regen", label: "狂熱護衛補位", amount: 58, block: 28 }], phaseTwo: { name: "不死老喬 最後車陣", maxHp: 680, stressAura: 29, regen: 26, intents: [{ kind: "cleave", label: "峽谷回頭路", amount: 46, targetMode: "all" }, { kind: "attack", label: "車頭撞殺", amount: 90, targetMode: "random" }, { kind: "stress", label: "荒原膜拜", amount: 44, targetMode: "all" }, { kind: "regen", label: "戰爭男孩替死", amount: 70, block: 32 }] } },
    { id: "re6-zombie-horde", name: "Tall Oaks喪屍潮", maxHp: 190, stressAura: 10, intents: [{ kind: "cleave", label: "街區撲咬", amount: 16, targetMode: "all" }, { kind: "attack", label: "群屍壓倒", amount: 30, targetMode: "front" }, { kind: "stress", label: "城市尖叫", amount: 17, targetMode: "all" }] },
    { id: "re6-javo-rifle-squad", name: "J'avo步槍小隊", maxHp: 220, stressAura: 12, regen: 8, intents: [{ kind: "attack", label: "突擊步槍點射", amount: 34, targetMode: "random" }, { kind: "cleave", label: "交叉火線", amount: 18, targetMode: "all" }, { kind: "regen", label: "肢體變異再生", amount: 28, block: 12 }] },
    { id: "re6-bloodshot-pack", name: "Bloodshot暴走體", maxHp: 180, stressAura: 11, intents: [{ kind: "attack", label: "骨爪撲殺", amount: 36, targetMode: "front" }, { kind: "cleave", label: "血肉撕裂", amount: 18, targetMode: "all" }, { kind: "guard", label: "血肉硬化", amount: 24 }] },
    { id: "re6-napad-brute", name: "Napad重甲變異體", maxHp: 340, stressAura: 14, intents: [{ kind: "attack", label: "重甲撞擊", amount: 48, targetMode: "front" }, { kind: "cleave", label: "硬殼震地", amount: 22, targetMode: "all" }, { kind: "guard", label: "角質裝甲", amount: 44 }] },
    { id: "re6-strelats-screecher", name: "Strelats尖嘯變異體", maxHp: 260, stressAura: 15, intents: [{ kind: "stress", label: "高頻尖嘯", amount: 24, targetMode: "all" }, { kind: "attack", label: "舌刺突襲", amount: 42, targetMode: "random" }, { kind: "guard", label: "伏地閃避", amount: 30 }] },
    { id: "re6-ustanak-capture", name: "Ustanak追獵者", maxHp: 560, stressAura: 18, regen: 12, intents: [{ kind: "attack", label: "機械臂捕獲", amount: 60, targetMode: "front" }, { kind: "cleave", label: "鐵爪橫掃", amount: 28, targetMode: "all" }, { kind: "stress", label: "追獵壓迫", amount: 28, targetMode: "all" }, { kind: "regen", label: "戰術裝甲補位", amount: 42, block: 20 }] },
    { id: "re6-haos-chrysalis", name: "Haos蛹化核心", maxHp: 420, stressAura: 16, regen: 20, intents: [{ kind: "regen", label: "蛹殼自我修復", amount: 44, block: 24 }, { kind: "stress", label: "全球感染倒數", amount: 26, targetMode: "all" }, { kind: "cleave", label: "觸鬚甩擊", amount: 24, targetMode: "all" }] },
    { id: "re6-iluzija-serpent", name: "Iluzija隱形巨蛇", maxHp: 460, stressAura: 17, intents: [{ kind: "attack", label: "隱形吞咬", amount: 56, targetMode: "random" }, { kind: "stress", label: "熱感消失", amount: 25, targetMode: "all" }, { kind: "guard", label: "光學隱匿", amount: 46 }] },
    { id: "re6-simmons-dinosaur", name: "Derek Simmons恐龍變異", maxHp: 680, stressAura: 21, regen: 18, intents: [{ kind: "cleave", label: "骨架列車衝撞", amount: 34, targetMode: "all" }, { kind: "attack", label: "恐龍咬殺", amount: 70, targetMode: "front" }, { kind: "stress", label: "陰謀崩壞", amount: 33, targetMode: "all" }, { kind: "regen", label: "C病毒重組", amount: 56, block: 24 }] },
    { id: "re6-haos-final-core", name: "Haos終局孵化體", maxHp: 900, stressAura: 26, regen: 26, intents: [{ kind: "cleave", label: "海底基地崩裂", amount: 42, targetMode: "all" }, { kind: "attack", label: "終局觸手處刑", amount: 84, targetMode: "front" }, { kind: "stress", label: "全球C病毒擴散", amount: 42, targetMode: "all" }, { kind: "regen", label: "完全孵化再生", amount: 70, block: 32 }], phaseTwo: { name: "Haos 完全孵化", maxHp: 720, stressAura: 30, regen: 34, intents: [{ kind: "cleave", label: "深海末日爆裂", amount: 50, targetMode: "all" }, { kind: "attack", label: "感染核心貫穿", amount: 96, targetMode: "random" }, { kind: "stress", label: "世界感染線", amount: 48, targetMode: "all" }, { kind: "regen", label: "C病毒完全適應", amount: 82, block: 38 }] } },
    { id: "er-starscourge-radahn", name: "碎星將軍拉塔恩", maxHp: 940, stressAura: 28, intents: [{ kind: "cleave", label: "重力箭雨", amount: 44, targetMode: "all" }, { kind: "attack", label: "雙刀碎星斬", amount: 90, targetMode: "front" }, { kind: "guard", label: "重力鎧甲", amount: 70 }, { kind: "stress", label: "戰祭咆哮", amount: 44, targetMode: "all" }], phaseTwo: { name: "拉塔恩 隕星再臨", maxHp: 760, stressAura: 32, intents: [{ kind: "cleave", label: "隕星墜落", amount: 54, targetMode: "all" }, { kind: "attack", label: "星砕衝鋒", amount: 104, targetMode: "random" }, { kind: "guard", label: "重力場壓縮", amount: 82 }, { kind: "stress", label: "赤獅軍戰吼", amount: 50, targetMode: "all" }] } },
    { id: "er-morgott-omen-king", name: "惡兆王蒙葛特", maxHp: 900, stressAura: 27, intents: [{ kind: "attack", label: "咒劍突刺", amount: 86, targetMode: "random" }, { kind: "cleave", label: "黃金幻刃雨", amount: 42, targetMode: "all" }, { kind: "guard", label: "王城封印", amount: 68 }, { kind: "stress", label: "惡兆審判", amount: 42, targetMode: "all" }], phaseTwo: { name: "蒙葛特 王血詛咒", maxHp: 720, stressAura: 31, intents: [{ kind: "cleave", label: "咒血爆散", amount: 50, targetMode: "all" }, { kind: "attack", label: "聖槍處刑", amount: 100, targetMode: "front" }, { kind: "stress", label: "黃金樹拒絕", amount: 48, targetMode: "all" }, { kind: "guard", label: "王城最後門扉", amount: 78 }] } },
    { id: "er-fire-giant", name: "火焰巨人", maxHp: 1120, stressAura: 30, regen: 12, intents: [{ kind: "cleave", label: "雪原巨盾碾壓", amount: 48, targetMode: "all" }, { kind: "attack", label: "巨腳踩碎", amount: 98, targetMode: "front" }, { kind: "stress", label: "火山爐心甦醒", amount: 46, targetMode: "all" }, { kind: "regen", label: "巨人火焰護身", amount: 50, block: 36 }], phaseTwo: { name: "火焰巨人 獨眼爐心", maxHp: 880, stressAura: 34, regen: 18, intents: [{ kind: "cleave", label: "滾火吞原", amount: 58, targetMode: "all" }, { kind: "attack", label: "爐心火掌", amount: 112, targetMode: "random" }, { kind: "stress", label: "禁忌火焰", amount: 54, targetMode: "all" }, { kind: "regen", label: "燃燒血肉", amount: 62, block: 42 }] } },
    { id: "er-godskin-duo", name: "神皮雙人組", maxHp: 980, stressAura: 29, regen: 20, intents: [{ kind: "cleave", label: "黑焰雙刃輪舞", amount: 46, targetMode: "all" }, { kind: "attack", label: "神皮縫針處刑", amount: 92, targetMode: "random" }, { kind: "regen", label: "神皮輪替復生", amount: 68, block: 34 }, { kind: "stress", label: "狩神禱詞", amount: 44, targetMode: "all" }], phaseTwo: { name: "神皮雙人組 復生輪迴", maxHp: 760, stressAura: 33, regen: 28, intents: [{ kind: "cleave", label: "黑焰輪鋸", amount: 55, targetMode: "all" }, { kind: "attack", label: "使徒伸展斬", amount: 106, targetMode: "front" }, { kind: "regen", label: "神皮再縫合", amount: 78, block: 40 }, { kind: "stress", label: "神皮合唱", amount: 50, targetMode: "all" }] } },
    { id: "er-mohg-lord-of-blood", name: "鮮血君王蒙格", maxHp: 1020, stressAura: 31, regen: 18, intents: [{ kind: "cleave", label: "血焰灑落", amount: 50, targetMode: "all" }, { kind: "attack", label: "三叉戟穿心", amount: 98, targetMode: "random" }, { kind: "stress", label: "尼希爾血咒", amount: 52, targetMode: "all" }, { kind: "regen", label: "鮮血王朝祭壇", amount: 60, block: 36 }], phaseTwo: { name: "蒙格 血翼展開", maxHp: 820, stressAura: 36, regen: 26, intents: [{ kind: "cleave", label: "血翼爆燃", amount: 62, targetMode: "all" }, { kind: "attack", label: "王朝處刑", amount: 116, targetMode: "front" }, { kind: "stress", label: "鮮血倒數", amount: 58, targetMode: "all" }, { kind: "regen", label: "血池重生", amount: 72, block: 42 }] } },
    { id: "er-dragonlord-placidusax", name: "龍王普拉頓桑克斯", maxHp: 1100, stressAura: 32, regen: 16, intents: [{ kind: "cleave", label: "古龍雷暴", amount: 54, targetMode: "all" }, { kind: "attack", label: "時空龍爪", amount: 104, targetMode: "random" }, { kind: "guard", label: "龍王時停", amount: 74 }, { kind: "stress", label: "風暴中心", amount: 50, targetMode: "all" }], phaseTwo: { name: "普拉頓桑克斯 時空裂身", maxHp: 860, stressAura: 37, regen: 24, intents: [{ kind: "cleave", label: "黃金雷雲化身", amount: 66, targetMode: "all" }, { kind: "attack", label: "雙首龍息", amount: 120, targetMode: "front" }, { kind: "stress", label: "古王降臨", amount: 60, targetMode: "all" }, { kind: "regen", label: "時空回捲", amount: 70, block: 44 }] } },
    { id: "er-maliketh-black-blade", name: "黑劍瑪利喀斯", maxHp: 980, stressAura: 33, intents: [{ kind: "attack", label: "獸爪裂地", amount: 96, targetMode: "random" }, { kind: "cleave", label: "岩石彈幕", amount: 48, targetMode: "all" }, { kind: "guard", label: "野獸祭司披風", amount: 66 }, { kind: "stress", label: "死亡盧恩封存", amount: 52, targetMode: "all" }], phaseTwo: { name: "瑪利喀斯 命定之死", maxHp: 820, stressAura: 38, regen: 12, intents: [{ kind: "cleave", label: "黑劍死亡波", amount: 66, targetMode: "all" }, { kind: "attack", label: "空翻黑刃處刑", amount: 124, targetMode: "front" }, { kind: "stress", label: "命定之死釋放", amount: 62, targetMode: "all" }, { kind: "regen", label: "黑焰殘痕", amount: 54, block: 34 }] } },
    { id: "er-malenia-blade-miquella", name: "米凱拉的鋒刃瑪蓮妮亞", maxHp: 1040, stressAura: 35, regen: 30, intents: [{ kind: "attack", label: "水鳥亂舞點名", amount: 112, targetMode: "random" }, { kind: "cleave", label: "義手刀連舞", amount: 56, targetMode: "all" }, { kind: "regen", label: "命中吸血再生", amount: 74, block: 26 }, { kind: "stress", label: "從未敗北", amount: 56, targetMode: "all" }], phaseTwo: { name: "腐敗女神瑪蓮妮亞", maxHp: 900, stressAura: 41, regen: 38, intents: [{ kind: "cleave", label: "猩紅艾奧尼亞盛放", amount: 72, targetMode: "all" }, { kind: "attack", label: "腐敗幻影連斬", amount: 132, targetMode: "random" }, { kind: "stress", label: "腐敗花海", amount: 68, targetMode: "all" }, { kind: "regen", label: "女神再生", amount: 90, block: 44 }] } },
    { id: "er-godfrey-hoarah-loux", name: "初始王葛孚雷", maxHp: 1080, stressAura: 34, intents: [{ kind: "cleave", label: "王斧震地", amount: 56, targetMode: "all" }, { kind: "attack", label: "黃金王斧處刑", amount: 108, targetMode: "front" }, { kind: "guard", label: "王者踏步", amount: 76 }, { kind: "stress", label: "初始王威壓", amount: 54, targetMode: "all" }], phaseTwo: { name: "荷萊·露 戰士本能", maxHp: 880, stressAura: 40, intents: [{ kind: "cleave", label: "撼地咆哮", amount: 70, targetMode: "all" }, { kind: "attack", label: "摔投撕裂", amount: 136, targetMode: "random" }, { kind: "stress", label: "戰士咆哮", amount: 66, targetMode: "all" }, { kind: "guard", label: "獸性霸體", amount: 88 }] } },
    { id: "er-radagon-elden-beast", name: "拉達岡與艾爾登獸", maxHp: 1180, stressAura: 36, regen: 18, intents: [{ kind: "cleave", label: "黃金錘光爆", amount: 62, targetMode: "all" }, { kind: "attack", label: "律法破碎重擊", amount: 118, targetMode: "front" }, { kind: "stress", label: "黃金律法審判", amount: 60, targetMode: "all" }, { kind: "regen", label: "法環修復", amount: 70, block: 44 }], phaseTwo: { name: "艾爾登獸 星海律法", maxHp: 980, stressAura: 42, regen: 32, intents: [{ kind: "cleave", label: "艾爾登流星雨", amount: 78, targetMode: "all" }, { kind: "attack", label: "星海聖劍", amount: 144, targetMode: "random" }, { kind: "stress", label: "世界律法重寫", amount: 72, targetMode: "all" }, { kind: "regen", label: "星海重構", amount: 92, block: 48 }] } },
    { id: "jjk-cursed-spirit-swarm", name: "低階咒靈群", maxHp: 210, stressAura: 13, intents: [{ kind: "cleave", label: "咒骸撲咬", amount: 22, targetMode: "all" }, { kind: "stress", label: "負面情緒潮", amount: 20, targetMode: "all" }, { kind: "guard", label: "咒力黏膜", amount: 32 }] },
    { id: "jjk-finger-bearer", name: "特級咒胎·宿儺手指持有者", maxHp: 420, stressAura: 18, regen: 10, intents: [{ kind: "attack", label: "咒力重拳", amount: 58, targetMode: "front" }, { kind: "cleave", label: "領域雛形震盪", amount: 30, targetMode: "all" }, { kind: "regen", label: "手指咒力再生", amount: 30, block: 20 }] },
    { id: "jjk-mahito-idle-transfiguration", name: "真人·無為轉變", maxHp: 620, stressAura: 24, regen: 12, intents: [{ kind: "stress", label: "靈魂觸碰", amount: 34, targetMode: "all" }, { kind: "attack", label: "改造人突刺", amount: 72, targetMode: "random" }, { kind: "cleave", label: "多重改造體", amount: 36, targetMode: "all" }, { kind: "regen", label: "靈魂輪廓修補", amount: 44, block: 22 }] },
    { id: "jjk-hanami-cursed-root", name: "花御·森羅咒根", maxHp: 700, stressAura: 22, regen: 18, intents: [{ kind: "guard", label: "花御硬質化", amount: 62 }, { kind: "cleave", label: "咒根穿林", amount: 34, targetMode: "all" }, { kind: "stress", label: "生命咒語低鳴", amount: 30, targetMode: "all" }, { kind: "regen", label: "森域回復", amount: 42, block: 28 }] },
    { id: "jjk-toji-inventory-curse", name: "伏黑甚爾·咒靈武庫", maxHp: 760, stressAura: 20, intents: [{ kind: "attack", label: "天與咒縛突襲", amount: 88, targetMode: "random" }, { kind: "cleave", label: "游雲橫掃", amount: 40, targetMode: "all" }, { kind: "guard", label: "咒具換手", amount: 54 }, { kind: "stress", label: "無咒力壓迫", amount: 32, targetMode: "all" }] },
    { id: "jjk-jogo-volcano", name: "漏瑚·火山頭", maxHp: 820, stressAura: 25, regen: 10, intents: [{ kind: "cleave", label: "火礫噴發", amount: 44, targetMode: "all" }, { kind: "attack", label: "極之番·隕", amount: 96, targetMode: "front" }, { kind: "stress", label: "灼熱領域壓迫", amount: 38, targetMode: "all" }, { kind: "regen", label: "熔岩外殼", amount: 46, block: 30 }] },
    { id: "jjk-dagon-domain", name: "陀艮·蕩蘊平線", maxHp: 880, stressAura: 26, regen: 14, intents: [{ kind: "cleave", label: "死累累湧軍", amount: 48, targetMode: "all" }, { kind: "attack", label: "必中魚群撕裂", amount: 92, targetMode: "random" }, { kind: "guard", label: "海域結界", amount: 70 }, { kind: "stress", label: "領域閉合", amount: 42, targetMode: "all" }] },
    { id: "jjk-kenjaku-barrier-master", name: "羂索·結界操盤者", maxHp: 940, stressAura: 28, regen: 16, intents: [{ kind: "stress", label: "結界規則改寫", amount: 46, targetMode: "all" }, { kind: "cleave", label: "咒靈操術洪流", amount: 50, targetMode: "all" }, { kind: "attack", label: "獄門疆誘導", amount: 100, targetMode: "random" }, { kind: "regen", label: "幕後換腦續行", amount: 52, block: 34 }] },
    { id: "jjk-culling-game-player", name: "死滅回游術師", maxHp: 560, stressAura: 21, intents: [{ kind: "attack", label: "術式公開強化", amount: 70, targetMode: "random" }, { kind: "guard", label: "殖民結界規則", amount: 46 }, { kind: "cleave", label: "點數獵殺", amount: 32, targetMode: "all" }, { kind: "stress", label: "強制參賽壓力", amount: 30, targetMode: "all" }] },
    { id: "jjk-mahoraga-adaptation", name: "八握劍異戒神將魔虛羅", maxHp: 1060, stressAura: 30, regen: 24, intents: [{ kind: "attack", label: "退魔之劍斬落", amount: 108, targetMode: "front" }, { kind: "cleave", label: "適應輪轉", amount: 56, targetMode: "all" }, { kind: "regen", label: "法輪再適應", amount: 70, block: 44 }, { kind: "stress", label: "調伏失敗陰影", amount: 48, targetMode: "all" }] },
    { id: "jjk-sukuna-shinjuku", name: "兩面宿儺·新宿決戰", maxHp: 1260, stressAura: 38, regen: 20, intents: [{ kind: "cleave", label: "解·斬擊雨", amount: 68, targetMode: "all" }, { kind: "attack", label: "捌·空間切斷", amount: 138, targetMode: "random" }, { kind: "stress", label: "伏魔御廚子壓迫", amount: 62, targetMode: "all" }, { kind: "regen", label: "反轉術式修復", amount: 76, block: 46 }], phaseTwo: { name: "宿儺 完全詠唱", maxHp: 980, stressAura: 44, regen: 28, intents: [{ kind: "cleave", label: "世界斬展開", amount: 82, targetMode: "all" }, { kind: "attack", label: "斬擊處刑", amount: 158, targetMode: "front" }, { kind: "stress", label: "咒王嘲笑", amount: 72, targetMode: "all" }, { kind: "regen", label: "咒力重構", amount: 88, block: 52 }] } },
    { id: "fma-mannequin-soldier", name: "不死軍團人偶兵", maxHp: 270, stressAura: 13, regen: 8, intents: [{ kind: "cleave", label: "群體撲殺", amount: 24, targetMode: "all" }, { kind: "attack", label: "空洞撕咬", amount: 42, targetMode: "random" }, { kind: "regen", label: "賢者石殘渣修補", amount: 28, block: 14 }] },
    { id: "fma-gold-toothed-doctor", name: "金牙醫師與人體鍊成陣", maxHp: 360, stressAura: 17, intents: [{ kind: "stress", label: "人體鍊成威嚇", amount: 26, targetMode: "all" }, { kind: "guard", label: "陣式封鎖", amount: 42 }, { kind: "cleave", label: "人柱定位", amount: 28, targetMode: "all" }] },
    { id: "fma-pride-shadow", name: "普萊德·影之容器", maxHp: 520, stressAura: 21, regen: 12, intents: [{ kind: "attack", label: "影刃穿刺", amount: 72, targetMode: "random" }, { kind: "cleave", label: "黑影吞噬", amount: 38, targetMode: "all" }, { kind: "stress", label: "傲慢凝視", amount: 34, targetMode: "all" }] },
    { id: "fma-king-bradley", name: "金格·布拉德雷·最強之眼", maxHp: 610, stressAura: 24, intents: [{ kind: "attack", label: "最強之眼斬線", amount: 86, targetMode: "front" }, { kind: "cleave", label: "軍刀連斬", amount: 42, targetMode: "all" }, { kind: "guard", label: "總統反制步伐", amount: 54 }] },
    { id: "fma-father-eclipse", name: "瓶中小人·國土鍊成陣", maxHp: 980, stressAura: 34, regen: 18, intents: [{ kind: "cleave", label: "日蝕鍊成", amount: 58, targetMode: "all" }, { kind: "stress", label: "神之力壓迫", amount: 54, targetMode: "all" }, { kind: "attack", label: "賢者石反噬", amount: 118, targetMode: "random" }, { kind: "regen", label: "靈魂補填", amount: 68, block: 38 }], phaseTwo: { name: "瓶中小人 真理反噬", maxHp: 820, stressAura: 39, regen: 24, intents: [{ kind: "cleave", label: "神格崩落衝擊", amount: 72, targetMode: "all" }, { kind: "attack", label: "太陽掌握失敗", amount: 142, targetMode: "front" }, { kind: "stress", label: "真理門拖拽", amount: 66, targetMode: "all" }, { kind: "regen", label: "殘魂聚合", amount: 82, block: 46 }] } }
  ];

  const encounters = [
    { id: "bio-lab", name: "蜂巢實驗室", tier: "normal", enemies: ["infected-worker", "infected-worker"], rewardPoints: 250 },
    { id: "bio-stairs", name: "封鎖樓梯", tier: "normal", enemies: ["mutant-dog", "infected-worker"], rewardPoints: 350 },
    { id: "bio-crawler", name: "月台追獵", tier: "boss", enemies: ["crawler"], rewardPoints: 1000 },
    { id: "alien-eggs", name: "沉睡卵室", tier: "normal", enemies: ["facehugger", "facehugger", "chestburster"], rewardPoints: 450 },
    { id: "alien-ducts", name: "通風管獵殺", tier: "normal", enemies: ["chestburster", "alien-warrior"], rewardPoints: 600 },
    { id: "alien-warriors", name: "戰士巢穴", tier: "elite", enemies: ["alien-warrior", "alien-warrior"], rewardPoints: 900 },
    { id: "alien-praetorian", name: "禁衛關口", tier: "miniboss", enemies: ["alien-praetorian"], rewardPoints: 1300 },
    { id: "alien-queen", name: "皇后產卵室", tier: "boss", enemies: ["alien-queen"], rewardPoints: 2500 },
    { id: "juon-house", name: "被詛咒的玄關", tier: "normal", enemies: ["cursed-victim", "grudge-shadow"], rewardPoints: 650 },
    { id: "juon-attic", name: "閣樓貓聲", tier: "normal", enemies: ["toshio-shadow", "grudge-shadow"], rewardPoints: 760 },
    { id: "juon-corridor", name: "無盡走廊", tier: "elite", enemies: ["grudge-shadow", "grudge-shadow", "cursed-victim"], rewardPoints: 1150 },
    { id: "juon-matriarch", name: "怨念核心", tier: "miniboss", enemies: ["curse-matriarch"], rewardPoints: 1700 },
    { id: "juon-kayako", name: "伽椰子降臨", tier: "boss", enemies: ["kayako"], rewardPoints: 3000 },
    { id: "abyss-airlock", name: "淹水氣閘", tier: "normal", enemies: ["drowned-diver", "abyss-larva"], rewardPoints: 800 },
    { id: "abyss-observation", name: "碎裂觀測艙", tier: "normal", enemies: ["pressure-wraith", "drowned-diver"], rewardPoints: 900 },
    { id: "abyss-nursery", name: "寄生孵化區", tier: "elite", enemies: ["abyss-larva", "abyss-larva", "pressure-wraith"], rewardPoints: 1350 },
    { id: "abyss-warden", name: "海溝封鎖層", tier: "miniboss", enemies: ["trench-warden"], rewardPoints: 2100 },
    { id: "abyss-leviathan", name: "利維坦心臟室", tier: "boss", enemies: ["leviathan-core"], rewardPoints: 3600 },
    { id: "castle-courtyard", name: "血雨庭院", tier: "normal", enemies: ["blood-thrall", "crimson-hound"], rewardPoints: 950 },
    { id: "castle-gallery", name: "石像長廊", tier: "normal", enemies: ["gargoyle-sentry", "blood-thrall"], rewardPoints: 1100 },
    { id: "castle-hunt", name: "午夜狩獵", tier: "elite", enemies: ["crimson-hound", "crimson-hound", "gargoyle-sentry"], rewardPoints: 1600 },
    { id: "castle-countess", name: "血月舞廳", tier: "miniboss", enemies: ["blood-countess"], rewardPoints: 2400 },
    { id: "castle-sovereign", name: "永夜王座", tier: "boss", enemies: ["night-sovereign"], rewardPoints: 4200 },
    { id: "mummy-hamunaptra", name: "哈姆納塔入口", tier: "normal", enemies: ["mummy-scarab", "mummy-guard"], rewardPoints: 850 },
    { id: "mummy-catacombs", name: "亡者地下墓道", tier: "normal", enemies: ["desert-priest", "mummy-scarab"], rewardPoints: 950 },
    { id: "mummy-ritual", name: "復活儀式廳", tier: "elite", enemies: ["mummy-guard", "desert-priest", "mummy-scarab"], rewardPoints: 1350 },
    { id: "mummy-anubis", name: "阿努比斯審判門", tier: "miniboss", enemies: ["anubis-guardian"], rewardPoints: 1900 },
    { id: "mummy-imhotep", name: "太陽金經祭壇", tier: "boss", enemies: ["immortal-priest"], rewardPoints: 3300 },
    { id: "jurassic-visitor-center", name: "遊客中心斷電", tier: "normal", enemies: ["compy-pack", "dilophosaurus"], rewardPoints: 760 },
    { id: "jurassic-raptor-pen", name: "迅猛龍圍欄", tier: "normal", enemies: ["raptor-stalker", "compy-pack"], rewardPoints: 900 },
    { id: "jurassic-jungle", name: "雨林獵場", tier: "elite", enemies: ["raptor-stalker", "raptor-stalker", "dilophosaurus"], rewardPoints: 1300 },
    { id: "jurassic-triceratops", name: "草原失控衝撞", tier: "miniboss", enemies: ["triceratops-bull"], rewardPoints: 1800 },
    { id: "jurassic-rex", name: "暴龍雨夜追獵", tier: "boss", enemies: ["tyrannosaurus-rex"], rewardPoints: 3200 },
    { id: "demon-breach", name: "黑炎墜落點", tier: "normal", enemies: ["black-flame-shard", "void-assassin"], rewardPoints: 1250 },
    { id: "demon-calculation", name: "因果狙擊廊", tier: "normal", enemies: ["causality-sniper", "black-flame-shard"], rewardPoints: 1400 },
    { id: "demon-hunt", name: "複製體圍獵", tier: "elite", enemies: ["void-assassin", "causality-sniper", "black-flame-shard"], rewardPoints: 2100 },
    { id: "demon-commander", name: "鏡像戰術封鎖線", tier: "miniboss", enemies: ["causality-commander"], rewardPoints: 3000 },
    { id: "demon-zheng", name: "黑炎終局", tier: "boss", enemies: ["devil-zheng-avatar"], rewardPoints: 5200 },
    { id: "god-oracle", name: "白光審訊室", tier: "normal", enemies: ["white-light-oracle", "erasure-guardian"], rewardPoints: 1600 },
    { id: "god-erasure", name: "抹殺走廊", tier: "normal", enemies: ["erasure-guardian", "white-light-oracle"], rewardPoints: 1800 },
    { id: "god-arbiters", name: "輪迴仲裁席", tier: "elite", enemies: ["cycle-arbiter", "white-light-oracle"], rewardPoints: 2600 },
    { id: "god-cycle-lock", name: "主神封鎖層", tier: "miniboss", enemies: ["cycle-arbiter"], rewardPoints: 3600 },
    { id: "god-avatar", name: "終局白光核心", tier: "boss", enemies: ["main-god-avatar"], rewardPoints: 6400 },
    { id: "st-drop-zone", name: "登陸區蟲潮", tier: "normal", enemies: ["st-warrior-bug", "st-warrior-bug"], rewardPoints: 2600 },
    { id: "st-canyon-swarm", name: "峽谷蟲群伏擊", tier: "normal", enemies: ["st-warrior-bug", "st-plasma-bug"], rewardPoints: 2900 },
    { id: "st-plasma-ridge", name: "電漿高地", tier: "elite", enemies: ["st-plasma-bug", "st-warrior-bug"], rewardPoints: 3900 },
    { id: "st-tanker-line", name: "坦克蟲突破線", tier: "miniboss", enemies: ["st-tanker-bug"], rewardPoints: 5400 },
    { id: "st-brain-hive", name: "腦蟲巢穴", tier: "boss", enemies: ["st-brain-bug"], rewardPoints: 8600 },
    { id: "avp-sacrifice-chamber", name: "祭壇孵化室", tier: "normal", enemies: ["avp-hatchling-swarm", "avp-grid-warrior"], rewardPoints: 2800 },
    { id: "avp-shifting-pyramid", name: "移動金字塔", tier: "normal", enemies: ["avp-grid-warrior", "avp-hatchling-swarm"], rewardPoints: 3100 },
    { id: "avp-hunt-rite", name: "鐵血狩獵儀式", tier: "elite", enemies: ["avp-predator-hunter", "avp-grid-warrior"], rewardPoints: 4300 },
    { id: "avp-cloaked-hunter", name: "隱形獵人伏擊", tier: "miniboss", enemies: ["avp-predator-hunter"], rewardPoints: 5800 },
    { id: "avp-queen-nest", name: "皇后產卵巢", tier: "boss", enemies: ["avp-alien-queen"], rewardPoints: 9000 },
    { id: "elm-dream-classroom", name: "夢中教室", tier: "normal", enemies: ["elm-sleepwalker", "elm-boiler-phantom"], rewardPoints: 3000 },
    { id: "elm-sleep-clinic", name: "睡眠診所", tier: "normal", enemies: ["elm-sleepwalker", "elm-claw-shadow"], rewardPoints: 3300 },
    { id: "elm-boiler-room", name: "鍋爐房深層", tier: "elite", enemies: ["elm-boiler-phantom", "elm-claw-shadow"], rewardPoints: 4700 },
    { id: "elm-claw-maze", name: "利爪夢境迷宮", tier: "miniboss", enemies: ["elm-claw-shadow"], rewardPoints: 6200 },
    { id: "elm-final-sleep", name: "最後入夢", tier: "boss", enemies: ["elm-freddy-core"], rewardPoints: 9600 },
    { id: "lotr-moria-gate", name: "摩瑞亞礦坑", tier: "normal", enemies: ["moria-goblin-swarm", "mordor-orc-legion"], rewardPoints: 3000 },
    { id: "lotr-orc-line", name: "黑門軍陣", tier: "normal", enemies: ["mordor-orc-legion", "mordor-orc-legion"], rewardPoints: 3400 },
    { id: "lotr-nazgul-sky", name: "戒靈掠空", tier: "elite", enemies: ["nazgul-wraith", "mordor-orc-legion"], rewardPoints: 4400 },
    { id: "lotr-balrog-bridge", name: "凱薩督姆橋", tier: "miniboss", enemies: ["balrog-flame"], rewardPoints: 6000 },
    { id: "lotr-sauron-eye", name: "黑門索倫之眼", tier: "boss", enemies: ["sauron-eye"], rewardPoints: 9800 },
    { id: "rumbling-coastline", name: "海岸線地鳴", tier: "normal", enemies: ["rumbling-titan-line", "rumbling-titan-line"], rewardPoints: 2200 },
    { id: "rumbling-steam-field", name: "高熱蒸汽戰場", tier: "normal", enemies: ["colossal-titan"], rewardPoints: 2500 },
    { id: "rumbling-shifter-echoes", name: "歷代巨人殘影", tier: "elite", enemies: ["war-hammer-titan", "rumbling-titan-line"], rewardPoints: 3400 },
    { id: "rumbling-colossal-wall", name: "超大型巨人防線", tier: "miniboss", enemies: ["colossal-titan"], rewardPoints: 4600 },
    { id: "rumbling-founder", name: "始祖終尾骨架", tier: "boss", enemies: ["founding-eren"], rewardPoints: 7800 },
    { id: "infinity-demon-halls", name: "無限城鬼巢", tier: "normal", enemies: ["infinity-castle-demon", "infinity-castle-demon"], rewardPoints: 2600 },
    { id: "infinity-upper-moon-art", name: "上弦血鬼術", tier: "normal", enemies: ["upper-moon-demon", "infinity-castle-demon"], rewardPoints: 3000 },
    { id: "infinity-castle-shift", name: "鳴女空間變奏", tier: "elite", enemies: ["biwa-castle-demon", "upper-moon-demon"], rewardPoints: 3900 },
    { id: "infinity-kokushibo", name: "月之呼吸劍域", tier: "miniboss", enemies: ["kokushibo-moon-breath"], rewardPoints: 5400 },
    { id: "infinity-muzan", name: "鬼王無慘黎明戰", tier: "boss", enemies: ["muzan-kibutsuji"], rewardPoints: 9200 },
    { id: "naruto-warfront", name: "忍界聯軍崩線", tier: "normal", enemies: ["war-zetsu-swarm", "ten-tails-remnant"], rewardPoints: 3000 },
    { id: "naruto-chakra-roots", name: "神樹查克拉根", tier: "normal", enemies: ["ten-tails-remnant"], rewardPoints: 3400 },
    { id: "naruto-susanoo-line", name: "須佐殘影封鎖", tier: "elite", enemies: ["susanoo-guardian", "ten-tails-remnant"], rewardPoints: 4600 },
    { id: "naruto-indra-arrow", name: "因陀羅之矢前奏", tier: "miniboss", enemies: ["susanoo-guardian"], rewardPoints: 6400 },
    { id: "naruto-final-sasuke", name: "終末之谷宿命戰", tier: "boss", enemies: ["final-valley-sasuke"], rewardPoints: 10400 },
    { id: "bleach-hollow-swarm", name: "空座町虛群", tier: "normal", enemies: ["hollow-echo-swarm", "hollow-echo-swarm"], rewardPoints: 3200 },
    { id: "bleach-arrancar-line", name: "破面殘軍", tier: "normal", enemies: ["arrancar-warrior", "hollow-echo-swarm"], rewardPoints: 3600 },
    { id: "bleach-hogyoku-rise", name: "崩玉進化戰場", tier: "elite", enemies: ["hogyoku-aizen", "arrancar-warrior"], rewardPoints: 5000 },
    { id: "bleach-hogyoku-aizen", name: "鏡花水月封鎖", tier: "miniboss", enemies: ["hogyoku-aizen"], rewardPoints: 7000 },
    { id: "bleach-final-aizen", name: "最後的月牙天衝", tier: "boss", enemies: ["transcendent-aizen"], rewardPoints: 11200 },
    { id: "gintama-yoshiwara-rooftops", name: "吉原屋簷追擊", tier: "normal", enemies: ["yoshiwara-ronin", "hyakka-turncoat"], rewardPoints: 3400 },
    { id: "gintama-yoshiwara-yato-line", name: "夜兔傭兵封街", tier: "normal", enemies: ["yato-raider"], rewardPoints: 3800 },
    { id: "gintama-abuto-ambush", name: "阿伏兔老兵攔截", tier: "elite", enemies: ["abuto-yato", "yato-raider"], rewardPoints: 5200 },
    { id: "gintama-kamui-smile", name: "神威笑顏戰場", tier: "miniboss", enemies: ["kamui-yato"], rewardPoints: 7400 },
    { id: "gintama-hosen-night-king", name: "夜王鳳仙", tier: "boss", enemies: ["hosen-night-king"], rewardPoints: 11600 },
    { id: "gintama-naraku-streets", name: "奈落暗殺街", tier: "normal", enemies: ["naraku-assassin", "naraku-assassin"], rewardPoints: 3600 },
    { id: "gintama-liberation-raid", name: "解放軍艦砲街區", tier: "normal", enemies: ["liberation-army", "naraku-assassin"], rewardPoints: 4000 },
    { id: "gintama-altana-core", name: "阿爾塔納核心守衛", tier: "elite", enemies: ["altana-core-guard", "liberation-army"], rewardPoints: 5600 },
    { id: "gintama-utsuro-shadow", name: "虛之影", tier: "miniboss", enemies: ["utsuro-shadow"], rewardPoints: 7800 },
    { id: "gintama-final-utsuro", name: "銀魂最終決戰", tier: "boss", enemies: ["utsuro-final"], rewardPoints: 12400 },
    { id: "avengers-times-square-swarm", name: "時代廣場齊塔瑞潮", tier: "normal", enemies: ["chitauri-scout", "chitauri-gunner"], rewardPoints: 3600 },
    { id: "avengers-stark-tower-line", name: "史塔克大樓封鎖線", tier: "normal", enemies: ["chitauri-gunner", "chitauri-captain"], rewardPoints: 4100 },
    { id: "avengers-leviathan-run", name: "利維坦穿城戰", tier: "elite", enemies: ["chitauri-leviathan", "chitauri-scout"], rewardPoints: 5800 },
    { id: "avengers-loki-scepter", name: "洛基權杖奪回", tier: "miniboss", enemies: ["loki-scepter"], rewardPoints: 7600 },
    { id: "avengers-portal-core", name: "宇宙魔方傳送門", tier: "boss", enemies: ["tesseract-portal-core"], rewardPoints: 12200 },
    { id: "bvs-metropolis-ruins", name: "大都會廢墟封鎖", tier: "normal", enemies: ["lexcorp-mercenary", "kryptonite-militia"], rewardPoints: 3800 },
    { id: "bvs-knightmare-line", name: "騎士夢魘戰線", tier: "normal", enemies: ["lexcorp-mercenary", "lexcorp-mercenary"], rewardPoints: 4200 },
    { id: "bvs-kryptonite-yard", name: "氪石武器倉", tier: "elite", enemies: ["kryptonite-militia", "armored-batman-duel"], rewardPoints: 6000 },
    { id: "bvs-lex-genesis", name: "路瑟創生艙", tier: "miniboss", enemies: ["lex-luthor-genesis"], rewardPoints: 7800 },
    { id: "bvs-doomsday", name: "毀滅日決戰", tier: "boss", enemies: ["doomsday-abomination"], rewardPoints: 12800 },
    { id: "dmc-red-grave-streets", name: "紅墓市封鎖街區", tier: "normal", enemies: ["red-grave-demon", "empusa-swarm"], rewardPoints: 3200 },
    { id: "dmc-qiliphoth-roots", name: "Qliphoth根脈層", tier: "normal", enemies: ["qiliphoth-root", "red-grave-demon"], rewardPoints: 3600 },
    { id: "dmc-riot-hunt", name: "Riot獵殺走廊", tier: "elite", enemies: ["riot-demon", "empusa-swarm", "red-grave-demon"], rewardPoints: 4600 },
    { id: "dmc-proto-angelo", name: "Proto Angelo封門戰", tier: "miniboss", enemies: ["proto-angelo"], rewardPoints: 6200 },
    { id: "dmc-urizen", name: "Urizen魔王水晶座", tier: "boss", enemies: ["urizen-crystal"], rewardPoints: 10400 },
    { id: "fd-highway-premonition", name: "高速公路預感", tier: "normal", enemies: ["fd-premonition-shard", "fd-chain-accident"], rewardPoints: 3800 },
    { id: "fd-theater-trap", name: "劇院安全門殺局", tier: "normal", enemies: ["fd-premonition-shard", "fd-premonition-shard"], rewardPoints: 4100 },
    { id: "fd-chain-reaction", name: "連鎖事故重排", tier: "elite", enemies: ["fd-chain-accident", "fd-premonition-shard"], rewardPoints: 5800 },
    { id: "fd-design-lock", name: "死亡設計封鎖", tier: "miniboss", enemies: ["fd-design-core"], rewardPoints: 7800 },
    { id: "fd-final-list", name: "死亡名單終局", tier: "boss", enemies: ["fd-death-shadow"], rewardPoints: 12800 },
    { id: "jy-xiangyang-vanguard", name: "襄陽城外鐵騎", tier: "normal", enemies: ["jy-mongol-vanguard", "jy-beggar-staff-line"], rewardPoints: 3900 },
    { id: "jy-poison-inn", name: "星宿毒霧客棧", tier: "normal", enemies: ["jy-poison-cultist", "jy-poison-cultist"], rewardPoints: 4200 },
    { id: "jy-tomb-shadow-line", name: "古墓密道劍影", tier: "elite", enemies: ["jy-tomb-sword-shadow", "jy-poison-cultist"], rewardPoints: 6000 },
    { id: "jy-five-absolute-duel", name: "五絕論劍投影", tier: "miniboss", enemies: ["jy-five-absolute-avatar"], rewardPoints: 8200 },
    { id: "jy-mount-hua-master", name: "華山劍意終局", tier: "boss", enemies: ["jy-mount-hua-master"], rewardPoints: 13600 },
    { id: "pacrim-hong-kong-docks", name: "香港碼頭怪獸登陸", tier: "normal", enemies: ["pr-kaiju-spawn", "pr-knifehead"], rewardPoints: 4200 },
    { id: "pacrim-shatterdome-breach", name: "破碎穹頂防線", tier: "normal", enemies: ["pr-kaiju-spawn", "pr-leatherback"], rewardPoints: 4600 },
    { id: "pacrim-double-event", name: "雙重怪獸事件", tier: "elite", enemies: ["pr-leatherback", "pr-otachi"], rewardPoints: 6600 },
    { id: "pacrim-otachi-airlift", name: "尾立鼠高空拖拽", tier: "miniboss", enemies: ["pr-otachi"], rewardPoints: 8800 },
    { id: "pacrim-breach-slattern", name: "太平洋裂隙終戰", tier: "boss", enemies: ["pr-slattern"], rewardPoints: 14400 },
    { id: "fury-canyon-ambush", name: "峽谷車隊伏擊", tier: "normal", enemies: ["fr-war-boy-raiders", "fr-buzzard-spike-cars"], rewardPoints: 4300 },
    { id: "fury-sandstorm-run", name: "沙暴追逐線", tier: "normal", enemies: ["fr-war-boy-raiders", "fr-polecat-boarders"], rewardPoints: 4700 },
    { id: "fury-bullet-farm-siege", name: "子彈農場火線", tier: "elite", enemies: ["fr-bullet-farmer", "fr-war-boy-raiders"], rewardPoints: 6800 },
    { id: "fury-polecat-swarm", name: "撐杆跳車包圍", tier: "miniboss", enemies: ["fr-polecat-boarders"], rewardPoints: 9000 },
    { id: "fury-citadel-chase", name: "要塞回頭路", tier: "boss", enemies: ["fr-immortan-joe-war-party"], rewardPoints: 14600 },
    { id: "re6-tall-oaks-outbreak", name: "Tall Oaks總統演說廳", tier: "normal", enemies: ["re6-zombie-horde", "re6-bloodshot-pack"], rewardPoints: 4600 },
    { id: "re6-edonia-warzone", name: "東歐傭兵戰區", tier: "normal", enemies: ["re6-javo-rifle-squad", "re6-napad-brute"], rewardPoints: 5000 },
    { id: "re6-lanshiang-siege", name: "蘭祥四塔圍城", tier: "elite", enemies: ["re6-javo-rifle-squad", "re6-strelats-screecher", "re6-iluzija-serpent"], rewardPoints: 7200 },
    { id: "re6-ustanak-hunt", name: "Ustanak抗體追獵", tier: "miniboss", enemies: ["re6-ustanak-capture", "re6-simmons-dinosaur"], rewardPoints: 9800 },
    { id: "re6-haos-final", name: "海底基地Haos終局", tier: "boss", enemies: ["re6-haos-chrysalis", "re6-haos-final-core"], rewardPoints: 16000 },
    { id: "er-radahn-festival", name: "蓋利德戰祭·碎星拉塔恩", tier: "boss", enemies: ["er-starscourge-radahn"], rewardPoints: 16800 },
    { id: "er-morgott-throne", name: "王城王座·惡兆王蒙葛特", tier: "boss", enemies: ["er-morgott-omen-king"], rewardPoints: 16600 },
    { id: "er-fire-giant-forge", name: "巨人山頂·火焰巨人", tier: "boss", enemies: ["er-fire-giant"], rewardPoints: 17600 },
    { id: "er-godskin-temple", name: "天空神殿·神皮雙人組", tier: "boss", enemies: ["er-godskin-duo"], rewardPoints: 17400 },
    { id: "er-mohg-dynasty", name: "鮮血王朝·蒙格", tier: "boss", enemies: ["er-mohg-lord-of-blood"], rewardPoints: 17800 },
    { id: "er-placidusax-storm", name: "風暴時空·龍王普拉頓桑克斯", tier: "boss", enemies: ["er-dragonlord-placidusax"], rewardPoints: 18200 },
    { id: "er-maliketh-death", name: "法姆亞茲拉·黑劍瑪利喀斯", tier: "boss", enemies: ["er-maliketh-black-blade"], rewardPoints: 18400 },
    { id: "er-malenia-haligtree", name: "聖樹底層·瑪蓮妮亞", tier: "boss", enemies: ["er-malenia-blade-miquella"], rewardPoints: 19000 },
    { id: "er-godfrey-ashen-capital", name: "灰燼王城·初始王葛孚雷", tier: "boss", enemies: ["er-godfrey-hoarah-loux"], rewardPoints: 18600 },
    { id: "er-radagon-elden-throne", name: "艾爾登王座·拉達岡與艾爾登獸", tier: "boss", enemies: ["er-radagon-elden-beast"], rewardPoints: 20000 },
    { id: "jjk-fearsome-womb", name: "咒胎戴天·少年院", tier: "normal", enemies: ["jjk-cursed-spirit-swarm", "jjk-finger-bearer"], rewardPoints: 5200 },
    { id: "jjk-vs-mahito", name: "真人線·靈魂改造", tier: "normal", enemies: ["jjk-mahito-idle-transfiguration"], rewardPoints: 6600 },
    { id: "jjk-goodwill-hanami", name: "京都交流會·花御入侵", tier: "elite", enemies: ["jjk-hanami-cursed-root", "jjk-cursed-spirit-swarm"], rewardPoints: 8200 },
    { id: "jjk-hidden-inventory-toji", name: "懷玉玉折·甚爾伏擊", tier: "elite", enemies: ["jjk-toji-inventory-curse"], rewardPoints: 9000 },
    { id: "jjk-shibuya-jogo", name: "澀谷站·漏瑚火山", tier: "elite", enemies: ["jjk-jogo-volcano", "jjk-cursed-spirit-swarm"], rewardPoints: 9800 },
    { id: "jjk-shibuya-dagon", name: "澀谷站·陀艮領域", tier: "elite", enemies: ["jjk-dagon-domain"], rewardPoints: 10200 },
    { id: "jjk-kenjaku-prison-realm", name: "獄門疆封印點·羂索結界", tier: "miniboss", enemies: ["jjk-kenjaku-barrier-master"], rewardPoints: 12800 },
    { id: "jjk-culling-colony", name: "死滅回游·殖民結界", tier: "normal", enemies: ["jjk-culling-game-player", "jjk-cursed-spirit-swarm"], rewardPoints: 7600 },
    { id: "jjk-mahoraga-ritual", name: "調伏儀式·魔虛羅", tier: "miniboss", enemies: ["jjk-mahoraga-adaptation"], rewardPoints: 15000 },
    { id: "jjk-sukuna-shinjuku", name: "新宿決戰·宿儺", tier: "boss", enemies: ["jjk-sukuna-shinjuku"], rewardPoints: 22000 },
    { id: "fma-central-mannequin-vault", name: "中央地下·人偶兵倉", tier: "normal", enemies: ["fma-mannequin-soldier", "fma-mannequin-soldier"], rewardPoints: 5600 },
    { id: "fma-sacrifice-array-lab", name: "第五研究所·人柱陣", tier: "normal", enemies: ["fma-gold-toothed-doctor", "fma-mannequin-soldier"], rewardPoints: 6200 },
    { id: "fma-pride-shadow-hall", name: "普萊德影廳", tier: "elite", enemies: ["fma-pride-shadow", "fma-mannequin-soldier"], rewardPoints: 8800 },
    { id: "fma-bradley-palace-gate", name: "總統府門前·布拉德雷", tier: "miniboss", enemies: ["fma-king-bradley"], rewardPoints: 13200 },
    { id: "fma-father-final-eclipse", name: "國土鍊成陣·瓶中小人", tier: "boss", enemies: ["fma-father-eclipse"], rewardPoints: 23000 }
  ];

  const tutorialWatch = { countdown: "03:07:00", target: "馬修·艾迪森" };
  const alienWatch = { countdown: null, objective: "消滅異形" };
  const scenarios = [
    { id: "tutorial", name: "生化危機", subtitle: "蜂巢新手關", watch: tutorialWatch, intro: `車廂裡有七名輪迴者。張杰抬起左手，示意你看黑色金屬錶的左上角。那裡寫著一個名字，${tutorialWatch.target}。`, recruitmentPool: [], tutorialEncounters: ["bio-lab", "bio-stairs", "bio-crawler"] },
    { id: "alien", name: "異形", subtitle: "深空獵殺", watch: alienWatch, intro: "消滅商船上的異形。手錶沒有倒數，等下去也回不了主神空間。", recruitmentPool: ["zheng-zha", "zhan-lan", "zero", "li-xiaoyi", "mou-gang", "li-shuaixi"], normal: ["alien-eggs", "alien-ducts"], elite: ["alien-warriors"], miniboss: "alien-praetorian", boss: "alien-queen" },
    { id: "juon", name: "咒怨", subtitle: "怨念宅邸", intro: "踏入宅邸的瞬間，每個人都知道門後不再是原本的世界。", recruitmentPool: ["chu-xuan", "zhao-yingkong", "ba-wang", "xiao-honglu", "qi-tengyi", "zhang-heng", "ming-yanwei", "cheng-xiao", "wang-xia", "luo-gandao", "liu-yu", "lin-juntian", "imhotep"], normal: ["juon-house", "juon-attic"], elite: ["juon-corridor"], miniboss: "juon-matriarch", boss: "juon-kayako", eventTitle: "宅邸深處的低語", eventText: "黑暗中傳來熟悉的聲音，代價與生路同時擺在眼前。" },
    { id: "mummy-curse", name: "神鬼傳奇", subtitle: "亡者都城", intro: "黃沙掩埋的亡者之城重新開啟，復活真經與亡靈詛咒同時等待中洲隊。", recruitmentPool: ["qi-tengyi", "cheng-xiao", "imhotep", "zhang-heng", "ming-yanwei", "wang-xia", "liu-yu", "lin-juntian", "luo-gandao", "xiao-honglu"], normal: ["mummy-hamunaptra", "mummy-catacombs"], elite: ["mummy-ritual"], miniboss: "mummy-anubis", boss: "mummy-imhotep", eventTitle: "亡者黑經與太陽金經", eventText: "兩本古書在祭壇兩端同時翻開，一邊是復活的希望，一邊是詛咒的代價。", scenarioPowerName: "復活真經殘頁", scenarioPowerText: "本次遠征第一回合全隊額外獲得 6 護甲。", scenarioPower: { id: "book-of-amun-ra", effect: "openingBlock", amount: 6 } },
    { id: "jurassic-island", name: "侏羅紀公園", subtitle: "失控樂園", intro: "電網熄滅，雨夜裡傳來沉重腳步聲。這座樂園從來不是為人類準備的。", recruitmentPool: ["zhao-yingkong", "ba-wang", "mou-gang", "li-xiaoyi", "li-shuaixi", "zhan-lan", "zero", "chu-xuan", "zhang-heng", "cheng-xiao"], normal: ["jurassic-visitor-center", "jurassic-raptor-pen"], elite: ["jurassic-jungle"], miniboss: "jurassic-triceratops", boss: "jurassic-rex", eventTitle: "高壓電網控制室", eventText: "控制台不斷閃爍，重啟電網能爭取生路，也會把所有恐龍驚醒。", scenarioPowerName: "高壓電網重啟", scenarioPowerText: "本次遠征每回合全隊額外獲得 2 護甲。", scenarioPower: { id: "electric-fence", effect: "turnBlock", amount: 2 } },
    { id: "abyssal-ark", name: "深海寂號", subtitle: "沉沒研究站", intro: "主神將隊伍投放在海溝底部。研究站早已斷電，但舷窗外的巨大陰影仍在呼吸。", recruitmentPool: ["clone-luo-gandao", "tom", "song-tian", "nios", "gangnir", "shiva-gangtian", "lamia", "arot", "amon", "victor"], normal: ["abyss-airlock", "abyss-observation"], elite: ["abyss-nursery"], miniboss: "abyss-warden", boss: "abyss-leviathan", eventTitle: "失壓艙室", eventText: "警報顯示外殼即將崩裂，密封服只能保護一條前進路線。", scenarioPowerName: "壓力密封服", scenarioPowerText: "本次遠征每回合全隊額外獲得 2 護甲。", scenarioPower: { id: "pressure-suit", effect: "turnBlock", amount: 2 } },
    { id: "evernight-castle", name: "永夜古堡", subtitle: "血月獵宴", intro: "古堡鐘聲敲響十三次，血月升起。今夜的宴席上，中洲隊既是賓客，也是獵物。", recruitmentPool: ["clone-zheng-zha", "clone-chu-xuan", "zhao-zhuikong", "adam", "luo-yinglong", "richard", "elena", "kevin", "naya", "sarah"], normal: ["castle-courtyard", "castle-gallery"], elite: ["castle-hunt"], miniboss: "castle-countess", boss: "castle-sovereign", eventTitle: "銀器禮拜堂", eventText: "破碎祭壇下藏著仍未被血霧侵蝕的古老銀器。", scenarioPowerName: "鍍銀武裝", scenarioPowerText: "本次遠征所有攻擊牌傷害 +3。", scenarioPower: { id: "silvered-weapons", effect: "attackBonus", amount: 3 } },
    { id: "demon-frontier", name: "惡魔邊境", subtitle: "複製體交鋒", intro: "主神將隊伍投入一片碎裂的主神廣場，複製體的黑炎在遠處開出第二輪太陽。", recruitmentPool: ["clone-zheng-zha", "clone-chu-xuan", "zhao-zhuikong", "clone-luo-gandao", "tom", "adam", "luo-yinglong", "song-tian", "nios", "gangnir"], normal: ["demon-breach", "demon-calculation"], elite: ["demon-hunt"], miniboss: "demon-commander", boss: "demon-zheng", eventTitle: "惡魔隊作戰沙盤", eventText: "沙盤上每一枚棋子都標著中洲隊的名字。黑炎沒有溫度，卻像在等待你親手點燃。", scenarioPowerName: "黑炎超載", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "black-flame-overclock", effect: "attackBonus", amount: 5 } },
    { id: "main-god-trial", name: "主神審判", subtitle: "白光抹殺令", intro: "白色光柱封住所有出口，主神的聲音第一次帶上明確敵意：抹殺程序開始。", recruitmentPool: ["shiva-gangtian", "lamia", "arot", "richard", "elena", "kevin", "amon", "naya", "victor", "sarah"], normal: ["god-oracle", "god-erasure"], elite: ["god-arbiters"], miniboss: "god-cycle-lock", boss: "god-avatar", eventTitle: "白光校準室", eventText: "主神投下無數修復光束，但每一道光都像手術刀。你們可以借用它，也可能被它重新定義。", scenarioPowerName: "主神白光校準", scenarioPowerText: "本次遠征每回合全隊額外獲得 4 護甲。", scenarioPower: { id: "main-god-calibration", effect: "turnBlock", amount: 4 } },
    { id: "starship-troopers", name: "星河戰隊", subtitle: "鐵血星河", intro: "白光散去，登陸艙砸進外星沙海。遠方電漿火柱擊穿艦隊，主神要求中洲隊在蟲潮包圍前找出腦蟲巢穴。", recruitmentPool: ["zero", "ba-wang", "wang-xia", "mou-gang", "zhang-heng", "chu-xuan", "xiao-honglu", "clone-luo-gandao", "victor", "richard"], normal: ["st-drop-zone", "st-canyon-swarm"], elite: ["st-plasma-ridge"], miniboss: "st-tanker-line", boss: "st-brain-hive", eventTitle: "機動步兵降落艙", eventText: "破損降落艙裡還剩一批重火力、信標與戰術核彈授權。拿得越多，蟲巢越快發現你們。", scenarioPowerName: "聯邦火力校準", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "federal-fireline", effect: "attackBonus", amount: 4 } },
    { id: "avp-pyramid", name: "異形大戰鐵血戰士", subtitle: "南極金字塔", intro: "白光散去，隊伍站在南極冰層下的黑石金字塔。牆壁開始移動，獵人、巢穴與祭品在同一座迷宮裡醒來。", recruitmentPool: ["zero", "zhao-yingkong", "ba-wang", "wang-xia", "chu-xuan", "qi-tengyi", "clone-luo-gandao", "richard", "victor", "sarah"], normal: ["avp-sacrifice-chamber", "avp-shifting-pyramid"], elite: ["avp-hunt-rite"], miniboss: "avp-cloaked-hunter", boss: "avp-queen-nest", eventTitle: "獵人肩炮與酸血樣本", eventText: "黑石祭台上留下外星獵人的武器模組與酸血標本。拿走它們，等於向整座金字塔宣告你也是獵物。", scenarioPowerName: "獵人熱視標記", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "predator-hunt-mark", effect: "attackBonus", amount: 4 } },
    { id: "nightmare-elm", name: "猛鬼街", subtitle: "夢境殺局", intro: "白光散去，街燈下的住宅區安靜得像一張病床。主神沒有標出撤離點，只標出一句話：不要睡著。", recruitmentPool: ["zhan-lan", "xiao-honglu", "cheng-xiao", "liu-yu", "lin-juntian", "naya", "sarah", "kevin", "elena", "victor"], normal: ["elm-dream-classroom", "elm-sleep-clinic"], elite: ["elm-boiler-room"], miniboss: "elm-claw-maze", boss: "elm-final-sleep", eventTitle: "清醒藥劑與夢境錨點", eventText: "診所櫃台裡剩下少量清醒藥劑，旁邊的病歷寫著所有倖存者都在同一個夢裡尖叫。", scenarioPowerName: "清醒錨點", scenarioPowerText: "本次遠征每回合全隊額外獲得 3 護甲。", scenarioPower: { id: "lucid-anchor", effect: "turnBlock", amount: 3 } },
    { id: "lotr-war", name: "魔戒", subtitle: "中土決戰", intro: "白光散去，隊伍站在黑門前的焦土。遠處魔多火山亮起，主神要求中洲隊拖住索倫軍勢，直到末日裂縫打開。", recruitmentPool: ["luo-yinglong", "qi-tengyi", "imhotep", "shiva-gangtian", "lamia", "arot", "richard", "elena", "kevin", "sarah"], normal: ["lotr-moria-gate", "lotr-orc-line"], elite: ["lotr-nazgul-sky"], miniboss: "lotr-balrog-bridge", boss: "lotr-sauron-eye", eventTitle: "白城火炬與秘銀補給", eventText: "遠征軍交出最後的秘銀護具與火炬信號。黑門開啟前，所有人都知道這場戰鬥不是為了獲勝，而是為了爭取時間。", scenarioPowerName: "秘銀遠征誓約", scenarioPowerText: "本次遠征第一回合全隊額外獲得 12 護甲。", scenarioPower: { id: "mithril-stand", effect: "openingBlock", amount: 12 } },
    { id: "rumbling-finale", name: "進擊的巨人", subtitle: "地鳴終局", intro: "白光散去，海岸防線已被地鳴震碎。米卡莎與阿爾敏的飛艇正追向終尾始祖，超大型巨人的蒸汽把天海交界燒成白色。", recruitmentPool: ["mou-gang", "zero", "zhang-heng", "wang-xia", "chu-xuan", "xiao-honglu", "clone-luo-gandao", "song-tian", "richard", "victor"], normal: ["rumbling-coastline", "rumbling-steam-field"], elite: ["rumbling-shifter-echoes"], miniboss: "rumbling-colossal-wall", boss: "rumbling-founder", eventTitle: "飛艇雷槍與立體機動補給", eventText: "阿爾敏標出始祖骨架的連接點，兵長將最後的雷槍箱推到你們面前。必須先穿過超大型巨人的蒸汽牆。", scenarioPowerName: "雷槍斬頸窗口", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "thunder-spear-route", effect: "attackBonus", amount: 4 } },
    { id: "infinity-castle", name: "鬼滅之刃", subtitle: "無限城決戰", intro: "白光散去，無限城的木門在腳下翻轉。炭治郎與義勇已衝向無慘，琵琶聲把柱與鬼分割到不同樓層，黎明前必須打穿城底。", recruitmentPool: ["zhao-yingkong", "cheng-xiao", "ming-yanwei", "liu-yu", "luo-yinglong", "shiva-gangtian", "lamia", "arot", "naya", "sarah"], normal: ["infinity-demon-halls", "infinity-upper-moon-art"], elite: ["infinity-castle-shift"], miniboss: "infinity-kokushibo", boss: "infinity-muzan", eventTitle: "赫刀與日輪刀合擊", eventText: "柱的斬擊短暫封住鬼血再生，炭治郎沿著氣味指向城底。抓住這次合擊，才能壓過無慘的自我修復。", scenarioPowerName: "赫刀日輪連攜", scenarioPowerText: "本次遠征所有攻擊牌傷害 +6。", scenarioPower: { id: "nichirin-counteroffensive", effect: "attackBonus", amount: 6 } },
    { id: "naruto-final-valley", name: "火影忍者", subtitle: "終末之谷決戰", intro: "白光散去，終末之谷的瀑布被查克拉風暴切成兩半。鳴人與佐助站在兩尊巨像之上，第四次忍界大戰的餘波仍在天空燃燒。", recruitmentPool: ["zhan-lan", "zero", "ba-wang", "wang-xia", "chu-xuan", "xiao-honglu", "cheng-xiao", "zhao-yingkong", "clone-luo-gandao", "song-tian"], normal: ["naruto-warfront", "naruto-chakra-roots"], elite: ["naruto-susanoo-line"], miniboss: "naruto-indra-arrow", boss: "naruto-final-sasuke", eventTitle: "尾獸查克拉與忍具補給", eventText: "聯軍把最後的查克拉藥丸、封印札與苦無箱推到你們面前。接近終末之谷前，必須先清掉神樹殘留的戰場。", scenarioPowerName: "九尾查克拉連結", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "kurama-chakra-link", effect: "attackBonus", amount: 5 } },
    { id: "bleach-false-karakura", name: "死神", subtitle: "空座町終局", intro: "白光散去，整座空座町被靈子結界懸在傍晚。黑崎一護握著最後的月牙，藍染的靈壓讓街道像水面一樣扭曲。", recruitmentPool: ["zero", "zhang-heng", "ming-yanwei", "chu-xuan", "xiao-honglu", "qi-tengyi", "luo-yinglong", "adam", "victor", "sarah"], normal: ["bleach-hollow-swarm", "bleach-arrancar-line"], elite: ["bleach-hogyoku-rise"], miniboss: "bleach-hogyoku-aizen", boss: "bleach-final-aizen", eventTitle: "斬魄刀共鳴與封印術式", eventText: "浦原的封印術式尚未完成，護廷十三隊只能替一護爭取一次出刀的窗口。拖住藍染，等最後的月牙成形。", scenarioPowerName: "無月出刀窗口", scenarioPowerText: "本次遠征所有攻擊牌傷害 +6。", scenarioPower: { id: "mugetsu-final-window", effect: "attackBonus", amount: 6 } },
    { id: "gintama-yoshiwara", name: "銀魂", subtitle: "吉原炎上", intro: "白光散去，地下吉原的燈籠被火浪吞沒。銀時、神樂、新八與月詠正沿著屋簷衝向夜王，主神把撤離點標在日輪升起前的燃燒街心。", recruitmentPool: ["gintoki-sakata", "shinpachi-shimura", "kagura-yato", "tsukuyo-hyakka", "toshirou-hijikata", "sougo-okita", "zhao-yingkong", "cheng-xiao", "zero", "chu-xuan"], normal: ["gintama-yoshiwara-rooftops", "gintama-yoshiwara-yato-line"], elite: ["gintama-abuto-ambush"], miniboss: "gintama-kamui-smile", boss: "gintama-hosen-night-king", eventTitle: "日輪升起前的萬事屋補給", eventText: "月詠把苦無、煙管火藥與夜兔戰傘備件推到屋簷邊。銀時只問了一句甜食還有沒有，火場已經開始塌陷。", scenarioPowerName: "萬事屋逆境連攜", scenarioPowerText: "本次遠征每回合全隊額外獲得 4 護甲。", scenarioPower: { id: "yorozuya-last-stand", effect: "turnBlock", amount: 4 } },
    { id: "gintama-final-war", name: "銀魂", subtitle: "最終決戰", intro: "白光散去，江戶終端塔在黎明前裂成兩半。阿爾塔納光流從街道升起，銀時、高杉與桂重新站到同一條戰線，虛在光柱中央等待最後一次斬擊。", recruitmentPool: ["gintoki-sakata", "shinpachi-shimura", "kagura-yato", "kotaro-katsura", "shinsuke-takasugi", "toshirou-hijikata", "sougo-okita", "tsukuyo-hyakka", "chu-xuan", "clone-zheng-zha"], normal: ["gintama-naraku-streets", "gintama-liberation-raid"], elite: ["gintama-altana-core"], miniboss: "gintama-utsuro-shadow", boss: "gintama-final-utsuro", eventTitle: "松陽殘光與阿爾塔納封鎖", eventText: "桂拆開最後的爆破路線，高杉把刀尖指向光柱，銀時把木刀扛回肩上。這次不是為了拯救時代，是為了把人帶回來。", scenarioPowerName: "攘夷終局斬線", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "joyo-final-blade-line", effect: "attackBonus", amount: 5 } },
    { id: "avengers-new-york", name: "復仇者聯盟", subtitle: "紐約之戰", intro: "白光散去，曼哈頓上空被宇宙魔方撕開藍色裂縫。齊塔瑞軍團從史塔克大樓頂端傾瀉而下，主神要求中洲隊協助復仇者在核彈抵達前關閉傳送門。", recruitmentPool: ["tony-stark", "steve-rogers", "thor-odinson", "bruce-banner-hulk", "natasha-romanoff", "clint-barton", "zero", "ba-wang", "chu-xuan", "zhan-lan"], normal: ["avengers-times-square-swarm", "avengers-stark-tower-line"], elite: ["avengers-leviathan-run"], miniboss: "avengers-loki-scepter", boss: "avengers-portal-core", eventTitle: "神盾局封鎖線與宇宙魔方讀數", eventText: "破損通訊裡傳來神盾局撤離指令，史塔克大樓頂端的魔方讀數正在飆升。若能爭取幾分鐘，復仇者可以把整座城市重新組成一條戰線。", scenarioPowerName: "復仇者集結", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "avengers-assemble-protocol", effect: "attackBonus", amount: 4 } },
    { id: "batman-v-superman", name: "超人大戰蝙蝠俠", subtitle: "正義黎明", intro: "白光散去，大都會廢墟仍在雨夜裡冒煙。蝙蝠燈照向雲層，超人的身影停在城市上空，LexCorp正把恐懼、氪石與氪星遺骸推向同一場末日實驗。", recruitmentPool: ["clark-kent-superman", "bruce-wayne-batman", "diana-prince-wonder-woman", "chu-xuan", "zheng-zha", "zero", "ba-wang", "zhan-lan", "zhao-yingkong", "xiao-honglu"], normal: ["bvs-metropolis-ruins", "bvs-knightmare-line"], elite: ["bvs-kryptonite-yard"], miniboss: "bvs-lex-genesis", boss: "bvs-doomsday", eventTitle: "氪石矛與蝙蝠燈停戰線", eventText: "雨水淹過破碎港口，氪石武器箱與蝙蝠翼火控同時亮起。若能讓兩個象徵停下互相獵殺，真正的末日才會現形。", scenarioPowerName: "正義黎明停戰", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "justice-dawn-truce", effect: "attackBonus", amount: 4 } },
    { id: "devil-may-cry-5", name: "Devil May Cry 5", subtitle: "Qliphoth魔樹決戰", intro: "白光散去，紅墓市被Qliphoth魔樹撕成血色廢墟。尼祿、V與但丁分別從三條戰線逼近樹心，主神要求中洲隊在魔王完全吞下果實前打穿王座。", recruitmentPool: ["nero-dmc5", "v-dmc5", "dante-dmc5", "zhao-yingkong", "zero", "ba-wang", "song-tian", "kevin", "victor", "clone-zheng-zha"], normal: ["dmc-red-grave-streets", "dmc-qiliphoth-roots"], elite: ["dmc-riot-hunt"], miniboss: "dmc-proto-angelo", boss: "dmc-urizen", eventTitle: "Devil May Cry事務所的臨時委託", eventText: "破損電話亭裡傳來妮可的聲音，武器箱、Devil Breaker備件與但丁留下的帳單一起砸在地上。選擇支援路線，會改變這次遠征的連段節奏。", scenarioPowerName: "Stylish連段評級", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "stylish-combo-rating", effect: "attackBonus", amount: 5 } },
    { id: "final-destination", name: "死神來了", subtitle: "死亡設計", intro: "白光散去，眾人站在爆裂前一秒的高速公路中央。每一塊玻璃、每一滴油、每一道煞車聲都像提前寫好的判決。", recruitmentPool: ["zhan-lan", "xiao-honglu", "chu-xuan", "zero", "zhao-yingkong", "cheng-xiao", "liu-yu", "lin-juntian", "naya", "sarah"], normal: ["fd-highway-premonition", "fd-theater-trap"], elite: ["fd-chain-reaction"], miniboss: "fd-design-lock", boss: "fd-final-list", eventTitle: "預感碎片與安全出口", eventText: "倖存者留下的路線圖被燒掉一半，仍能看出下一次事故的順序。改變一個節點，死亡會立刻重排。", scenarioPowerName: "死亡設計預判", scenarioPowerText: "本次遠征每回合全隊額外獲得 3 護甲。", scenarioPower: { id: "premonition-loop", effect: "turnBlock", amount: 3 } },
    { id: "jinyong-heroic-peak", name: "金庸武俠", subtitle: "襄陽與華山", intro: "白光散去，襄陽城頭戰鼓正急。江湖高手在城內結盟，華山劍意卻從遠處壓下，像要把整個武林拖進最後一次論劍。", recruitmentPool: ["luo-yinglong", "qi-tengyi", "cheng-xiao", "zhao-yingkong", "zhang-heng", "ming-yanwei", "chu-xuan", "xiao-honglu", "shiva-gangtian", "song-tian"], normal: ["jy-xiangyang-vanguard", "jy-poison-inn"], elite: ["jy-tomb-shadow-line"], miniboss: "jy-five-absolute-duel", boss: "jy-mount-hua-master", eventTitle: "九陰殘卷與襄陽軍旗", eventText: "殘卷被壓在染血軍旗下，旁邊是郭靖留下的守城令。取武學，或守城，最後都會導向華山。", scenarioPowerName: "武林盟誓", scenarioPowerText: "本次遠征所有攻擊牌傷害 +4。", scenarioPower: { id: "wulin-manual-focus", effect: "attackBonus", amount: 4 } },
    { id: "pacific-rim-breach", name: "環太平洋", subtitle: "香港破碎穹頂", intro: "白光散去，香港海面被怪獸骨脊劃開。破碎穹頂警報全線亮紅，獵人機甲正從維修架上墜入暴雨，主神要求中洲隊在裂隙完全擴張前守住城市。", recruitmentPool: ["raleigh-becket", "mako-mori", "stacker-pentecost", "herc-hansen", "luo-gandao", "clone-luo-gandao", "ba-wang", "wang-xia", "chu-xuan", "zero"], normal: ["pacrim-hong-kong-docks", "pacrim-shatterdome-breach"], elite: ["pacrim-double-event"], miniboss: "pacrim-otachi-airlift", boss: "pacrim-breach-slattern", eventTitle: "神經共感駕駛艙與核爆授權", eventText: "破碎穹頂最後一套神經共感駕駛艙仍在閃爍，旁邊是只會用一次的裂隙核爆授權。上機，或把城市留給怪獸。", scenarioPowerName: "獵人機甲同步", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "jaeger-drift-sync", effect: "attackBonus", amount: 5 } },
    { id: "fury-road-war-rig", name: "瘋狂麥斯", subtitle: "狂怒公路", intro: "白光散去，戰爭車正衝進沙暴前緣。引擎、鼓點與追兵的嘶吼擠滿耳膜，芙莉歐莎把方向盤打死，主神只標出一句：護送車隊穿過要塞回頭路。", recruitmentPool: ["max-rockatansky", "imperator-furiosa", "nux-war-boy", "capable", "li-shuaixi", "li-xiaoyi", "ba-wang", "wang-xia", "zero", "zhao-yingkong"], normal: ["fury-canyon-ambush", "fury-sandstorm-run"], elite: ["fury-bullet-farm-siege"], miniboss: "fury-polecat-swarm", boss: "fury-citadel-chase", eventTitle: "戰爭車油箱與綠洲種子", eventText: "油箱漏得像傷口，種子袋被卡帕布護在懷裡。繼續逃，只會被耗死；回頭殺穿要塞，才有真正的路。", scenarioPowerName: "狂怒公路衝刺", scenarioPowerText: "本次遠征第一回合全隊額外獲得 12 護甲。", scenarioPower: { id: "war-rig-breakthrough", effect: "openingBlock", amount: 12 } },
    { id: "resident-evil-6-c-virus", name: "生化危機6", subtitle: "全球C病毒戰線", intro: "白光散去，總統演說廳的屍潮已經撞碎安檢門。Tall Oaks、東歐戰區、蘭祥四塔與海底基地的警報同時在主神視野裡亮起，C病毒正在把整個世界推進同一場超大型感染戰。", recruitmentPool: ["leon-kennedy", "helena-harper", "chris-redfield", "piers-nivans", "jake-muller", "sherry-birkin", "ada-wong", "bsaa-agent", "zhan-lan", "chu-xuan"], normal: ["re6-tall-oaks-outbreak", "re6-edonia-warzone"], elite: ["re6-lanshiang-siege"], miniboss: "re6-ustanak-hunt", boss: "re6-haos-final", eventTitle: "抗體樣本與四塔指揮密鑰", eventText: "雪莉與傑克的抗體樣本被鎖進冷藏箱，旁邊是蘭祥四塔的指揮密鑰。拿到它們，才能把全球感染線重新壓回海底基地。", scenarioPowerName: "C病毒抗體窗口", scenarioPowerText: "本次遠征所有攻擊牌傷害 +5。", scenarioPower: { id: "c-virus-antibody-window", effect: "attackBonus", amount: 5 } },
    { id: "elden-ring-hell-run", name: "艾爾登法環", subtitle: "地獄難度 · 交界地十王", intro: "白光散去，賜福沒有照亮道路，只照出十個頭目的名字。主神把交界地壓縮成一條地獄級遠征線：每個戰鬥節點都可能抽中碎星、血王、黑劍、腐敗女神或艾爾登獸。", recruitmentPool: ["tarnished-elden-lord", "melina-kindling-maiden", "ranni-dark-moon", "blaidd-half-wolf", "millicent-valkyrie", "alexander-warrior-jar", "black-knife-tiche", "nepheli-loux", "zheng-zha", "chu-xuan"], normal: ["er-radahn-festival", "er-morgott-throne"], elite: ["er-mohg-dynasty"], miniboss: "er-maliketh-death", boss: "er-radagon-elden-throne", difficultyClass: "super-hard", hellBossPool: ["er-radahn-festival", "er-morgott-throne", "er-fire-giant-forge", "er-godskin-temple", "er-mohg-dynasty", "er-placidusax-storm", "er-maliketh-death", "er-malenia-haligtree", "er-godfrey-ashen-capital", "er-radagon-elden-throne"], eventTitle: "賜福、淚滴與大盧恩裂片", eventText: "賜福旁的光點不再指向安全路線，而是指向下一個頭目。仿身淚滴骨灰、靈藥聖杯瓶與破碎大盧恩只能支撐一次地獄級衝刺。", scenarioPowerName: "大盧恩超載", scenarioPowerText: "本次遠征所有攻擊牌傷害 +7。", scenarioPower: { id: "great-rune-overload", effect: "attackBonus", amount: 7 } },
    { id: "jujutsu-kaisen-shibuya", name: "咒術回戰", subtitle: "原作主線 · 澀谷結界到新宿決戰", intro: "白光散去，澀谷站地下五層被帳封死。主神把咒胎戴天、真人、京都交流會、懷玉玉折、澀谷事變、死滅回游與新宿決戰壓縮成一條咒力主線；獄門疆在地鐵深處倒數，五條悟的取得條件只剩一句：打破封印。", recruitmentPool: ["yuji-itadori", "megumi-fushiguro", "nobara-kugisaki", "yuta-okkotsu", "maki-zenin", "toge-inumaki", "panda-jjk", "nanami-kento", "aoi-todo", "choso", "hakari-kinji", "higuruma-hiromi"], normal: ["jjk-fearsome-womb", "jjk-vs-mahito", "jjk-culling-colony"], elite: ["jjk-goodwill-hanami", "jjk-hidden-inventory-toji", "jjk-shibuya-jogo", "jjk-shibuya-dagon"], miniboss: "jjk-mahoraga-ritual", boss: "jjk-sukuna-shinjuku", eventTitle: "獄門疆裏門", eventText: "澀谷地下層的獄門疆殘片忽然震動。主神沒有顯示獎勵點，只顯示一個隱藏人物判定：打破封印，回收六眼無下限。", scenarioPowerName: "黑閃連續校準", scenarioPowerText: "本次遠征所有攻擊牌傷害 +6。", scenarioPower: { id: "black-flash-chain-window", effect: "attackBonus", amount: 6 }, hiddenProtagonistId: "satoru-gojo", eventChoices: { stage1: [{ id: "jjk-prison-realm-sense", title: "追蹤獄門疆縫隙", text: "讓伏黑的影子、乙骨的咒力與楚軒的演算一起鎖定封印背面的裂口。" }, { id: "jjk-shibuya-civilian-route", title: "先打開民眾撤離線", text: "把普通人從帳裡拉出去，降低結界壓力，再回頭處理獄門疆。" }, { id: "jjk-kenjaku-barrier-read", title: "反讀羂索結界", text: "直接追蹤幕後操盤者留下的規則痕跡，冒險改寫事件判定。" }], stage2: { "jjk-prison-realm-sense": [{ id: "jjk-back-gate-resonance", title: "共鳴裏門", text: "用天逆鉾碎片與黑繩殘痕模擬裏門，把封印內外的時間差撬開。" }, { id: "jjk-limitless-voice", title: "聽見無下限回聲", text: "獄門疆內傳來被壓低的咒力回聲，像有人在等你們找對角度。" }], "jjk-shibuya-civilian-route": [{ id: "jjk-nanami-overtime-line", title: "接上七海加班線", text: "用十劃咒法標記安全路線，讓撤離隊伍不再被咒靈潮截斷。" }, { id: "jjk-todo-switch-route", title: "東堂換位救援", text: "拍手聲在地下站台連續響起，把被困者與突擊隊交換到不同出口。" }], "jjk-kenjaku-barrier-read": [{ id: "jjk-barrier-rule-crack", title: "破解結界規則", text: "把死滅回游的點數規則提前套入澀谷帳，從規則內部打出漏洞。" }, { id: "jjk-mahoraga-risk-line", title: "借用適應風險", text: "短暫引入魔虛羅的適應邏輯，讓封印也必須面對被解讀的可能。" }] }, stage3: { "jjk-back-gate-resonance": [{ id: "jjk-break-prison-realm", title: "打破獄門疆", text: "以天逆鉾碎片撬開術式，讓黑閃窗口與裏門共振，一口氣把五條悟拉回戰場。" }, { id: "jjk-steal-prison-shard", title: "取走獄門疆殘片", text: "不強行救人，只把裂下的封印殘片轉成開局情報與裝備。" }], "jjk-limitless-voice": [{ id: "jjk-break-prison-realm", title: "打破獄門疆", text: "跟著無下限的回聲定位內側坐標，用主神白光把封印判定打穿。" }, { id: "jjk-delay-gojo-rescue", title: "延後救援", text: "把救援坐標保存到下一次節點，換取一次較安全的遠征強化。" }], "jjk-nanami-overtime-line": [{ id: "jjk-overtime-evacuation", title: "完成加班撤離", text: "七海的七三分線切開封鎖點，隊伍換取更多支線與壓力恢復。" }, { id: "jjk-break-prison-realm", title: "打破獄門疆", text: "撤離完成後，所有人把最後窗口壓回封印點，強行救出五條悟。" }], "jjk-todo-switch-route": [{ id: "jjk-boogie-feint", title: "不義遊戲佯攻", text: "用換位節奏騙過咒靈潮，取得本次遠征的攻擊強化。" }, { id: "jjk-break-prison-realm", title: "打破獄門疆", text: "拍手換位把獄門疆帶到破術位置，下一擊直接砸向封印核心。" }], "jjk-barrier-rule-crack": [{ id: "jjk-culling-rule-hack", title: "殖民規則改寫", text: "把結界漏洞轉成主神承認的支線獎勵，但會引來額外詛咒。" }, { id: "jjk-break-prison-realm", title: "打破獄門疆", text: "用改寫後的規則把獄門疆判定成可攻擊目標，救援條件成立。" }], "jjk-mahoraga-risk-line": [{ id: "jjk-mahoraga-adaptive-guard", title: "適應防線", text: "讓隊伍本次遠征獲得更厚護甲，但精神壓力會被魔虛羅影子拖高。" }, { id: "jjk-break-prison-realm", title: "打破獄門疆", text: "趁封印開始適應你們時反向適應它，將獄門疆敲出第一道真正裂痕。" }] } }, eventOutcomes: { "jjk-break-prison-realm": { title: "獄門疆破碎", text: "裏門被撬開，封印判定崩落。五條悟以隱藏人物身份加入隊伍，無下限把整條遠征路線重新照亮。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "prison-realm-break", effect: "attackBonus", amount: 6 }] }, "jjk-steal-prison-shard": { title: "殘片入手", text: "你們沒有救出五條悟，但獄門疆殘片被主神轉化為傳說咒具。", effects: [{ type: "legendary-equipment" }, { type: "run-power", id: "prison-realm-shard-route", effect: "openingBlock", amount: 10 }] }, "jjk-delay-gojo-rescue": { title: "救援坐標保存", text: "五條悟的聲音暫時遠去，隊伍獲得一次更穩定的黑閃窗口。", effects: [{ type: "scenario-power" }, { type: "side-story", amount: 1 }] }, "jjk-overtime-evacuation": { title: "澀谷撤離成功", text: "民眾從帳縫中撤出，隊伍壓力下降，支線判定補回一格。", effects: [{ type: "heal", amount: 0.18, stressRelief: 18 }, { type: "side-story", amount: 1 }] }, "jjk-boogie-feint": { title: "拍手佯攻成立", text: "不義遊戲讓咒靈潮連續撲空，隊伍本次遠征攻擊節奏提高。", effects: [{ type: "run-power", id: "boogie-woogie-feint", effect: "attackBonus", amount: 4 }, { type: "rare-card" }] }, "jjk-culling-rule-hack": { title: "規則漏洞到手", text: "結界規則被短暫改寫，主神承認支線獎勵，但詛咒也跟著寫進牌組。", effects: [{ type: "side-story", amount: 2 }, { type: "curse" }] }, "jjk-mahoraga-adaptive-guard": { title: "適應護牆", text: "魔虛羅的法輪影子替隊伍擋住一次結界反噬，代價是全隊精神壓力升高。", effects: [{ type: "run-power", id: "mahoraga-adaptive-guard", effect: "turnBlock", amount: 7 }, { type: "stress", amount: 24 }] } } }
    ,
    { id: "fullmetal-alchemist-finale", name: "鋼之鍊金術師FA", subtitle: "最終決戰 · 約定之日", intro: "白光散去，中央市地下的國土鍊成陣已經啟動。瓶中小人準備吞下日蝕與整個國家的靈魂，愛德華、阿爾馮斯、馬斯坦古、斯卡與霍恩海姆正在把最後一條反制線推到真理之門前。", recruitmentPool: ["alphonse-elric", "roy-mustang", "riza-hawkeye", "scar-ishvalan", "izumi-curtis", "van-hohenheim", "chu-xuan", "qi-tengyi", "zhan-lan", "zheng-zha"], normal: ["fma-central-mannequin-vault", "fma-sacrifice-array-lab"], elite: ["fma-pride-shadow-hall"], miniboss: "fma-bradley-palace-gate", boss: "fma-father-final-eclipse", eventTitle: "反國土鍊成陣", eventText: "霍恩海姆預埋的靈魂點亮地脈，斯卡兄長的反轉陣正在成形。若能讓愛德與阿爾抵達真理之門前，瓶中小人的神格會被等價交換拖回人間。", scenarioPowerName: "反國土鍊成陣", scenarioPowerText: "本次遠征每回合全隊額外獲得 6 護甲，第一回合額外抽 1 張牌。", scenarioPower: { id: "reverse-nationwide-circle", effect: "turnBlock", amount: 6 }, hiddenProtagonistId: "edward-elric", eventChoices: { stage1: [{ id: "fma-counter-circle-entry", title: "啟動反國土鍊成陣", text: "讓霍恩海姆的賢者石靈魂、斯卡的逆轉陣與楚軒的節點演算同步，從地脈底部反咬瓶中小人。" }, { id: "fma-mustang-fireline", title: "打開馬斯坦古火線", text: "以莉莎標記氧氣路徑，讓焰之鍊金術把人偶兵潮切成可突破的通道。" }, { id: "fma-sacrifice-lab-route", title: "奪回人柱實驗室", text: "回頭封鎖金牙醫師的人柱陣，避免主神把隊伍也計入祭品位置。" }], stage2: { "fma-counter-circle-entry": [{ id: "fma-hohenheim-soul-grid", title: "接上霍恩海姆靈魂網", text: "五十萬靈魂的坐標沿著地脈亮起，反制陣第一次壓過日蝕陰影。" }, { id: "fma-scar-brother-array", title: "完成逆轉鍊成陣", text: "斯卡把兄長筆記中的破壞與重構補完，讓國土鍊成陣出現反向流。" }], "fma-mustang-fireline": [{ id: "fma-hawkeye-oxygen-mark", title: "霍克愛氧氣標記", text: "鷹眼副官把每個火力窗口標出，馬斯坦古只需要一個響指。" }, { id: "fma-bradley-duel-screen", title: "總統府門前牽制", text: "以白兵戰牽住布拉德雷，讓火線不被最強之眼切斷。" }], "fma-sacrifice-lab-route": [{ id: "fma-gold-doctor-lockdown", title: "封住金牙醫師", text: "先毀掉人體鍊成陣，阻止更多人柱判定被拖進主神任務。" }, { id: "fma-pride-shadow-bait", title: "誘出普萊德影子", text: "用人偶兵倉當餌，把普萊德從瓶中小人身邊拉開。" }] }, stage3: { "fma-hohenheim-soul-grid": [{ id: "fma-return-alphonse-body", title: "奪回阿爾身體", text: "愛德以自己的真理之門作為代價，阿爾的身體從門後回到戰場，瓶中小人的神格開始崩落。" }, { id: "fma-soul-grid-overload", title: "靈魂網超載", text: "不先救阿爾，直接把霍恩海姆靈魂網推到過載，換取本次遠征的穩定防線。" }], "fma-scar-brother-array": [{ id: "fma-return-alphonse-body", title: "奪回阿爾身體", text: "逆轉陣打穿國土鍊成，愛德抓住真理門縫，把阿爾馮斯完整帶回來。" }, { id: "fma-reverse-circle-reward", title: "保留逆轉陣圖", text: "把反國土鍊成陣拓印成主神承認的鍊金術強化，放棄立即救援窗口。" }], "fma-hawkeye-oxygen-mark": [{ id: "fma-mustang-father-burn", title: "焚穿瓶中小人外殼", text: "馬斯坦古沿著莉莎標記的氧氣線連續點火，逼出父親的賢者石核心。" }, { id: "fma-fireline-evacuation", title: "火線掩護撤離", text: "把火線改成撤離牆，保住中央市平民與支線判定。" }], "fma-bradley-duel-screen": [{ id: "fma-bradley-eye-break", title: "打碎最強之眼節奏", text: "以多點佯攻讓布拉德雷的最強之眼失去唯一解，換取對 Boss 的破甲窗口。" }, { id: "fma-mustang-father-burn", title: "焚穿瓶中小人外殼", text: "布拉德雷被牽制後，馬斯坦古把火線推回父親本體。" }], "fma-gold-doctor-lockdown": [{ id: "fma-human-sacrifice-denied", title: "拒絕人柱判定", text: "人柱陣被拆除，主神無法把隊伍列入祭品，遠征代價下降。" }, { id: "fma-return-alphonse-body", title: "奪回阿爾身體", text: "實驗室封鎖後，阿爾的靈魂信號終於能被真理之門接回。" }], "fma-pride-shadow-bait": [{ id: "fma-pride-shadow-cage", title: "封住普萊德影籠", text: "普萊德的影子被困在臨時鍊成牆裡，隊伍換取一件傳說鍊金裝備。" }, { id: "fma-soul-grid-overload", title: "靈魂網超載", text: "用影子作導線把反制陣推到更高功率，但所有人都會承受真理門回聲。" }] } }, eventOutcomes: { "fma-return-alphonse-body": { title: "等價交換成立", text: "愛德犧牲自己的真理之門，阿爾馮斯的身體回到戰場。瓶中小人被反國土鍊成陣拖回人間，愛德以隱藏主角身份加入隊伍。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "equivalent-exchange-route", effect: "attackBonus", amount: 6 }], rewards: ["隱藏角色：愛德華·艾力克", "支線劇情 +2", "本次遠征攻擊 +6"], costs: ["愛德失去自己的真理之門，鍊金術路線改為團隊支援。"], storyImpact: "阿爾不再只是鎧甲靈魂，鋼鍊最終決戰被改寫成兄弟都活著離開真理之門的路線。", worldState: "中央市地脈穩定，國土鍊成陣反向崩解，瓶中小人的神格判定被主神抹除。" }, "fma-soul-grid-overload": { title: "靈魂網過載", text: "霍恩海姆的靈魂網承受過量負荷，隊伍換來穩定防線，但阿爾的救援窗口被延後。", effects: [{ type: "scenario-power" }, { type: "stress", amount: 24 }], rewards: ["劇本增益：反國土鍊成陣"], costs: ["全隊壓力 +24", "阿爾身體暫未奪回"], storyImpact: "瓶中小人被迫提前防守，中央市得以撐過第一輪日蝕。", worldState: "地脈仍在發光，但真理之門另一側的呼喚變得更遠。" }, "fma-reverse-circle-reward": { title: "逆轉陣圖入手", text: "斯卡兄長的研究被完整拓印，主神承認它可轉化為鍊金術強化。", effects: [{ type: "rare-card" }, { type: "side-story", amount: 1 }], rewards: ["稀有牌獎勵", "支線劇情 +1"], costs: ["失去立即奪回阿爾身體的窗口"], storyImpact: "伊修瓦爾研究不再只是復仇遺物，而成為阻止國土鍊成的共同工具。", worldState: "逆轉陣圖被保存進主神資料庫，後續遠征可抽到鍊金戰術。" }, "fma-mustang-father-burn": { title: "火線焚穿神格", text: "馬斯坦古的火焰燒穿瓶中小人的外殼，父親必須提前暴露賢者石核心。", effects: [{ type: "run-power", id: "mustang-fireline-window", effect: "attackBonus", amount: 5 }, { type: "reward-points", amount: 900 }], rewards: ["本次遠征攻擊 +5", "獎勵點 +900"], costs: ["火線耗氧，平民撤離壓力上升"], storyImpact: "羅伊不再只是復仇者，他把怒火壓成能救人的戰術窗口。", worldState: "中央市地下被火光照亮，瓶中小人的防禦第一次出現裂口。" }, "fma-fireline-evacuation": { title: "中央市撤離線", text: "火焰沒有追擊父親，而是變成平民撤離牆。隊伍傷勢恢復，支線判定補回。", effects: [{ type: "heal", amount: 0.18, stressRelief: 18 }, { type: "side-story", amount: 1 }], rewards: ["全隊恢復與壓力下降", "支線劇情 +1"], costs: ["錯過一次 Boss 破甲窗口"], storyImpact: "中央市不再只是祭品地圖，平民被拉出國土鍊成陣的邊界。", worldState: "撤離路線被火線標亮，主神將本次救援記為正面劇情改寫。" }, "fma-bradley-eye-break": { title: "最強之眼失焦", text: "多點佯攻讓布拉德雷的預判被迫分裂，隊伍獲得對 Boss 的破甲節奏。", effects: [{ type: "run-power", id: "ultimate-eye-break", effect: "attackBonus", amount: 4 }, { type: "damage-fraction", amount: 0.18 }], rewards: ["本次遠征攻擊 +4"], costs: ["全隊生命被布拉德雷反擊削低"], storyImpact: "最強之眼仍能看見攻擊，卻第一次看不見唯一的勝利路線。", worldState: "總統府門前的軍刀節奏被打亂，主戰場壓力下降。" }, "fma-human-sacrifice-denied": { title: "人柱判定被拒絕", text: "金牙醫師的人體鍊成陣被封死，主神也無法再把隊伍塞進祭品名單。", effects: [{ type: "heal", amount: 0.12, stressRelief: 12 }, { type: "run-power", id: "sacrifice-denied", effect: "openingBlock", amount: 10 }], rewards: ["全隊恢復與壓力下降", "開場護甲 +10"], costs: ["少拿一份高風險獎勵點"], storyImpact: "人柱不再只是被擺上棋盤的材料，隊伍把劇本規則從根部拒絕。", worldState: "第五研究所的鍊成陣熄滅，祭品數量被永久改寫。" }, "fma-pride-shadow-cage": { title: "普萊德影籠封鎖", text: "普萊德的影子被鍊成牆切成數段，主神把影籠殘片轉化為傳說裝備。", effects: [{ type: "legendary-equipment" }, { type: "stress", amount: 18 }], rewards: ["傳說裝備"], costs: ["全隊壓力 +18"], storyImpact: "傲慢第一次被迫停在牆內，瓶中小人的護衛線被拆掉一層。", worldState: "中央地下的影子變短，隊伍後續路線更容易鎖定父親本體。" } } }
  ];

  const scenarioOpenings = {
    alien: {
      title: "消失的倒數",
      premise: "狹小的鋼鐵艙室裡，陌生的儀器嗡嗡作響。四名老手站了起來，腳邊還躺著十一個新人。張杰數了第二遍，臉色變了。",
      dialogue: [
        { speaker: "主神", line: `任務目標已寫入手錶。${alienWatch.objective}。` },
        { speaker: "張杰", line: "上回進蜂巢才七個人。這次……十五個？" },
        { speaker: "鄭吒", line: "你們的錶也一樣嗎？時間那一欄，整個不見了。" },
        { speaker: "詹嵐", line: "等等，這行字裡有說過，船上只有一隻嗎？" }
      ],
      briefing: {
        leader: "先叫醒地上的人。誰還記得電影裡有沒有這個場景？",
        analyst: "主神把十五個人塞進這麼小的空間。兩人一組往外走，我殿後。",
        scene: [
          "別敲了。這頭碰一下鋼板，那頭連回音都聽得一清二楚。",
          "這幾台儀器我都沒見過。手收回來，先別碰開關。",
          "抬頭。連頂上也是鋼板，剛才那一聲就是從上面傳來的。"
        ],
        story: [
          "在蜂巢，錶上還寫著馬修的名字。這次連該跟誰走都沒說。",
          "這個故事我記得。可我記得的那艘船上，沒這麼多人。",
          "先別管故事裡誰能活到最後。誰知道現在船上還有多少人？"
        ],
        enemy: [
          "敵人流出來的血能蝕穿鋼板。靠得太近，打中牠也得受傷。",
          "看好頭頂。敵人要是沿著天花板過來，地上連影子也未必看得見。",
          "遇敵先看退路。誰也別讓牠把我們堵在這種小房間裡。"
        ],
        reply: [
          "主神只用了幾個字，就要我們把整艘船搜一遍。",
          "我居然開始懷念蜂巢那塊錶了。至少那時還知道要撐多久。",
          "你們有沒有聽見？剛才我們一停下來，外面的腳步聲也停了。"
        ]
      },
      panels: [
        { enemyId: "facehugger", title: "休眠卵室", text: "燈光一排排熄滅，透明卵囊裡的陰影隨著腳步聲收縮。" },
        { enemyId: "alien-warrior", title: "通風管回聲", text: "金屬牆後傳來刮擦聲，酸味從縫隙滲出。" },
        { enemyId: "alien-queen", title: "皇后產卵室", text: "飛船深處的熱霧裡，有什麼龐然大物正守著整座巢穴。" }
      ]
    },
    juon: {
      title: "怨念宅邸",
      premise: "眾人落在一條潮濕小巷，身後的門牌無論怎麼看都像剛被人擦過。主神沒有說明敵人，只給出倒數與一句話：進入宅邸，活過詛咒。",
      dialogue: [
        { speaker: "主神", line: "七日內解除詛咒核心。離開宅邸範圍者，判定任務失敗。" },
        { speaker: "鄭吒", line: "別進屋。先等等……不對，門已經自己開了。" },
        { speaker: "詹嵐", line: "我聽見樓上有人哭，可精神感應裡那不是活人。" },
        { speaker: "楚軒", line: "從現在開始不許單獨行動。門、樓梯、鏡子，全部按危險源處理。" }
      ],
      panels: [
        { enemyId: "cursed-victim", title: "玄關的鞋印", text: "濕冷腳印從門口延伸到屋內，卻沒有回來的痕跡。" },
        { enemyId: "toshio-shadow", title: "閣樓貓聲", text: "天花板上傳來細小抓撓，像孩子，也像某種不該存在的東西。" },
        { enemyId: "kayako", title: "黑髮覆蓋", text: "樓梯盡頭的黑影拉長，整座房子像在慢慢合上眼睛。" }
      ]
    },
    "mummy-curse": {
      title: "亡者都城甦醒",
      premise: "黃沙像海浪一樣拍在眾人臉上，遠處的亡者之城從熱浪中浮現。主神提示只有短短幾行：找到古書，阻止祭司復活，支線線索自行判定。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止不死祭司完全復甦。支線：取得亡者黑經或太陽金經。" },
        { speaker: "齊騰一", line: "等等，這些墓文不是警告盜墓者，是警告活人不要喚醒下面的東西。" },
        { speaker: "鄭吒", line: "如果那本書真能救回同伴，我們就不能只把它當獎勵點看。" },
        { speaker: "蕭宏律", line: "越像希望的東西越會吃人。先確認出口，再談復活。" }
      ],
      panels: [
        { enemyId: "mummy-scarab", title: "聖甲蟲潮", text: "砂層突然塌陷，黑色蟲群像流動的墨水湧向火把。" },
        { enemyId: "anubis-guardian", title: "審判之門", text: "胡狼頭石像從壁畫裡踏出，黃沙在它腳下凝成戰斧。" },
        { enemyId: "immortal-priest", title: "不死祭司", text: "古書翻頁聲響起，祭壇上的影子第一次像活人一樣呼吸。" }
      ]
    },
    "jurassic-island": {
      title: "失控樂園",
      premise: "暴雨砸在觀光車頂，遠處電網一段段熄滅。主神的倒數與雷聲重疊：控制中心失聯，園區掠食者外逃，存活到撤離直升機抵達。",
      dialogue: [
        { speaker: "主神", line: "恢復控制中心電力，或抵達島北撤離點。任務時間：十二小時。" },
        { speaker: "霸王", line: "我看見圍欄倒了。那不是風刮倒的，是被什麼東西撞開的。" },
        { speaker: "零點", line: "樹林裡三個熱源，低姿態，高速度。它們知道怎麼包抄。" },
        { speaker: "楚軒", line: "不要開槍吸引大型個體。先進遊客中心，找地圖和電力開關。" }
      ],
      panels: [
        { enemyId: "compy-pack", title: "遊客中心斷電", text: "應急燈閃爍，展示玻璃後的陰影成群掠過。" },
        { enemyId: "raptor-stalker", title: "迅猛龍圍欄", text: "鐵網被撕開一道縫，雨水把爪印沖得更深。" },
        { enemyId: "tyrannosaurus-rex", title: "暴龍雨夜", text: "雷光照亮道路盡頭，巨大的頭顱從雨幕中低下。" }
      ]
    },
    "abyssal-ark": {
      title: "深海寂號",
      premise: "投放結束時，眾人耳膜同時刺痛。窗外不是夜色，而是壓在玻璃上的深海。主神要求隊伍穿過失壓研究站，回收核心資料並封鎖深層艙門。",
      dialogue: [
        { speaker: "主神", line: "回收研究站核心資料。深層艙門開啟超過三分鐘，扣除全隊獎勵。" },
        { speaker: "王俠", line: "壓力讀數在跳。這裡不是壞一扇門的問題，是整座站都快被海水壓扁。" },
        { speaker: "詹嵐", line: "外面有東西繞著我們游，可精神波形像人，又不像人。" },
        { speaker: "楚軒", line: "不要追求全探索。先標記氧氣站，任何回聲都可能是誘導。" }
      ],
      panels: [
        { enemyId: "drowned-diver", title: "淹水氣閘", text: "破裂面罩貼在艙門上，像有人從外面敲門。" },
        { enemyId: "pressure-wraith", title: "壓力幽影", text: "海水擠壓玻璃，黑影在探照燈外一閃而過。" },
        { enemyId: "leviathan-core", title: "利維坦核心", text: "研究站底層的心跳聲與海溝一起震動。" }
      ]
    },
    "evernight-castle": {
      title: "血月獵宴",
      premise: "血月升起時，城堡大門在眾人身後合攏。宴會廳傳來掌聲，像是主人已經等候多時。主神只標出一個目標：在黎明前殺死王座上的怪物。",
      dialogue: [
        { speaker: "主神", line: "黎明前擊殺夜之君王。未進入王座廳者，視為被獵殺。" },
        { speaker: "趙櫻空", line: "屋頂、窗簾後、樓梯下都有呼吸聲。它們不是包圍，是在挑選獵物。" },
        { speaker: "鄭吒", line: "那就讓它們選錯。中洲隊不是送上門的晚餐。" },
        { speaker: "亞當", line: "別被挑釁分開。血族最喜歡把勇氣變成孤立。" }
      ],
      panels: [
        { enemyId: "blood-thrall", title: "血雨庭院", text: "雨水落在石板上，濺起的卻是暗紅色水花。" },
        { enemyId: "blood-countess", title: "血月舞廳", text: "無人樂隊開始演奏，舞池中央只剩伯爵夫人的影子。" },
        { enemyId: "night-sovereign", title: "永夜王座", text: "王座背後的月光像一把刀，切開整座古堡。" }
      ]
    },
    "demon-frontier": {
      title: "複製體交鋒",
      premise: "主神廣場碎成無數漂浮平台，另一支隊伍站在裂縫對面。黑炎照亮那張與鄭吒相同的臉。這一次，任務目標沒有怪物名稱，只有四個字：擊敗對方。",
      dialogue: [
        { speaker: "主神", line: "本場無撤離點。勝利條件：對方主戰成員失去戰鬥能力。" },
        { speaker: "複製體鄭吒", line: "你還在護著所有人？那你很快就會知道，救不了的人越多，死得越快。" },
        { speaker: "鄭吒", line: "我不需要變成你，才證明我能活下去。" },
        { speaker: "複製體楚軒", line: "語言結束。接下來用損耗率說明哪一邊更接近正確。" }
      ],
      panels: [
        { enemyId: "black-flame-shard", title: "黑炎墜落點", text: "廣場裂縫裡升起黑色火舌，像另一條時間線的傷口。" },
        { enemyId: "causality-commander", title: "鏡像封鎖線", text: "每一次前進都被提前計算，彈道在你抬腳前已經抵達。" },
        { enemyId: "devil-zheng-avatar", title: "黑炎終局", text: "黑炎中的人影抬起頭，所有退路同時燃燒。" }
      ]
    },
    "main-god-trial": {
      title: "白光抹殺令",
      premise: "白光沒有把眾人送往電影世界，而是停在一片沒有邊界的空間。倒數從頭頂亮起，主神的聲音第一次不再中立。",
      dialogue: [
        { speaker: "主神", line: "異常成長確認。抹殺程序啟動。倒數結束前，清除終局投影。" },
        { speaker: "詹嵐", line: "沒有外界、沒有生命反應……整個空間都像在盯著我們。" },
        { speaker: "楚軒", line: "它不是劇本敵人，是規則的執行端。能被標成目標，就代表能被破壞。" },
        { speaker: "鄭吒", line: "聽懂了。這次不逃，不躲，把主神丟下來的東西打碎。" }
      ],
      panels: [
        { enemyId: "white-light-oracle", title: "白光審訊室", text: "牆壁消失，只剩無數光束像審判席一樣排列。" },
        { enemyId: "cycle-arbiter", title: "輪迴仲裁席", text: "過去的戰鬥片段在空中反覆播放，像證據，也像刑具。" },
        { enemyId: "main-god-avatar", title: "終局核心", text: "巨大的白光核心降下陰影，所有聲音都被壓成靜默。" }
      ]
    },
    "starship-troopers": {
      title: "鐵血星河",
      premise: "白光散去時，登陸艙正從高空墜向橙色星球。艦隊在大氣層外被電漿火柱擊穿，地表成千上萬隻戰蟲抬頭，像整顆星球同時張開了嘴。",
      dialogue: [
        { speaker: "主神", line: "主線：定位並摧毀腦蟲巢穴。支線：保住機動步兵撤離信標。" },
        { speaker: "霸王", line: "這不是普通蟲子，是一支軍隊。牠們知道怎麼切斷火力線。" },
        { speaker: "王俠", line: "電漿軌跡來自高地。再不處理，天上的艦隊會被一艘艘打下來。" },
        { speaker: "楚軒", line: "不要跟蟲潮比消耗。找出集群指揮源，所有重火力留給巢穴入口。" }
      ],
      panels: [
        { enemyId: "st-warrior-bug", title: "登陸區蟲潮", text: "黑色甲殼從沙塵裡衝出，刀肢撞上步兵火線時像一排排開合的閘門。" },
        { enemyId: "st-plasma-bug", title: "電漿高地", text: "山脊上的巨蟲抬起腹腔，藍白火柱穿過雲層，遠處戰艦隨即墜落。" },
        { enemyId: "st-tanker-bug", title: "坦克蟲突破線", text: "重甲巨蟲碾碎岩石，腐蝕火流把整條防線燒成發亮的溝渠。" },
        { enemyId: "st-brain-bug", title: "腦蟲巢穴", text: "巢穴深處傳來精神壓迫，所有蟲群的行動在同一瞬間變得安靜而精準。" }
      ]
    },
    "avp-pyramid": {
      title: "南極金字塔",
      premise: "白光散去，眾人落在冰層深處的黑石祭室。牆壁像齒輪一樣移動，熱視光點在遠處一閃而過，巢穴深處的卵囊則開始一個接一個破裂。",
      dialogue: [
        { speaker: "主神", line: "主線：穿過金字塔並擊殺皇后。支線：取得獵人武器核心。" },
        { speaker: "零點", line: "三個熱源在上方移動，不像人類。牠們不是逃，是在選狩獵角度。" },
        { speaker: "趙櫻空", line: "牆體在重組。退路每三分鐘改變一次，慢的人會被分割。" },
        { speaker: "楚軒", line: "這是儀式場，也是孵化場。別讓獵人和巢穴同時把我們當目標。" }
      ],
      panels: [
        { enemyId: "avp-hatchling-swarm", title: "祭壇孵化室", text: "透明卵囊在冰藍光裡鼓動，小型寄生體沿著祭台裂縫成群爬出。" },
        { enemyId: "avp-grid-warrior", title: "移動金字塔", text: "黑石牆面翻轉，網紋甲殼的巢穴戰士貼著天花板伏低，等待下一次燈光熄滅。" },
        { enemyId: "avp-predator-hunter", title: "鐵血狩獵儀式", text: "隱形輪廓在寒霧裡顯形，肩炮的紅點依次掃過每個人的心口。" },
        { enemyId: "avp-alien-queen", title: "皇后產卵巢", text: "金字塔底層的巢穴撐開冰層，巨大皇后在酸霧中拖動整座產卵床。" }
      ]
    },
    "nightmare-elm": {
      title: "夢境殺局",
      premise: "白光散去，眾人站在安靜的郊區街道。路燈下的影子卻拉進了鍋爐房，所有人的腕表同時停在凌晨三點十七分。主神給出的倒數不是任務時間，而是入睡時間。",
      dialogue: [
        { speaker: "主神", line: "主線：在夢境核心中擊殺夢魘。任意主戰成員完全入睡，扣除全隊獎勵。" },
        { speaker: "詹嵐", line: "精神掃描被折回來了。這條街像一個閉合的夢，醒著的人也站在夢裡。" },
        { speaker: "蕭宏律", line: "別相信鐘、門牌和自己的記憶。夢會用最熟悉的東西把我們拆開。" },
        { speaker: "鄭吒", line: "那就把所有人綁在一起往前走。只要還有人醒著，就把他從夢裡拖回來。" }
      ],
      panels: [
        { enemyId: "elm-sleepwalker", title: "夢中教室", text: "課桌椅漂在半空，夢遊者拖著床單穿過黑板，嘴裡念著已經忘掉的童謠。" },
        { enemyId: "elm-boiler-phantom", title: "鍋爐房深層", text: "鐵管與走廊互相纏住，蒸汽裡傳來不屬於任何活人的笑聲。" },
        { enemyId: "elm-claw-shadow", title: "利爪夢境迷宮", text: "帽檐下沒有臉，只有利爪在牆面刮出刺耳火星，逼迫所有人越跑越困。" },
        { enemyId: "elm-freddy-core", title: "最後入夢", text: "整條街翻入鍋爐房，夢魘核心站在爐火前，等待第一個撐不住閉眼的人。" }
      ]
    },
    "lotr-war": {
      title: "中土決戰",
      premise: "白光散去，隊伍站在黑門焦土。天空被魔多火山燒成紅色，遠方的眼睛掃過戰場。主神要求中洲隊牽制索倫軍勢，直到魔戒線索抵達末日裂縫。",
      dialogue: [
        { speaker: "主神", line: "主線：拖住索倫軍勢並摧毀至尊魔戒。支線：守住黑門防線。" },
        { speaker: "鄭吒", line: "這不是恐怖片，是戰場。所有人靠近，別被大軍切開。" },
        { speaker: "楚軒", line: "敵方士氣依賴索倫之眼。先斬戒靈，保留爆發牌給黑門最後一波。" },
        { speaker: "羅應龍", line: "這裡的魔力濃度很高。若那只眼睛注視我們，護身法器未必撐得住。" }
      ],
      panels: [
        { enemyId: "moria-goblin-swarm", title: "摩瑞亞礦坑", text: "火把下方湧出成群哥布林，礦坑深處的鼓聲像是整座山在醒來。" },
        { enemyId: "nazgul-wraith", title: "戒靈掠空", text: "黑翼從雲層下俯衝，冰冷尖嘯讓戰線上的每一次呼吸都變得沉重。" },
        { enemyId: "balrog-flame", title: "凱薩督姆橋", text: "深淵火光照亮石橋，炎魔的火鞭劃過黑暗，把退路切成兩半。" },
        { enemyId: "sauron-eye", title: "索倫之眼", text: "火山與黑塔同時亮起，巨大的視線壓向戰場，像命令整個世界跪下。" }
      ]
    },
    "rumbling-finale": {
      title: "地鳴終局",
      premise: "白光散去時，隊伍站在搖晃的飛艇甲板。下方海岸已被地鳴踏碎，米卡莎抓緊圍巾，阿爾敏盯著終尾始祖的骨架，兵長把最後的雷槍遞過來。任務只有一條：在世界被踏平前阻止終尾始祖。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止地鳴抵達最後防線。支線：保住飛艇與雷槍補給。" },
        { speaker: "阿爾敏", line: "始祖本體藏在那副巨大骨架裡。先撕開歷代巨人的防線，我會找出接近核心的路。" },
        { speaker: "米卡莎", line: "如果艾連真的在那裡，我會親手做決定。請幫我爭取抵達他的時間。" },
        { speaker: "兵長", line: "別跟巨人比耐力。瞄準後頸，炸開蒸汽，打完就走。" },
        { speaker: "楚軒", line: "中洲隊負責切斷踏平路線，原作小隊負責終止始祖。行動開始。" }
      ],
      panels: [
        { enemyId: "rumbling-titan-line", title: "地鳴海岸線", text: "成排超大型巨人踏進海岸，海水被高熱蒸汽煮成白霧。" },
        { enemyId: "colossal-titan", title: "超大型巨人蒸汽牆", text: "巨掌壓下時連飛艇都被熱浪掀歪，厚重血肉逼迫所有攻擊集中後頸。" },
        { enemyId: "war-hammer-titan", title: "歷代巨人殘影", text: "硬質化長槍從骨架間刺出，戰槌般的白色殘影封住接近始祖的路。" },
        { enemyId: "founding-eren", title: "終尾始祖巨人", text: "巨大骨架橫貫戰場，歷代巨人的影子在肋骨間睜開眼睛。" }
      ]
    },
    "infinity-castle": {
      title: "無限城決戰",
      premise: "白光散去，眾人落在翻轉的無限城。琵琶聲切開樓層，炭治郎與富岡義勇追著無慘的氣味往下，柱們在不同房間攔住上弦。黎明前，鬼王不能離開這座城。",
      dialogue: [
        { speaker: "主神", line: "主線：黎明前擊殺鬼舞辻無慘。若無慘脫離無限城，任務失敗。" },
        { speaker: "炭治郎", line: "我聞得到無慘的氣味，但城在改變。請幫我們打穿通往下層的路。" },
        { speaker: "富岡義勇", line: "不要被鬼的再生拖慢。能斬斷的瞬間就一起出手。" },
        { speaker: "悲鳴嶼行冥", line: "黑死牟在前方。月之呼吸的斬擊範圍極廣，讓傷者退後。" },
        { speaker: "楚軒", line: "先處理月之呼吸持有者，再集中所有輸出壓過無慘的兩段再生。" }
      ],
      panels: [
        { enemyId: "infinity-castle-demon", title: "無限城鬼群", text: "斷裂的房間像階梯般翻轉，鬼影從每一道門縫裡爬出。" },
        { enemyId: "biwa-castle-demon", title: "鳴女空間術", text: "琵琶聲一響，天花板變成地面，撤退路線被整座城吞回黑暗。" },
        { enemyId: "upper-moon-demon", title: "上弦血鬼術", text: "血鬼術在長廊裡爆開，斷裂的肢體與牆面同時重新癒合。" },
        { enemyId: "kokushibo-moon-breath", title: "月之呼吸劍域", text: "月輪般的斬擊鋪滿長廊，持刀的上弦之一平靜地等待來敵。" },
        { enemyId: "muzan-kibutsuji", title: "鬼王無慘", text: "蒼白身影立在城底，血肉觸手像夜色本身一樣張開。" }
      ]
    },
    "naruto-final-valley": {
      title: "終末之谷決戰",
      premise: "白光散去，眾人站在終末之谷濕冷的石階上。瀑布兩側的巨像被查克拉照亮，鳴人與佐助已經踏上各自的石掌。戰爭剛結束，真正決定未來的一戰才開始。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止終末之谷決戰失控。支線：保住忍界聯軍的封印班。" },
        { speaker: "鳴人", line: "我會把他帶回來。不是靠說服，是靠把他所有退路都打碎。" },
        { speaker: "佐助", line: "擋在我面前的人，都會被舊世界一起斬斷。中洲隊也一樣。" },
        { speaker: "卡卡西", line: "別急著介入他們的核心交手。先清掉神樹殘骸，讓封印班接近谷底。" },
        { speaker: "楚軒", line: "佐助會先測試所有外援，再把鳴人逼入單挑。中洲隊只負責拆掉他能利用的戰場條件。" }
      ],
      panels: [
        { enemyId: "war-zetsu-swarm", title: "忍界聯軍崩線", text: "白色分身從泥水裡爬出，像戰爭仍不肯承認自己已經結束。" },
        { enemyId: "ten-tails-remnant", title: "神樹查克拉根", text: "神樹殘根從谷底抽動，吸走每一點查克拉與呼吸。" },
        { enemyId: "susanoo-guardian", title: "須佐殘影封鎖", text: "紫色骨甲在瀑布前展開，巨劍斬下時整座山谷同時亮起雷光。" },
        { enemyId: "final-valley-sasuke", title: "終末之谷佐助", text: "他站在石像掌心，輪迴眼沒有任何猶豫，只剩將世界重寫的決意。" }
      ]
    },
    "bleach-false-karakura": {
      title: "空座町終局",
      premise: "白光散去，空座町被轉移到一片靈子結界裡。城市像空殼一樣安靜，只有黑崎一護的刀與藍染的靈壓在相互逼近。浦原的封印術式尚未完成，中洲隊必須替最後的月牙爭取時間。",
      dialogue: [
        { speaker: "主神", line: "主線：拖住崩玉藍染直到封印術式完成。支線：守住空座町結界核心。" },
        { speaker: "黑崎一護", line: "這一刀之後，我可能再也回不到原本的狀態。所以上一秒之前，拜託你們撐住。" },
        { speaker: "藍染", line: "外來者也想站上同一個高度嗎？很好，讓我看看你們能理解到哪一層。" },
        { speaker: "浦原喜助", line: "封印只需要一個命中的空檔。問題是，在那之前別讓他進化到下一個形態。" },
        { speaker: "楚軒", line: "不要與鏡花水月比感知。固定戰場、交叉火力、用傷害驗證本體位置。" }
      ],
      panels: [
        { enemyId: "hollow-echo-swarm", title: "空座町虛群", text: "虛洞在街口打開，白骨面具一張張從黑暗裡擠出來。" },
        { enemyId: "arrancar-warrior", title: "破面殘軍", text: "響轉聲在樓頂連續炸開，白衣刀兵從不同角度切入防線。" },
        { enemyId: "hogyoku-aizen", title: "崩玉藍染", text: "他的白衣在靈壓裡裂開又重組，像是世界正在替他讓路。" },
        { enemyId: "transcendent-aizen", title: "超越者藍染", text: "水晶般的光翼展開，整座空座町的靈子都被壓成沉默。" }
      ]
    },
    "gintama-yoshiwara": {
      title: "吉原炎上",
      premise: "白光散去，地下吉原的夜色被火焰撕開。銀時握著洞爺湖木刀站上屋簷，神樂把戰傘扛在肩上，新八扶正眼鏡，月詠已經把苦無藏進袖口。夜王鳳仙在燃燒的高樓上等著日輪升起前的最後一戰。",
      dialogue: [
        { speaker: "主神", line: "主線：擊敗夜王鳳仙，保住吉原撤離線。支線：救出日輪與百華殘部。" },
        { speaker: "坂田銀時", line: "主神也好夜王也好，別把別人的家當成任務板。先把擋路的打飛，再談報酬。" },
        { speaker: "神樂", line: "那個老頭很硬，但夜兔的拳頭不是拿來數年紀的。阿銀，屋頂交給我！" },
        { speaker: "月詠", line: "百華會封住暗巷。中洲隊若能撐住正面，我會把鳳仙逼到能看見太陽的位置。" },
        { speaker: "楚軒", line: "火勢會縮短行動時間。先拆夜兔傭兵的護衛，再集中爆發處理夜王的再生。" }
      ],
      panels: [
        { enemyId: "yoshiwara-ronin", title: "吉原燃燒街", text: "燈籠一排排落進火裡，浪人打手沿著木橋堵住撤離人群。" },
        { enemyId: "yato-raider", title: "夜兔傭兵封街", text: "戰傘在火光中同時張開，傘尖的槍口對準屋簷上的每個人。" },
        { enemyId: "kamui-yato", title: "神威的笑", text: "紅髮少年站在崩塌梁柱上，像只是路過一場特別有趣的戰鬥。" },
        { enemyId: "hosen-night-king", title: "夜王鳳仙", text: "龐大的影子踏過火場，夜兔霸氣壓得整條吉原街道都在發抖。" }
      ]
    },
    "gintama-final-war": {
      title: "銀魂最終決戰",
      premise: "白光散去，江戶終端塔裂開，阿爾塔納光流像黎明前的海嘯往上湧。銀時、高杉與桂重新站到同一條斬線上，神樂與新八守住身後街道。虛站在光柱中央，像一個不肯結束的時代。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止虛重啟阿爾塔納核心。支線：保住江戶終端塔與撤離通道。" },
        { speaker: "高杉晉助", line: "我燒過很多東西，但這一次不是為了讓世界毀掉。那個人的影子，由我們親手斬斷。" },
        { speaker: "桂小太郎", line: "不是假髮，是桂。爆破路線已經完成，銀時，等你把正門打開。" },
        { speaker: "坂田銀時", line: "老師也好怪物也好，欠下的話今天都說完。剩下的，就用這把木刀結帳。" },
        { speaker: "楚軒", line: "虛的再生來自阿爾塔納核心。中洲隊負責壓制核心守衛，銀魂組切入本體。" }
      ],
      panels: [
        { enemyId: "naraku-assassin", title: "奈落暗殺街", text: "黑衣暗殺者從破碎屋簷落下，短刃在阿爾塔納光裡沒有反光。" },
        { enemyId: "liberation-army", title: "解放軍艦砲線", text: "外星裝甲兵推進街區，艦砲火光把江戶的黎明打成白色。" },
        { enemyId: "altana-core-guard", title: "阿爾塔納核心", text: "核心守衛在光流中不斷修復，像整座城市正替它呼吸。" },
        { enemyId: "utsuro-final", title: "虛 最終不死身", text: "白髮身影抬起刀，所有人的影子都被拉向同一個無底洞。" }
      ]
    },
    "avengers-new-york": {
      title: "紐約之戰",
      premise: "白光散去時，隊伍正站在翻覆的計程車旁。藍色光柱從史塔克大樓頂端貫穿雲層，齊塔瑞滑翔艇掠過街口，復仇者在不同方向同時壓向傳送門。主神的倒數貼在視野邊緣：關閉宇宙魔方通道，保住曼哈頓撤離線。",
      dialogue: [
        { speaker: "主神", line: "主線：關閉宇宙魔方傳送門。支線：協助復仇者保住三條平民撤離路線。" },
        { speaker: "托尼·史塔克", line: "我負責天上那批金屬垃圾。中洲隊，如果你們會打仗，就把地面火力往我標的位置推。" },
        { speaker: "史蒂夫·羅傑斯", line: "所有人分線推進，別讓敵人把街區切開。盾牌會先到最危險的位置。" },
        { speaker: "索爾", line: "那道裂縫借用了不該被打開的力量。雷霆會替你們清出通往高塔的路。" },
        { speaker: "楚軒", line: "敵軍受傳送門節點指揮。先切斷齊塔瑞指揮單元，再集中火力打碎魔方核心的穩定層。" }
      ],
      panels: [
        { enemyId: "chitauri-scout", title: "時代廣場突擊兵", text: "滑翔艇貼著玻璃幕牆掠過，能量矛把車流切成燃燒路障。" },
        { enemyId: "chitauri-leviathan", title: "利維坦穿城", text: "巨獸從雲層裂縫鑽出，龐大身軀沿著街谷碾過整排大樓。" },
        { enemyId: "loki-scepter", title: "洛基與權杖", text: "權杖光芒在高塔平台上閃動，幻影與嘲笑聲把近身路線變得不可靠。" },
        { enemyId: "tesseract-portal-core", title: "宇宙魔方核心", text: "藍色立方體懸在能量裝置中央，每一次脈動都讓更多外星艦影貼近天空。" }
      ]
    },
    "batman-v-superman": {
      title: "正義黎明",
      premise: "白光散去時，大都會廢墟被冷雨壓成灰色。蝙蝠燈投在雲層上，超人懸停在遠處，LexCorp的氪石貨櫃正被運往港口。主神沒有要求你們選邊，只標出一行字：阻止人類恐懼被路瑟加工成毀滅日。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止毀滅日完成進化。支線：讓超人與蝙蝠俠在末日降臨前停戰。" },
        { speaker: "布魯斯·韋恩", line: "這座城市已經為天上掉下來的力量付過代價。中洲隊，證明你們不是下一場災難。" },
        { speaker: "克拉克·肯特", line: "如果有人把恐懼當成武器，那就先拆掉武器。蝙蝠俠可以懷疑我，但不能讓路瑟決定明天。" },
        { speaker: "黛安娜·普林斯", line: "你們兩個若還想分出勝負，先活過真正的怪物。我的劍會指向毀滅日，不指向盟友。" },
        { speaker: "楚軒", line: "氪石不是終點，是誘導變量。路瑟需要兩個象徵互相消耗，然後用氪星遺骸完成創生艙反應。" }
      ],
      panels: [
        { enemyId: "lexcorp-mercenary", title: "LexCorp黑箱傭兵", text: "無標記裝甲車封住街口，槍口火光在雨幕裡像一排被擦亮的證據。" },
        { enemyId: "kryptonite-militia", title: "氪石武器倉", text: "鉛箱打開時，綠色光霧沿著地面蔓延，連超人的影子都短暫失去重量。" },
        { enemyId: "armored-batman-duel", title: "重裝蝙蝠對決", text: "鋼甲靴踩碎屋頂水泥，蝙蝠燈與熱視線在同一條雨線上交錯。" },
        { enemyId: "doomsday-abomination", title: "毀滅日", text: "氪星遺骸從創生艙裡站起來，骨刺與核火把整座港口照成白晝。" }
      ]
    },
    "devil-may-cry-5": {
      title: "Qliphoth魔樹決戰",
      premise: "白光撕開紅墓市上空時，魔樹根脈已經貫穿街區。主神的倒數與惡魔尖嘯重疊：在魔王取得完整果實前，協助尼祿、V與但丁打穿Qliphoth核心。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止Urizen取得Qliphoth果實。支線：保留三名惡魔獵人的戰線完整。" },
        { speaker: "尼祿", line: "我的手被那混蛋拿走了，但我還有Red Queen、Blue Rose，還有一整箱會爆的Devil Breaker。" },
        { speaker: "V", line: "魔樹的根已經飲下太多血。若詩句停下，Shadow與Griffon會替我說完。" },
        { speaker: "但丁", line: "喂，中洲隊，別把帳單寄給我。王座上的傢伙歸我，擋路的你們先拆掉。" },
        { speaker: "楚軒", line: "三條戰線同時推進。尼祿負責突破，V負責牽制，但丁進入樹心；我們清理所有讓王座再生的根脈。" }
      ],
      panels: [
        { enemyId: "red-grave-demon", title: "紅墓市封鎖街區", text: "街燈被血色根脈吊起，惡魔在翻覆車輛間成群撲出。" },
        { enemyId: "qiliphoth-root", title: "Qliphoth根脈層", text: "魔樹像活著的血管一樣收縮，把整座城市的生命抽向樹心。" },
        { enemyId: "riot-demon", title: "Riot獵殺走廊", text: "裂甲惡魔貼著牆面滑行，尾刃在霓虹殘光裡劃出鋸齒。" },
        { enemyId: "proto-angelo", title: "Proto Angelo封門戰", text: "黑色騎士以魔劍封住入口，王座前的最後走廊只允許正面突破。" },
        { enemyId: "urizen-crystal", title: "Urizen魔王水晶座", text: "水晶王座沉在樹心血池裡，魔王的呼吸讓整棵Qliphoth一起震動。" }
      ]
    },
    "final-destination": {
      title: "死亡設計",
      premise: "白光散去時，眾人已經站在事故發生前的高速公路中央。風聲、煞車聲與碎玻璃的反光同時停住，像有一隻看不見的手把時間按在刀刃上。",
      dialogue: [
        { speaker: "主神", line: "主線：破壞死亡設計核心。任意隊員被列入終局名單，扣除全隊獎勵。" },
        { speaker: "詹嵐", line: "我感覺不到敵人，只有一整張正在收緊的網。下一個節點是貨車、鋼索和火。" },
        { speaker: "蕭宏律", line: "別把事故當隨機事件。死亡在修正順序，我們每救下一個人，下一次修正就更精準。" },
        { speaker: "楚軒", line: "記錄所有預兆。火花、水漬、玻璃、風向，都按敵方行動處理。" }
      ],
      panels: [
        { enemyId: "fd-premonition-shard", title: "高速公路預感", text: "油罐車還沒翻倒，玻璃卻先在所有人眼底炸開。" },
        { enemyId: "fd-chain-accident", title: "連鎖事故", text: "鋼索、電線與漏油在同一條線上互相等待，像已排好的牌序。" },
        { enemyId: "fd-design-core", title: "死亡設計核心", text: "看不見的力量把每一次閃避重新寫回下一場意外。" },
        { enemyId: "fd-death-shadow", title: "死亡名單終局", text: "陰影落在倖存者身後，沒有腳步聲，只有名字被一個個擦掉。" }
      ]
    },
    "jinyong-heroic-peak": {
      title: "襄陽與華山",
      premise: "投放結束時，襄陽城牆正在震動。城外鐵騎壓境，城內各路高手按住兵刃，遠處華山雲海裡卻有一道劍意先一步抵達。",
      dialogue: [
        { speaker: "主神", line: "主線：守住襄陽並破解華山劍意核心。支線：保住九陰殘卷與武林盟旗。" },
        { speaker: "羅應龍", line: "這裡的武道不像修真，卻有一股把意志磨成兵器的味道。華山方向很危險。" },
        { speaker: "齊騰一", line: "殘卷是真的，可字裡有後手。照著練會變強，也可能被它牽進前人的死局。" },
        { speaker: "鄭吒", line: "先守城。武林規矩等活下來再講，中洲隊不讓城頭倒在我們面前。" },
        { speaker: "楚軒", line: "蒙古軍勢是外壓，華山劍意是內核。兩條線同時推進，最後在論劍台匯合。" }
      ],
      panels: [
        { enemyId: "jy-mongol-vanguard", title: "襄陽城外鐵騎", text: "鐵騎在城外排成黑線，長槊敲擊盾面，像把倒數敲進城牆。" },
        { enemyId: "jy-poison-cultist", title: "星宿毒霧客棧", text: "酒碗裡浮出青紫色泡沫，笑聲從二樓一路滾到門口。" },
        { enemyId: "jy-five-absolute-avatar", title: "五絕論劍投影", text: "東邪西毒南帝北丐的影子在石台上交錯，無人先退半步。" },
        { enemyId: "jy-mount-hua-master", title: "華山劍意核心", text: "雲海裂開，劍意像無數看不見的線，把整座華山鎖成一場終局。" }
      ]
    },
    "pacific-rim-breach": {
      title: "香港破碎穹頂",
      premise: "白光散去時，雨水正從破碎穹頂的鋼架上往下砸。遠處海面亮起裂隙藍光，怪獸的骨脊切開維港，獵人機甲還卡在維修架上，警報已經把整座城市推進倒數。",
      dialogue: [
        { speaker: "主神", line: "主線：守住香港防線並摧毀太平洋裂隙。支線：保留至少一台獵人機甲完整戰力。" },
        { speaker: "羅利·貝克特", line: "危險流浪者還能動。真子，進入漂移，我們把那東西從碼頭推回海裡。" },
        { speaker: "森真子", line: "神經共感穩定。牠的行動不是野獸本能，裂隙後面有指揮節奏。" },
        { speaker: "史塔克·潘特考斯特", line: "所有機甲駕駛聽令：城市防線不能再退。中洲隊，替我們清出通往裂隙的路。" },
        { speaker: "楚軒", line: "怪獸會用電磁脈衝切斷機甲控制。先保護指揮鏈，再把核爆授權留到裂隙核心。" }
      ],
      panels: [
        { enemyId: "pr-kaiju-spawn", title: "裂隙幼獸登岸", text: "海水裡爬出成群藍光幼獸，酸液落在碼頭鋼板上冒出白煙。" },
        { enemyId: "pr-knifehead", title: "刀鋒頭撞城", text: "巨大的頭刃撞碎防波堤，貨櫃像骰子一樣被掀上半空。" },
        { enemyId: "pr-leatherback", title: "棱背電磁脈衝", text: "怪獸雙臂砸下，藍白電磁浪讓整條機甲防線同時失明。" },
        { enemyId: "pr-otachi", title: "尾立鼠高空拖拽", text: "翼膜在暴雨裡展開，尾刃鉤住機甲胸甲，把戰場從街區拖向雲層。" },
        { enemyId: "pr-slattern", title: "太平洋裂隙終戰", text: "深海裂隙像一隻睜開的眼，三冠巨獸從藍光裡抬頭，擋在核爆航線前。" }
      ]
    },
    "fury-road-war-rig": {
      title: "狂怒公路",
      premise: "投放結束時，眾人已經站在高速疾馳的戰爭車上。沙暴在前，追兵在後，鼓車的火焰吉他把引擎聲推成戰鼓。芙莉歐莎沒有回頭，只把方向盤打向要塞。",
      dialogue: [
        { speaker: "主神", line: "主線：護送戰爭車突破要塞回頭路。支線：保住綠洲種子與五名逃亡者。" },
        { speaker: "芙莉歐莎", line: "我們不再往前逃。回頭，穿過他們的車陣，奪回水源。" },
        { speaker: "麥斯·洛克坦斯基", line: "追兵太多，燃料不夠。要活，就得讓他們撞在自己路上。" },
        { speaker: "納克斯", line: "見證我！不……這次我把車開到該去的地方。" },
        { speaker: "楚軒", line: "車隊戰不是逃跑，是移動陣地戰。先拆撐杆兵，再逼不死老喬離開護衛圈。" }
      ],
      panels: [
        { enemyId: "fr-war-boy-raiders", title: "戰爭男孩追擊", text: "白粉臉的車手踩死油門，長矛和引擎一起刺向戰爭車側翼。" },
        { enemyId: "fr-buzzard-spike-cars", title: "尖刺車獵團", text: "廢鐵尖刺從沙塵裡探出，像一群帶輪子的捕獸夾咬向車隊。" },
        { enemyId: "fr-polecat-boarders", title: "撐杆跳車包圍", text: "高桿在車陣間來回晃動，跳車兵從半空撲向油箱與駕駛艙。" },
        { enemyId: "fr-bullet-farmer", title: "子彈農場火線", text: "盲眼領主站在彈藥車上狂笑，曳光彈把沙暴切成一條條火線。" },
        { enemyId: "fr-immortan-joe-war-party", title: "要塞回頭路", text: "不死老喬的車隊堵住峽谷出口，水源、狂信和死亡全擠在同一道窄路上。" }
      ]
    },
    "resident-evil-6-c-virus": {
      title: "全球C病毒戰線",
      premise: "白光散去時，Tall Oaks的演說廳已經失守。螢幕牆同時跳出東歐戰區、蘭祥四塔與海底基地的紅色警報，主神把四條戰線壓縮成同一次投放：阻止C病毒全球擴散。",
      dialogue: [
        { speaker: "主神", line: "主線：阻斷C病毒全球擴散並消滅Haos。支線：保留抗體樣本與四塔指揮密鑰。" },
        { speaker: "里昂·S·甘迺迪", line: "總統已經感染。別停在演說廳，先把生還者帶出去，再找出誰打開了這個局。" },
        { speaker: "克里斯·雷德菲爾", line: "BSAA火線正在東歐崩潰。J'avo有組織、有武器，這不是單純的屍潮。" },
        { speaker: "傑克·穆勒", line: "他們要我的血，因為它能阻止這玩意。那就讓他們親自來拿。" },
        { speaker: "艾達·王", line: "四塔的鑰匙不只開門，也會暴露真正的幕後命令。別相信第一份任務簡報。" },
        { speaker: "楚軒", line: "感染、戰爭、抗體與海底孵化體是同一條鏈。切斷末端沒有意義，必須打到Haos完成孵化前。" }
      ],
      panels: [
        { enemyId: "re6-zombie-horde", title: "Tall Oaks失控", text: "演說廳門口被屍潮擠到變形，紅色警燈照出一張張失去表情的臉。" },
        { enemyId: "re6-javo-rifle-squad", title: "東歐J'avo火線", text: "有組織的感染士兵在雪地裡更換彈匣，變異手臂從軍服袖口撕開。" },
        { enemyId: "re6-ustanak-capture", title: "抗體追獵", text: "巨大的機械臂拖過地面，Ustanak沿著血樣冷藏箱的信號一步步逼近。" },
        { enemyId: "re6-simmons-dinosaur", title: "陰謀者變異", text: "列車殘骸中，Simmons的骨架重新拼合成怪物，政治陰謀終於露出牙齒。" },
        { enemyId: "re6-haos-final-core", title: "海底基地終局", text: "玻璃艙外是黑色深海，Haos在孵化池裡展開翅膜，全球感染倒數只剩最後一格。" }
      ]
    },
    "elden-ring-hell-run": {
      title: "交界地十王地獄線",
      premise: "白光散去時，賜福只剩一點微光。遠處黃金樹燃燒成灰，天空同時映出十座 Boss 霧門：碎星、惡兆王、火焰巨人、神皮雙人組、鮮血君王、龍王、黑劍、腐敗女神、初始王與艾爾登獸。",
      dialogue: [
        { speaker: "主神", line: "主線：完成交界地十王地獄挑戰。每個戰鬥節點將從十名超高難頭目中隨機抽取。" },
        { speaker: "褪色者", line: "沒有小怪，沒有練手，只有霧門。賜福指向哪裡，我們就砍進哪裡。" },
        { speaker: "梅琳娜", line: "火種可以引路，但不能替你承受死亡。若你們要走到王座前，就別把任何一次倒地當成結束。" },
        { speaker: "菈妮", line: "黃金律法已經破裂。若主神把命運洗成隨機，那暗月便替你們保留下一次選擇。" },
        { speaker: "布萊澤", line: "只要霧門打開，我會先衝。王室巨劍會替菈妮斬斷擋路的律法。" },
        { speaker: "楚軒", line: "十個頭目不是線性關卡，而是壓縮後的隨機高壓樣本。保存手牌循環，比單次爆發更重要。" }
      ],
      panels: [
        { enemyId: "er-starscourge-radahn", title: "蓋利德戰祭", text: "赤紅沙丘上插滿斷旗，拉塔恩拖著雙刀站在隕石陰影下，整片天空都被重力拉低。" },
        { enemyId: "er-mohg-lord-of-blood", title: "鮮血王朝", text: "血池倒映出王座與三叉戟，蒙格的血翼在黑暗裡展開，咒語已經數到下一拍。" },
        { enemyId: "er-dragonlord-placidusax", title: "時空風暴", text: "龍王盤踞在破碎時間中央，古龍雷光在雲層中反覆倒流。" },
        { enemyId: "er-maliketh-black-blade", title: "命定之死", text: "黑劍從獸爪陰影裡出鞘，死亡盧恩像裂紋一樣沿著地面爬向隊伍。" },
        { enemyId: "er-malenia-blade-miquella", title: "腐敗女神", text: "聖樹底層開出猩紅花海，瑪蓮妮亞抬起義手刀，水鳥亂舞已經在呼吸裡開始。" },
        { enemyId: "er-radagon-elden-beast", title: "艾爾登王座", text: "拉達岡的金錘砸碎法環，星海深處的艾爾登獸隨著律法裂口浮現。" }
      ]
    },
    "jujutsu-kaisen-shibuya": {
      title: "澀谷結界開戰",
      premise: "白光散去時，眾人已站在澀谷地下站台。帳把普通人、咒靈與輪迴者壓進同一座迷宮，主神任務把原作主線折成七個節點：咒胎戴天、真人、京都交流會、懷玉玉折、澀谷事變、死滅回游與新宿決戰。獄門疆在深處震動，隱藏人物判定尚未完成。",
      dialogue: [
        { speaker: "主神", line: "主線：穿過澀谷結界，阻止死滅回游擴張，於新宿決戰擊破宿儺。隱藏判定：打破獄門疆。" },
        { speaker: "虎杖悠仁", line: "如果這條路能把老師救出來，我會打到最後。" },
        { speaker: "伏黑惠", line: "影子能開路，也能拖住敵人。問題是每一次召喚都會把風險拉高。" },
        { speaker: "乙骨憂太", line: "我會負責治療和壓制。只要封印露出縫隙，就把五條老師拉回來。" },
        { speaker: "楚軒", line: "獄門疆不是單純的道具，而是劇本規則節點。要救人，必須讓規則承認它可以被破壞。" }
      ],
      panels: [
        { enemyId: "jjk-finger-bearer", title: "咒胎戴天", text: "少年院的走廊被咒力扭曲，宿儺手指像心臟一樣在黑暗裡跳動。" },
        { enemyId: "jjk-mahito-idle-transfiguration", title: "真人線", text: "改造人的影子貼著牆面爬行，靈魂輪廓被揉成不像人的形狀。" },
        { enemyId: "jjk-hanami-cursed-root", title: "京都交流會", text: "交流會場地被咒根刺穿，原本的對抗訓練瞬間變成共同防線。" },
        { enemyId: "jjk-toji-inventory-curse", title: "懷玉玉折", text: "無咒力的腳步聲在走廊盡頭停下，咒具武庫先於殺意露出寒光。" },
        { enemyId: "jjk-kenjaku-barrier-master", title: "澀谷獄門疆", text: "地鐵深處的封印盒緩慢閉合，帳外的聲音像被整座城市吞掉。" },
        { enemyId: "jjk-mahoraga-adaptation", title: "調伏儀式", text: "法輪在陰影裡轉動，每一次攻擊都像在教敵人如何活下來。" },
        { enemyId: "jjk-sukuna-shinjuku", title: "新宿決戰", text: "高樓間的戰場被斬擊切成格線，咒王站在中心等待最後的挑戰。" }
      ]
    },
    "fullmetal-alchemist-finale": {
      title: "約定之日",
      premise: "白光散去時，中央市地下的國土鍊成陣已經亮到看不見邊界。日蝕把整座城市壓成祭品，瓶中小人正站在陣心伸手抓向神格；反制陣只差最後一次等價交換。",
      dialogue: [
        { speaker: "主神", line: "主線：阻止瓶中小人完成國土鍊成陣。隱藏判定：讓愛德華與阿爾馮斯抵達真理之門前。" },
        { speaker: "愛德華·艾力克", line: "阿爾在門那邊等我。這次不是拿別人的命去換，是把我自己的門拿出來。" },
        { speaker: "阿爾馮斯·艾力克", line: "哥哥，先救中央市。我的身體可以等，但那個人不能拿走整個國家的靈魂。" },
        { speaker: "羅伊·馬斯坦古", line: "莉莎，標記氧氣線。只要瓶中小人露出核心，我會把火焰送到最深處。" },
        { speaker: "斯卡", line: "兄長留下的陣不是為了復仇結束，而是為了讓破壞之後仍能重構。" },
        { speaker: "霍恩海姆", line: "每一個靈魂都記得自己的名字。反國土鍊成陣已經開始回應。" }
      ],
      panels: [
        { enemyId: "fma-mannequin-soldier", title: "不死軍團出倉", text: "白色人偶兵從地下倉庫爬出，賢者石殘渣在胸腔裡發出空洞紅光。" },
        { enemyId: "fma-gold-toothed-doctor", title: "人柱陣啟動", text: "金牙醫師站在第五研究所的鍊成陣中央，祭品位置一格格亮起。" },
        { enemyId: "fma-pride-shadow", title: "傲慢影籠", text: "普萊德的影子沿著牆面伸展，黑色眼睛在每一道縫裡睜開。" },
        { enemyId: "fma-king-bradley", title: "總統府門前", text: "布拉德雷拔刀站在門口，最強之眼把每條進攻路線都拆成死角。" },
        { enemyId: "fma-father-eclipse", title: "瓶中小人日蝕", text: "國土鍊成陣吞下日光，瓶中小人的身影在真理之門前膨脹成神的輪廓。" }
      ]
    }
  };

  scenarios.forEach((scenario) => {
    if (scenarioOpenings[scenario.id]) scenario.opening = scenarioOpenings[scenario.id];
  });

  const hiddenProtagonistsByScenario = {
    alien: "zheng-zha",
    juon: "chu-xuan",
    "mummy-curse": "imhotep",
    "jurassic-island": "zhao-yingkong",
    "abyssal-ark": "clone-luo-gandao",
    "evernight-castle": "clone-zheng-zha",
    "demon-frontier": "clone-chu-xuan",
    "main-god-trial": "shiva-gangtian",
    "starship-troopers": "zero",
    "avp-pyramid": "zhao-yingkong",
    "nightmare-elm": "zhan-lan",
    "lotr-war": "luo-yinglong",
    "rumbling-finale": "eren-yeager",
    "infinity-castle": "tanjiro-kamado",
    "naruto-final-valley": "naruto-uzumaki",
    "bleach-false-karakura": "ichigo-kurosaki",
    "gintama-yoshiwara": "gintoki-sakata",
    "gintama-final-war": "shinsuke-takasugi",
    "avengers-new-york": "tony-stark",
    "batman-v-superman": "clark-kent-superman",
    "devil-may-cry-5": "dante-dmc5",
    "final-destination": "xiao-honglu",
    "jinyong-heroic-peak": "luo-yinglong",
    "pacific-rim-breach": "raleigh-becket",
    "fury-road-war-rig": "imperator-furiosa",
    "resident-evil-6-c-virus": "leon-kennedy",
    "elden-ring-hell-run": "tarnished-elden-lord",
    "jujutsu-kaisen-shibuya": "satoru-gojo",
    "fullmetal-alchemist-finale": "edward-elric"
  };

  scenarios.forEach((scenario) => {
    if (hiddenProtagonistsByScenario[scenario.id]) scenario.hiddenProtagonistId = hiddenProtagonistsByScenario[scenario.id];
  });

  const eventBranchPool = [
    {
      id: "civilian-evacuation",
      tags: ["rescue", "humanity"],
      routeType: "撤離線",
      stage1: { id: "pool-civilian-evacuation", title: "先救普通人", text: "把原本會被劇本碾碎的人群拉出殺局，讓戰場少一個崩潰點。" },
      stage2: { id: "pool-civilian-corridor", title: "打開撤離走廊", text: "分出人手守住出口，讓主線人物不必再回頭補救混亂。" },
      final: { id: "pool-civilian-secure", title: "完成撤離線", text: "撤離成功後，劇情壓力下降，隊伍獲得喘息與支線承認。" },
      outcome: {
        title: "撤離線穩住",
        text: "你們把原本會拖垮主角團的混亂先按住，劇本節奏明顯變得乾淨。",
        effects: [{ type: "heal", amount: 0.16, stressRelief: 16 }, { type: "side-story", amount: 1 }],
        rewards: ["支線劇情 +1", "出戰成員恢復生命與壓力"],
        costs: ["錯過一次直接奪取核心資源的窗口"],
        storyImpact: "平民傷亡下降，主角線不再被救援壓力拖慢。",
        worldState: "撤離點被保住，後續戰鬥不會再被大量求救訊號干擾。"
      }
    },
    {
      id: "mentor-intervention",
      tags: ["protagonist", "alliance"],
      routeType: "結盟線",
      stage1: { id: "pool-mentor-contact", title: "找上主角團指揮者", text: "不再繞路，直接把輪迴者身份壓成一份可驗證的戰場情報。" },
      stage2: { id: "pool-mentor-proof", title: "用未來情報證明立場", text: "說出下一個死亡節點，讓對方明白你們不是來搶劇情的人。" },
      final: { id: "pool-mentor-oath", title: "簽下臨時共戰誓約", text: "把情報、火力與撤退路線綁在一起，換取主角團真正出手。" },
      outcome: {
        title: "共戰誓約成立",
        text: "劇情人物不再把隊伍視為亂入者，接下來的戰線會主動替你們讓出位置。",
        effects: [{ type: "run-power", id: "event-oath-guard", effect: "turnBlock", amount: 4 }, { type: "recruit-candidate" }],
        rewards: ["候選劇情人物加入或補償獎勵點", "本劇本每回合護甲 +4"],
        costs: ["主神記錄到你們干涉原劇情的痕跡"],
        storyImpact: "主角團轉為盟友，關鍵角色更容易活到終局。",
        worldState: "隊伍獲得一條被劇情人物承認的共戰通道。"
      }
    },
    {
      id: "signature-weapon",
      tags: ["artifact", "weapon"],
      routeType: "武器線",
      stage1: { id: "pool-signature-weapon", title: "追蹤代表武器", text: "鎖定本劇本最能改變戰局的武器或核心道具，不再被雜兵線消耗。" },
      stage2: { id: "pool-weapon-auth", title: "取得使用認證", text: "用戰鬥表現或劇情條件讓武器承認隊伍，而不是單純搶走它。" },
      final: { id: "pool-weapon-claim", title: "把武器帶回主神判定", text: "在劇情崩壞前完成收束，讓主神把它記成可攜帶戰利品。" },
      outcome: {
        title: "代表武器入手",
        text: "核心武器沒有留在原本命運裡，而是被主神壓縮成可裝備的戰利品。",
        effects: [{ type: "legendary-equipment" }, { type: "stress", amount: 14 }],
        rewards: ["傳說裝備或等值補償", "劇本核心武裝被隊伍掌握"],
        costs: ["出戰成員壓力 +14"],
        storyImpact: "敵方失去一個關鍵殺招，主角團的終局壓力下降。",
        worldState: "核心武器改由中洲隊保管，後續戰線的火力配置被改寫。"
      }
    },
    {
      id: "boss-weakness",
      tags: ["strategy", "boss"],
      routeType: "弱點線",
      stage1: { id: "pool-boss-read", title: "先讀 Boss 弱點", text: "放慢腳步觀察敵人的破綻，把奇遇當成終局戰前的偵察。" },
      stage2: { id: "pool-boss-marker", title: "留下破綻標記", text: "把標記打進戰場地形，讓每一次接敵都更接近終局答案。" },
      final: { id: "pool-boss-window", title: "固定輸出窗口", text: "用一次冒險試探換來可反覆利用的攻擊節奏。" },
      outcome: {
        title: "終局弱點被固定",
        text: "Boss 的關鍵破綻被提前寫進隊伍戰術，本劇本所有戰鬥都更容易打穿。",
        effects: [{ type: "scenario-power" }, { type: "run-power", id: "event-duel-tempo", effect: "attackBonus", amount: 3 }],
        rewards: ["劇本專屬增益", "本劇本攻擊 +3"],
        costs: ["隊伍暴露了偵察痕跡"],
        storyImpact: "終局不再完全由 Boss 掌控，主角團獲得反擊窗口。",
        worldState: "戰場上留下可被中洲隊反覆調用的弱點標記。"
      }
    },
    {
      id: "seal-stabilize",
      tags: ["seal", "artifact"],
      routeType: "封印線",
      stage1: { id: "pool-seal-core", title: "先穩住核心封印", text: "不急著拿獎勵，先把會吞掉整個劇情的反噬壓回去。" },
      stage2: { id: "pool-seal-anchors", title: "補上三個錨點", text: "用主神白光、隊伍血液與場景原本的封印一起壓住核心。" },
      final: { id: "pool-seal-clean", title: "乾淨收束封印", text: "等封印不再暴走後，再把可用部分交給主神收錄。" },
      outcome: {
        title: "封印乾淨收束",
        text: "核心沒有失控，劇本因此少了一條原本會全面惡化的災難支線。",
        effects: [{ type: "legendary-equipment" }, { type: "side-story", amount: 1 }],
        rewards: ["傳說裝備或等值補償", "支線劇情 +1"],
        costs: ["耗掉一次最快突破的機會"],
        storyImpact: "封印穩定，關鍵場景不再變成敵方增援點。",
        worldState: "核心封印保留可控裂縫，後續可被隊伍安全利用。"
      }
    },
    {
      id: "sacrifice-bypass",
      tags: ["sacrifice", "main-god"],
      routeType: "代價線",
      stage1: { id: "pool-sacrifice-entry", title: "主動承擔代價", text: "把原本會落在劇情人物身上的死局轉移到中洲隊身上。" },
      stage2: { id: "pool-sacrifice-blood", title: "用半條命買通路", text: "讓主神扣除生命與壓力，換取一條不該存在的捷徑。" },
      final: { id: "pool-sacrifice-door", title: "穿過代價門", text: "在隊伍快被壓垮前，把捷徑固定成劇本承認的改寫。" },
      outcome: {
        title: "代價門打開",
        text: "隊伍用傷勢買下不可能路線，劇情人物避開了原本必死的一段。",
        effects: [{ type: "damage-fraction", amount: 0.45 }, { type: "scenario-power" }, { type: "reward-points", amount: 900 }],
        rewards: ["劇本專屬增益", "獎勵點 +900"],
        costs: ["出戰成員生命大幅下降", "壓力上升"],
        storyImpact: "死亡節點被中洲隊吃下，原本會犧牲的角色保住行動力。",
        worldState: "主神承認這次等價交換，但隊伍狀態明顯惡化。"
      }
    },
    {
      id: "curse-for-prize",
      tags: ["curse", "greed"],
      routeType: "詛咒線",
      stage1: { id: "pool-curse-ticket", title: "接受詛咒門票", text: "不避開污染，反而把它當成通往高階獎勵的入場券。" },
      stage2: { id: "pool-curse-bind", title: "把詛咒綁進牌組", text: "讓主神先記錄負面效果，再從規則縫隙偷走獎勵。" },
      final: { id: "pool-curse-prize", title: "用污染換大獎", text: "在詛咒完全成形前，把它轉成一次高價值回收。" },
      outcome: {
        title: "詛咒換獎成立",
        text: "牌組多了一道污點，但主神也被迫吐出本來不會給的資源。",
        effects: [{ type: "curse" }, { type: "rare-card" }, { type: "reward-points", amount: 900 }],
        rewards: ["稀有卡牌或等值補償", "獎勵點 +900"],
        costs: ["牌組加入隨機詛咒"],
        storyImpact: "敵方污染被引離主角團，但中洲隊必須自行承受後果。",
        worldState: "污染源暫時失去擴散能力，代價轉移到隊伍牌組。"
      }
    },
    {
      id: "ambush-reversal",
      tags: ["ambush", "combat"],
      routeType: "反伏擊線",
      stage1: { id: "pool-ambush-bait", title: "假裝走錯路", text: "讓敵人以為隊伍露出破綻，主動把伏擊點提前亮出來。" },
      stage2: { id: "pool-ambush-switch", title: "從死角切回主線", text: "在伏擊合圍前反向穿插，讓追兵撞進自己布下的陷阱。" },
      final: { id: "pool-ambush-cleanup", title: "清掉追擊部隊", text: "把後續會干擾主線的追兵先處理乾淨。" },
      outcome: {
        title: "伏擊被反吃",
        text: "敵人追錯方向，主線道路反而變得清爽，隊伍也搶回主動權。",
        effects: [{ type: "heal", amount: 0.12, stressRelief: 12 }, { type: "run-power", id: "event-ambush-line", effect: "attackBonus", amount: 2 }],
        rewards: ["出戰成員恢復生命與壓力", "本劇本攻擊 +2"],
        costs: ["若判斷失誤，撤退路線會被完全封死"],
        storyImpact: "追兵被提前清掉，主角線少一次被迫分兵。",
        worldState: "敵方伏擊節奏被打亂，下一段路線更安靜。"
      }
    },
    {
      id: "main-god-hack",
      tags: ["main-god", "rule"],
      routeType: "規則線",
      stage1: { id: "pool-main-god-read", title: "逆讀主神扣分規則", text: "不看任務描述，只看主神會在哪些地方急著懲罰你們。" },
      stage2: { id: "pool-main-god-gap", title: "插入規則空白", text: "把行動塞進主神尚未定義的空格，短暫避開即時抹殺。" },
      final: { id: "pool-main-god-award", title: "提前截取獎勵判定", text: "趁主神補丁尚未落下，把一段獎勵先拉進隊伍。" },
      outcome: {
        title: "主神規則被截獎",
        text: "你們沒有改掉任務，只是搶在主神修正前拿到一段不完整獎勵。",
        effects: [{ type: "reward-points", amount: 1600 }, { type: "stress", amount: 26 }],
        rewards: ["獎勵點 +1600"],
        costs: ["出戰成員壓力 +26"],
        storyImpact: "主神短暫失焦，劇情人物少承受一次規則懲罰。",
        worldState: "白光校正延遲，但隊伍被標記為高風險干涉者。"
      }
    },
    {
      id: "forbidden-truth",
      tags: ["truth", "protagonist"],
      routeType: "真相線",
      stage1: { id: "pool-truth-open", title: "向核心人物說出真相", text: "把輪迴、主神與死亡節點一次攤開，賭對方不會因此崩潰。" },
      stage2: { id: "pool-truth-anchor", title: "用共同敵人穩住他", text: "把真相從恐懼變成目標，讓對方知道真正該斬的是誰。" },
      final: { id: "pool-truth-resolve", title: "讓他改寫自己的選擇", text: "不替主角做決定，只把原本看不到的選擇交還給他。" },
      outcome: {
        title: "真相沒有壓垮他",
        text: "核心人物理解了輪迴者的存在，原本孤立的決定變成共同戰線。",
        effects: [{ type: "side-story", amount: 2 }, { type: "stress", amount: 18 }],
        rewards: ["支線劇情 +2"],
        costs: ["出戰成員壓力 +18"],
        storyImpact: "主角不再獨自承受世界觀崩塌，後續選擇更偏向共戰。",
        worldState: "劇情核心人物知道了主神空間，但仍選擇站在戰場上。"
      }
    },
    {
      id: "lost-route-map",
      tags: ["exploration", "map"],
      routeType: "探索線",
      stage1: { id: "pool-lost-route", title: "追蹤原作沒有走過的路", text: "避開熟悉場面，沿著被鏡頭剪掉的空白地帶前進。" },
      stage2: { id: "pool-lost-cache", title: "找到被遺棄的補給點", text: "舊血跡、彈殼與破損通訊器指向一個沒有被主線使用的節點。" },
      final: { id: "pool-lost-salvage", title: "回收隱藏補給", text: "趁敵人還沒發現這條路，把補給全部壓進主神倉庫。" },
      outcome: {
        title: "隱藏補給回收",
        text: "原本不會出現在主線鏡頭裡的物資被隊伍帶走，後續推進更穩。",
        effects: [{ type: "rare-card" }, { type: "reward-points", amount: 500 }],
        rewards: ["稀有卡牌或等值補償", "獎勵點 +500"],
        costs: ["沒有直接改善核心人物命運"],
        storyImpact: "主線沒有大幅改寫，但隊伍多了一段可利用的補給節點。",
        worldState: "隱藏路線被中洲隊標記，敵方尚未察覺。"
      }
    },
    {
      id: "rival-bargain",
      tags: ["trade", "risk"],
      routeType: "交易線",
      stage1: { id: "pool-rival-bargain", title: "和危險角色談交易", text: "找上不可信但有用的人，把劇情風險變成可談判籌碼。" },
      stage2: { id: "pool-rival-collateral", title: "交出一段主神情報", text: "用有限情報換一次出手，但保留最關鍵的退路。" },
      final: { id: "pool-rival-paid", title: "完成不穩定交易", text: "交易成立的一刻，你們也知道對方遲早會反咬。" },
      outcome: {
        title: "危險交易成交",
        text: "對方替你們撕開路線，但主神資源也被迫流出去一部分。",
        effects: [{ type: "reward-points", amount: -600 }, { type: "recruit-candidate" }, { type: "run-power", id: "event-marked-route", effect: "openingBlock", amount: 8 }],
        rewards: ["候選劇情人物加入或補償獎勵點", "本劇本開場護甲 +8"],
        costs: ["獎勵點 -600"],
        storyImpact: "一名危險角色暫時轉向共同目標，主線少一個即時敵人。",
        worldState: "交易尚未完全清算，後續仍可能留下隱患。"
      }
    }
  ];

  const genshinLiyueCharacters = [
    { id: "zhongli-morax", name: "鍾離", role: "岩王帝君", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 138, stress: 4, energyContribution: -1, passiveId: "turn-block", passiveText: "隱藏人物。回合開始全隊獲得 3 護甲；契約與岩脊會把戰場壓成可守的形狀。", signatureCardId: "zhongli-planet-befall", unlock: "hidden-liyue-contract", hidden: true },
    { id: "ningguang", name: "凝光", role: "天權星", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 88, stress: 6, energyContribution: 2, passiveId: "opening-forecast", passiveText: "每場戰鬥第一回合額外抽 2 張牌。群玉閣的情報會比敵人的第一步更早落下。", signatureCardId: "ningguang-jade-chamber", unlock: "genshin-liyue-childe" },
    { id: "keqing", name: "刻晴", role: "玉衡星雷楔劍士", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 94, stress: 9, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。雷楔落位後，第二劍才是真正的切入。", signatureCardId: "keqing-stellar-restoration", unlock: "genshin-liyue-childe" },
    { id: "ganyu", name: "甘雨", role: "月海亭麒麟射手", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 82, stress: 7, energyContribution: 1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上的攻擊牌傷害 +6。霜華箭會把遠處的破綻凍成靶心。", signatureCardId: "ganyu-frostflake-arrow", unlock: "genshin-liyue-childe" },
    { id: "xiao-genshin", name: "魈", role: "護法夜叉", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 108, stress: 18, energyContribution: 0, passiveId: "opening-overdrive", passiveText: "每場戰鬥第一回合額外獲得 2 能量，但自身壓力 +8。靖妖儺舞會把戰場直接壓進高空。", signatureCardId: "xiao-bane-of-all-evil", unlock: "genshin-liyue-childe" },
    { id: "beidou", name: "北斗", role: "南十字船長", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 110, stress: 13, energyContribution: 0, passiveId: "front-guard", passiveText: "回合開始時，前排與生命比例最低的隊員獲得 4 護甲。斫雷會先替隊伍吃下最重的一擊。", signatureCardId: "beidou-tidecaller", unlock: "genshin-liyue-childe" },
    { id: "xiangling", name: "香菱", role: "萬民堂火輪廚師", faction: "原神·璃月", factionId: "genshin-liyue", maxHp: 84, stress: 10, energyContribution: 1, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中目標燃燒 4 點。鍋巴和旋火輪會把退路也烤成火線。", signatureCardId: "xiangling-pyronado-guoba", unlock: "genshin-liyue-childe" }
  ];
  characters.push(...genshinLiyueCharacters);

  customTags.push(
    { id: "geo-adeptus-contract", name: "岩神契約", family: "元素力", tier: "A", cost: 8200, art: "./src/assets/generated/skill-zhongli-planet-befall.webp", text: "開場護甲 +12；每回合第一張戰術牌使所有敵人虛弱 3 點。", effects: { openingBlockAll: 12, firstTacticWeakAll: 3 } },
    { id: "hydro-fatui-delusion", name: "水雷邪眼", family: "元素力", tier: "A", cost: 8000, art: "./src/assets/generated/enemy-genshin-childe-foul-legacy.webp", text: "攻擊牌傷害 +2；第一張攻擊牌穿甲並施加 4 中毒。", effects: { attackBonus: 2, firstAttackPierce: 1, firstAttackPoison: 4 } },
    { id: "liyue-qixing-command", name: "璃月七星調度", family: "元素力", tier: "B", cost: 3600, art: "./src/assets/generated/skill-ningguang-jade-chamber.webp", text: "開場抽 1 張牌；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, turnBlockAll: 2 } }
  );
  customMutations.push(
    { id: "geo-qi-contract", name: "岩契內息", requiredTags: ["geo-adeptus-contract", "inner-qi-breath"], art: "./src/assets/generated/skill-zhongli-planet-befall.webp", text: "開場護甲 +16；回合開始全隊恢復 2 生命並獲得 4 護甲。", effects: { openingBlockAll: 16, turnHealAll: 2, turnBlockAll: 4 } },
    { id: "hydro-blackfire-delusion", name: "邪眼黑火", requiredTags: ["hydro-fatui-delusion", "black-flame-seed"], art: "./src/assets/generated/enemy-genshin-childe-foul-legacy.webp", text: "攻擊同時附加燃燒與中毒。單體攻擊命中帶狀態敵人時傷害 +7。", effects: { attackBurn: 3, attackPoison: 3, statusExploitBonus: 7 } },
    { id: "qixing-sharingan-board", name: "七星預判棋盤", requiredTags: ["liyue-qixing-command", "sharingan-prediction"], art: "./src/assets/generated/skill-ningguang-jade-chamber.webp", text: "開場抽 2 張牌；第一張戰術牌使所有敵人虛弱 5 點。", effects: { openingDraw: 2, firstTacticWeakAll: 5 } }
  );

  cards.push(
    { id: "zhongli-planet-befall", name: "鍾離·天星墜落", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 42, stunTarget: 1, blockAll: 20, weakAll: 6, text: "天星砸入戰場，對所有敵人造成 42 傷害並虛弱 6 點，封鎖目標下一次行動，全隊獲得 20 護甲。", upgrade: { damageAll: 58, blockAll: 30, weakAll: 9 }, tags: ["鍾離", "岩元素"] },
    { id: "ningguang-jade-chamber", name: "凝光·群玉閣炮擊", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 20, draw: 2, blockAll: 12, weakAll: 4, text: "凝光以群玉閣鎖定海面，對所有敵人造成 20 傷害並虛弱 4 點，抽 2 張牌，全隊獲得 12 護甲。", upgrade: { damageAll: 30, draw: 3, blockAll: 18 }, tags: ["凝光", "群玉閣"] },
    { id: "keqing-stellar-restoration", name: "刻晴·星斗歸位", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 34, pierce: true, draw: 1, evadeOwner: 1, text: "雷楔閃入敵陣，穿透護甲造成 34 傷害，抽 1 張牌，刻晴獲得 1 次閃避。", upgrade: { damage: 48, draw: 2 }, tags: ["刻晴", "雷楔"] },
    { id: "ganyu-frostflake-arrow", name: "甘雨·霜華矢", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, damageAll: 14, weakAll: 5, text: "霜華箭命中後炸開，造成 30 單體傷害與 14 群體傷害，所有敵人虛弱 5 點。", upgrade: { damage: 42, damageAll: 22, weakAll: 8 }, tags: ["甘雨", "霜華"] },
    { id: "xiao-bane-of-all-evil", name: "魈·靖妖儺舞", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 36, pierce: true, addStress: 6, gainEnergy: 1, text: "魈戴上儺面俯衝，穿透護甲對所有敵人造成 36 傷害，獲得 1 能量；全隊壓力 +6。", upgrade: { damageAll: 52, addStress: 3 }, tags: ["魈", "夜叉"] },
    { id: "beidou-tidecaller", name: "北斗·斫雷反擊", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 18, blockAll: 26, counterDamage: 8, text: "北斗橫刀接下浪潮，對所有敵人造成 18 傷害，全隊獲得 26 護甲，下一次反擊更重。", upgrade: { damageAll: 26, blockAll: 38, counterDamage: 12 }, tags: ["北斗", "南十字"] },
    { id: "xiangling-pyronado-guoba", name: "香菱·鍋巴旋火輪", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 18, burnAll: 8, draw: 1, text: "鍋巴噴火後旋火輪貼地轉開，對所有敵人造成 18 傷害並燃燒 8 點，抽 1 張牌。", upgrade: { damageAll: 28, burnAll: 12, draw: 2 }, tags: ["香菱", "火輪"] },
    { id: "genshin-adeptus-spear", name: "仙眾夜叉槍", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 32, pierce: true, weakTarget: 5, text: "穿透護甲造成 32 傷害並使目標虛弱 5 點。槍影像從荻花洲夜色裡直接落下。", upgrade: { damage: 45, weakTarget: 8 }, tags: ["原神", "璃月", "仙眾"], sourceId: "genshin-liyue", sourceName: "原神·璃月" },
    { id: "genshin-jade-screen", name: "璇璣屏防線", category: "general", type: "guard", rarity: "uncommon", cost: 1, blockAll: 15, draw: 1, text: "全隊獲得 15 護甲，抽 1 張牌。玉石屏障把奧賽爾的水槍擋在港口之外。", upgrade: { blockAll: 23, draw: 2 }, tags: ["原神", "璃月", "玉屏"], sourceId: "genshin-liyue", sourceName: "原神·璃月" },
    { id: "genshin-elemental-reaction", name: "元素反應連鎖", category: "general", type: "attack", rarity: "uncommon", cost: 2, damageAll: 16, burnAll: 4, poisonAll: 4, text: "對所有敵人造成 16 傷害，施加 4 燃燒與 4 中毒。水雷火冰在主神戰場裡被壓成連鎖爆發。", upgrade: { damageAll: 24, burnAll: 7, poisonAll: 7 }, tags: ["原神", "元素反應"], sourceId: "genshin-liyue", sourceName: "原神·璃月" },
    { id: "genshin-qixing-command", name: "七星總動員", category: "general", type: "support", rarity: "rare", cost: 2, healAll: 6, blockAll: 12, reduceStress: 6, draw: 1, text: "全隊恢復 6 生命、獲得 12 護甲、壓力 -6，抽 1 張牌。璃月港不再等神明下令。", upgrade: { healAll: 10, blockAll: 18, reduceStress: 10, draw: 2 }, tags: ["原神", "璃月七星"], sourceId: "genshin-liyue", sourceName: "原神·璃月" }
  );

  equipment.push(
    { id: "vortex-vanquisher", name: "貫虹之槊", rarity: "legendary", effect: "firstAttackPierce", amount: 9, upgradedAmount: 14, text: "每回合第一張攻擊牌穿透護甲，並額外造成 9 點傷害。古老長槊仍記得岩王帝君鎮海的重量。", sourceId: "genshin-liyue-equipment", sourceName: "璃月法器" },
    { id: "jade-chamber-beacon", name: "群玉閣通訊玉符", rarity: "legendary", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。凝光的情報網會先替隊伍標出海面火力坐標。", sourceId: "genshin-liyue-equipment", sourceName: "璃月法器" },
    { id: "adeptus-talisman", name: "仙家符籙", rarity: "rare", effect: "turnBlock", amount: 6, upgradedAmount: 9, text: "回合開始時全隊獲得 6 護甲。留雲與削月的符籙把防線釘在港口前。", sourceId: "genshin-liyue-equipment", sourceName: "璃月法器" },
    { id: "delusion-shard", name: "邪眼碎片", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。碎片仍帶著公子魔王武裝的危險電光。", sourceId: "genshin-liyue-equipment", sourceName: "璃月法器" }
  );

  bloodlines.push(
    { characterId: "zhongli-morax", name: "岩王帝君神格", text: "天星墜落額外提供全隊 18 護甲，並使所有敵人再虛弱 6 點。", sideStoryCost: { rewardPointCost: 15000, sideStoryCost: 6 }, effect: { blockAll: 18, weakAll: 6 } },
    { characterId: "ningguang", name: "天權星棋局", text: "群玉閣炮擊額外抽 2 張牌，全隊再獲得 10 護甲。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { draw: 2, blockAll: 10 } },
    { characterId: "keqing", name: "玉衡雷楔", text: "星斗歸位造成 1.6 倍暴擊傷害，刻晴獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { criticalMultiplier: 1.6, evadeOwner: 1 } },
    { characterId: "ganyu", name: "半仙麒麟血", text: "霜華矢穿透護甲，額外使所有敵人虛弱 6 點。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { pierce: true, weakAll: 6 } },
    { characterId: "xiao-genshin", name: "護法夜叉業障", text: "靖妖儺舞額外對所有敵人造成 12 穿甲傷害，魈獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 11000, sideStoryCost: 5 }, effect: { extraDamageAll: 12, evadeOwner: 1 } },
    { characterId: "beidou", name: "斬海雷獸", text: "斫雷反擊額外提供全隊 14 護甲，並使所有敵人燃燒 5 點。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 4 }, effect: { blockAll: 14, burnAll: 5 } },
    { characterId: "xiangling", name: "萬民堂火候", text: "鍋巴旋火輪額外燃燒所有敵人 8 點，並讓全隊恢復 4 生命。", sideStoryCost: { rewardPointCost: 8400, sideStoryCost: 3 }, effect: { burnAll: 8, healAll: 4 } }
  );

  enemies.push(
    { id: "genshin-fatui-skirmishers", name: "愚人眾先遣隊", maxHp: 320, stressAura: 15, intents: [{ kind: "attack", label: "元素槍線", amount: 48, targetMode: "random" }, { kind: "guard", label: "元素護盾", amount: 42 }, { kind: "stress", label: "外交壓迫", amount: 24, targetMode: "all" }] },
    { id: "genshin-ruin-guard-line", name: "歸離原遺跡守衛", maxHp: 420, stressAura: 17, regen: 8, intents: [{ kind: "cleave", label: "旋轉重擊", amount: 30, targetMode: "all" }, { kind: "attack", label: "導彈鎖定", amount: 62, targetMode: "front" }, { kind: "regen", label: "古代機關重啟", amount: 34, block: 18 }] },
    { id: "genshin-adepti-trial", name: "三眼五顯仙人試煉", maxHp: 560, stressAura: 21, intents: [{ kind: "cleave", label: "仙法威壓", amount: 38, targetMode: "all" }, { kind: "guard", label: "洞天結界", amount: 56 }, { kind: "stress", label: "契約審問", amount: 34, targetMode: "all" }] },
    { id: "genshin-childe-foul-legacy", name: "公子·魔王武裝", maxHp: 780, stressAura: 27, regen: 12, intents: [{ kind: "attack", label: "水刃突刺", amount: 92, targetMode: "random" }, { kind: "cleave", label: "雷鯨落擊", amount: 48, targetMode: "all" }, { kind: "stress", label: "邪眼解放", amount: 44, targetMode: "all" }, { kind: "regen", label: "戰意沸騰", amount: 52, block: 30 }] },
    { id: "genshin-osial-vortex", name: "漩渦之魔神奧賽爾", maxHp: 1080, stressAura: 34, regen: 20, intents: [{ kind: "cleave", label: "海嘯水槍", amount: 58, targetMode: "all" }, { kind: "attack", label: "魔神觸鬚壓港", amount: 118, targetMode: "front" }, { kind: "stress", label: "孤雲閣封印破裂", amount: 58, targetMode: "all" }, { kind: "regen", label: "海潮回灌", amount: 70, block: 40 }], phaseTwo: { name: "奧賽爾 封印崩裂", maxHp: 860, stressAura: 40, regen: 28, intents: [{ kind: "cleave", label: "吞港巨浪", amount: 72, targetMode: "all" }, { kind: "attack", label: "魔神怒潮", amount: 142, targetMode: "random" }, { kind: "stress", label: "璃月港將沉", amount: 68, targetMode: "all" }, { kind: "regen", label: "漩渦重生", amount: 84, block: 48 }] } }
  );

  encounters.push(
    { id: "genshin-guili-fatui", name: "歸離原·愚人眾伏線", tier: "normal", enemies: ["genshin-fatui-skirmishers", "genshin-ruin-guard-line"], rewardPoints: 6200 },
    { id: "genshin-golden-house-entry", name: "黃金屋·仙祖法蛻", tier: "normal", enemies: ["genshin-fatui-skirmishers", "genshin-fatui-skirmishers"], rewardPoints: 6600 },
    { id: "genshin-adepti-summit", name: "絕雲間·仙人試煉", tier: "elite", enemies: ["genshin-adepti-trial", "genshin-ruin-guard-line"], rewardPoints: 9200 },
    { id: "genshin-golden-house-childe", name: "黃金屋·公子決鬥", tier: "miniboss", enemies: ["genshin-childe-foul-legacy"], rewardPoints: 14200 },
    { id: "genshin-osial-harbor", name: "孤雲閣·奧賽爾破封", tier: "boss", enemies: ["genshin-osial-vortex"], rewardPoints: 24000 }
  );

  const genshinLiyueScenario = { id: "genshin-liyue-childe", name: "原神·璃月", subtitle: "請仙典儀到黃金屋決戰", intro: "白光散去，璃月港的請仙典儀已經被死亡陰影撕開。旅行者被通緝，鍾離仍在籌備送仙典儀，愚人眾正把仙祖法蛻與百無禁忌籙推向黃金屋；公子在那裡等待一場真正的戰鬥。", recruitmentPool: ["ningguang", "keqing", "ganyu", "xiao-genshin", "beidou", "xiangling", "chu-xuan", "qi-tengyi", "zhan-lan", "luo-yinglong"], normal: ["genshin-guili-fatui", "genshin-golden-house-entry"], elite: ["genshin-adepti-summit"], miniboss: "genshin-golden-house-childe", boss: "genshin-osial-harbor", eventTitle: "送仙典儀與百無禁忌籙", eventText: "鍾離把契約留在沉默裡，凝光調動群玉閣，公子則把黃金屋變成魔王武裝的舞台。若中洲隊能看穿這場神明退位的測試，就能讓璃月以凡人之手接住奧賽爾。", scenarioPowerName: "璃月契約防線", scenarioPowerText: "本次遠征每回合全隊額外獲得 6 護甲，第一回合額外抽 1 張牌。", scenarioPower: { id: "liyue-contract-line", effect: "turnBlock", amount: 6 }, hiddenProtagonistId: "zhongli-morax", eventChoices: { stage1: [{ id: "genshin-rite-of-parting", title: "完成送仙典儀", text: "跟隨鍾離收攏夜泊石、永生香與儀式線索，讓假死的岩神測試不再把璃月推向失控。" }, { id: "genshin-golden-house-rush", title: "直奔黃金屋", text: "跳過儀式迷霧，直接追上公子與仙祖法蛻，在魔王武裝完全解放前打穿他的節奏。" }, { id: "genshin-qixing-defense", title: "接入七星防線", text: "讓凝光、刻晴與甘雨把通緝、仙人、千岩軍與群玉閣火力重新排成同一張戰術圖。" }], stage2: { "genshin-rite-of-parting": [{ id: "genshin-contract-read", title: "讀懂岩神契約", text: "齊騰一與楚軒把送仙物件逐一標記，確認鍾離不是受害者，而是在測試璃月是否能離開神明。" }, { id: "genshin-adepti-trust", title: "取得仙人信任", text: "把絕雲間仙人的敵意壓下去，讓削月、理水與留雲把戰場交給璃月港。" }], "genshin-golden-house-rush": [{ id: "genshin-childe-duel-window", title: "壓住公子水雷節奏", text: "公子的水刃與邪眼雷光輪換太快，必須用中洲隊的火力把魔王武裝打出硬直。" }, { id: "genshin-sigil-disrupt", title: "截斷百無禁忌籙", text: "先毀掉愚人眾複製的符籙通道，避免奧賽爾提前破封。" }], "genshin-qixing-defense": [{ id: "genshin-jade-chamber-aim", title: "校準群玉閣炮擊", text: "凝光把群玉閣壓到海面上方，刻晴調整千岩軍撤離線，甘雨把火力窗口寫成命令。" }, { id: "genshin-harbor-evacuation", title: "疏散璃月港", text: "北斗與香菱帶人從碼頭撤出，萬民堂火線和南十字船隊把平民拉出潮位線。" }] }, stage3: { "genshin-contract-read": [{ id: "genshin-morax-contract-revealed", title: "岩王帝君現身立約", text: "鍾離承認契約的最後條款：若璃月能接住魔神，他便以凡人身份加入中洲隊，觀察新的契約。" }, { id: "genshin-contract-stone-tablet", title: "保留契約石板", text: "不揭開鍾離身份，只把契約石板拓印成主神承認的岩元素防線。" }], "genshin-adepti-trust": [{ id: "genshin-morax-contract-revealed", title: "岩王帝君現身立約", text: "仙人承認璃月港的選擇，鍾離把最後的神明擔保交給凡人。" }, { id: "genshin-adepti-talisman", title: "帶走仙家符籙", text: "仙人給出符籙防線，隊伍換取傳說裝備而不是立即招募鍾離。" }], "genshin-childe-duel-window": [{ id: "genshin-childe-defeated", title: "擊破魔王武裝", text: "公子被打出黃金屋，愚人眾的節奏斷裂，隊伍取得水雷邪眼碎片與本次遠征攻擊窗口。" }, { id: "genshin-morax-contract-revealed", title: "以公子為契約見證", text: "讓公子的敗北成為契約成立的證詞，逼鍾離承認中洲隊已經看穿測試。" }], "genshin-sigil-disrupt": [{ id: "genshin-sigil-lockdown", title: "封住符籙複製線", text: "百無禁忌籙被截斷，奧賽爾延後破封，璃月港防線多出準備時間。" }, { id: "genshin-childe-defeated", title: "回頭擊破公子", text: "符籙通道被封後，公子只能以魔王武裝正面迎戰。" }], "genshin-jade-chamber-aim": [{ id: "genshin-jade-chamber-sacrifice", title: "群玉閣墜海鎮魔", text: "凝光放棄群玉閣，仙人與七星合力把奧賽爾重新壓回孤雲閣。" }, { id: "genshin-morax-contract-revealed", title: "凡人接住神明考題", text: "群玉閣火力證明璃月不必再由岩神親自出手，鍾離的隱藏招募條件成立。" }], "genshin-harbor-evacuation": [{ id: "genshin-harbor-saved", title: "璃月港撤離完成", text: "碼頭人群被撤出潮位線，隊伍換取恢復與支線獎勵。" }, { id: "genshin-jade-chamber-sacrifice", title: "以群玉閣完成封印", text: "撤離完成後，凝光終於能把群玉閣砸向奧賽爾而不牽連港口。" }] } }, eventOutcomes: { "genshin-morax-contract-revealed": { title: "新契約成立", text: "鍾離以岩王帝君身份補完最後條款：璃月由人治理，契約由人承擔。他以隱藏人物身份加入隊伍，將岩元素權柄暫時借給中洲隊。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "morax-contract-route", effect: "turnBlock", amount: 8 }], rewards: ["隱藏角色：鍾離", "支線劇情 +2", "本次遠征每回合護甲 +8"], costs: ["璃月正式進入無神治理，後續戰鬥不再有岩神托底。"], storyImpact: "請仙典儀、送仙典儀、黃金屋與奧賽爾封印被串成一次完整的璃月交接，岩王帝君不再替凡人代答。", worldState: "群玉閣與仙眾共同守住海面，七星接下璃月，愚人眾失去把魔神危機嫁禍給璃月的窗口。" }, "genshin-contract-stone-tablet": { title: "契約石板拓印", text: "你們沒有揭開鍾離身份，但契約石板被主神承認為岩元素強化。", effects: [{ type: "scenario-power" }, { type: "side-story", amount: 1 }], rewards: ["劇本增益：璃月契約防線", "支線劇情 +1"], costs: ["鍾離仍停留在旁觀者位置，隱藏招募延後。"], storyImpact: "璃月的神明退位仍在進行，但中洲隊只保留了契約工具，沒有真正改寫核心見證。", worldState: "送仙典儀繼續推進，港口壓力稍微下降。" }, "genshin-adepti-talisman": { title: "仙家符籙入手", text: "仙人把防線符籙交給隊伍，代價是中洲隊必須承受仙眾審視。", effects: [{ type: "legendary-equipment" }, { type: "stress", amount: 18 }], rewards: ["傳說裝備"], costs: ["全隊壓力 +18"], storyImpact: "仙人沒有完全信任七星，但願意讓凡人先守住璃月港。", worldState: "絕雲間與璃月港之間的敵意降溫。" }, "genshin-childe-defeated": { title: "公子敗出黃金屋", text: "水刃、雷槍與魔王武裝被逐段拆開。公子承認這場戰鬥夠痛快，愚人眾奪取神之心的節奏被迫轉入幕後。", effects: [{ type: "run-power", id: "foul-legacy-break", effect: "attackBonus", amount: 6 }, { type: "reward-points", amount: 1200 }], rewards: ["本次遠征攻擊 +6", "獎勵點 +1200"], costs: ["奧賽爾仍可能破封，必須回防港口。"], storyImpact: "黃金屋之戰不再只是旅行者單挑公子，中洲隊把魔王武裝的威脅提前暴露給璃月。", worldState: "北國銀行的暗線暫時沉默，但魔神封印仍在海底震動。" }, "genshin-sigil-lockdown": { title: "百無禁忌籙封鎖", text: "複製符籙被燒毀，愚人眾無法立刻喚醒奧賽爾。隊伍獲得喘息與岩元素防線。", effects: [{ type: "run-power", id: "sigil-lockdown-line", effect: "openingBlock", amount: 12 }, { type: "heal", amount: 0.12, stressRelief: 10 }], rewards: ["開場護甲 +12", "全隊恢復與壓力下降"], costs: ["錯過一次直接擊破公子的窗口"], storyImpact: "璃月港多出準備時間，群玉閣可以從象徵變成真正的決戰武器。", worldState: "孤雲閣海面短暫平靜，千岩軍撤離線完整。" }, "genshin-jade-chamber-sacrifice": { title: "群玉閣鎮海", text: "凝光親手放棄群玉閣，仙人、七星與中洲隊把火力匯成墜落軌跡，奧賽爾被重新壓回封印。", effects: [{ type: "scenario-power" }, { type: "rare-card" }, { type: "side-story", amount: 1 }], rewards: ["劇本增益：璃月契約防線", "稀有牌獎勵", "支線劇情 +1"], costs: ["群玉閣沉入海面，凝光失去最重要的戰略高地。"], storyImpact: "凡人用自己的代價完成封印，岩神退位的考題被璃月正面答完。", worldState: "港口得救，七星威望上升，仙眾承認凡人的決意。" }, "genshin-harbor-saved": { title: "港口撤離完成", text: "北斗的船隊與萬民堂火線把人群撤出潮位線，隊伍傷勢恢復，支線判定補回。", effects: [{ type: "heal", amount: 0.18, stressRelief: 18 }, { type: "side-story", amount: 1 }], rewards: ["全隊恢復與壓力下降", "支線劇情 +1"], costs: ["少拿一段正面擊破魔神的火力窗口"], storyImpact: "璃月港不再只是被魔神威脅的人群背景，而是被每一條街道共同救下來的城市。", worldState: "碼頭保存完整，奧賽爾戰後重建壓力下降。" } } };
  scenarioOpenings["genshin-liyue-childe"] = {
    title: "璃月契約的最後一夜",
    premise: "白光散去時，請仙典儀剛剛中斷。岩王帝君的法蛻落在玉京台，旅行者成了嫌疑人，璃月七星與仙人彼此猜疑；而黃金屋深處，公子已經準備用百無禁忌籙把漩渦之魔神推上海面。",
    dialogue: [
      { speaker: "主神", line: "主線：追查岩神遇刺、完成送仙典儀、擊敗黃金屋公子，並在奧賽爾破封前守住璃月港。隱藏判定：看穿鍾離契約。" },
      { speaker: "鍾離", line: "契約既成，便該有人履行。只是這一次，答案未必仍由神明寫下。" },
      { speaker: "凝光", line: "群玉閣可以是棋盤，也可以是代價。若海面真的裂開，我會親自落子。" },
      { speaker: "刻晴", line: "璃月不能永遠等神明開口。千岩軍、七星、仙人，都必須在今晚站到同一條線上。" },
      { speaker: "公子", line: "既然你們也來到黃金屋，那就別浪費時間。打一場，看看誰能先逼出真正的底牌。" },
      { speaker: "楚軒", line: "這不是單純的弒神疑案，而是神明退位壓力測試。公子是外部衝擊，奧賽爾是最終驗證。" }
    ],
    panels: [
      { enemyId: "genshin-fatui-skirmishers", title: "請仙典儀中斷", text: "玉京台上人群驚散，愚人眾在混亂邊緣收攏情報，岩神法蛻讓整座璃月失聲。" },
      { enemyId: "genshin-ruin-guard-line", title: "歸離原追查", text: "遺跡守衛在荒草裡重啟，古老機關與愚人眾暗線把線索一路推向黃金屋。" },
      { enemyId: "genshin-adepti-trial", title: "絕雲間仙眾", text: "仙人立在雲海石台之上，契約、憤怒與不信任像結界一樣壓向凡人。" },
      { enemyId: "genshin-childe-foul-legacy", title: "黃金屋公子", text: "水刃落地，雷光拔高，公子的魔王武裝在仙祖法蛻前撕開第二層戰場。" },
      { enemyId: "genshin-osial-vortex", title: "奧賽爾破封", text: "孤雲閣海面翻起巨浪，群玉閣下墜前的一瞬，璃月港所有火力同時指向魔神。" }
    ]
  };
  genshinLiyueScenario.opening = scenarioOpenings["genshin-liyue-childe"];
  scenarios.push(genshinLiyueScenario);
  hiddenProtagonistsByScenario["genshin-liyue-childe"] = "zhongli-morax";

  const genshinInazumaCharacters = [
    { id: "raiden-ei", name: "雷電影", role: "永恆雷神", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 132, stress: 6, energyContribution: -1, passiveId: "opening-energy", passiveText: "隱藏人物。第一回合全隊額外獲得 1 能量；一心淨土會把敵人的第一波壓迫斬斷。", signatureCardId: "raiden-musou-shinsetsu", unlock: "hidden-inazuma-eternity", hidden: true },
    { id: "kamisato-ayaka", name: "神里綾華", role: "社奉行白鷺公主", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 86, stress: 8, energyContribution: 1, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上攻擊牌傷害 +6。霜滅會把眼狩令的縫隙凍成破口。", signatureCardId: "ayaka-soumetsu", unlock: "genshin-inazuma-vision-hunt" },
    { id: "yoimiya", name: "宵宮", role: "長野原煙火師", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 84, stress: 10, energyContribution: 1, passiveId: "first-attack-burn", passiveText: "每回合第一張攻擊牌使命中目標燃燒 4 點。煙火會把無聲的願望炸成信號。", signatureCardId: "yoimiya-ryukin-saxifrage", unlock: "genshin-inazuma-vision-hunt" },
    { id: "sangonomiya-kokomi", name: "珊瑚宮心海", role: "海祇島軍師", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 92, stress: 5, energyContribution: 2, passiveId: "turn-heal", passiveText: "回合開始時全隊恢復 2 生命。海祇島的戰線靠補給與預案活下去。", signatureCardId: "kokomi-nereids-ascension", unlock: "genshin-inazuma-vision-hunt" },
    { id: "kaedehara-kazuha", name: "楓原萬葉", role: "浪人風詩劍士", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 88, stress: 7, energyContribution: 1, passiveId: "opening-draw", passiveText: "每場戰鬥第一回合額外抽 1 張牌。風會把戰場上最細的殺意先送到耳邊。", signatureCardId: "kazuha-kazuha-slash", unlock: "genshin-inazuma-vision-hunt" },
    { id: "kujou-sara", name: "九條裟羅", role: "天領奉行大將", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 90, stress: 12, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透護甲。天狗羽箭會先撕開敵人的指揮線。", signatureCardId: "sara-tengu-jurai", unlock: "genshin-inazuma-vision-hunt" },
    { id: "arataki-itto", name: "荒瀧一斗", role: "荒瀧派鬼王", faction: "原神·稻妻", factionId: "genshin-inazuma", maxHp: 118, stress: 16, energyContribution: -1, passiveId: "fifth-card-damage", passiveText: "每回合第 5 張牌額外對所有敵人造成 6 穿甲傷害。鬼王的氣勢通常比計畫先到。", signatureCardId: "itto-royal-descent", unlock: "genshin-inazuma-vision-hunt" }
  ];
  characters.push(...genshinInazumaCharacters);

  customTags.push(
    { id: "electro-vision-inazuma", name: "稻妻雷願", family: "元素力", tier: "A", cost: 8200, art: "./src/assets/generated/skill-raiden-musou-shinsetsu.webp", text: "第一回合能量 +1；每回合第一張攻擊牌穿透護甲。", effects: { openingEnergy: 1, firstAttackPierce: 1 } },
    { id: "sangonomiya-war-table", name: "海祇兵法", family: "戰術", tier: "B", cost: 3600, art: "./src/assets/generated/skill-kokomi-nereids-ascension.webp", text: "開場抽 1 張牌；回合開始全隊恢復 2 生命。", effects: { openingDraw: 1, turnHealAll: 2 } },
    { id: "hanamizaka-firework", name: "花見坂煙火", family: "燃燒", tier: "B", cost: 3400, art: "./src/assets/generated/skill-yoimiya-ryukin-saxifrage.webp", text: "第一張攻擊牌燃燒 +5；第 5 張牌抽 1 張。", effects: { firstAttackBurn: 5, fifthCardDraw: 1 } }
  );
  customMutations.push(
    { id: "electro-sharingan-judgment", name: "雷瞳裁決", requiredTags: ["electro-vision-inazuma", "sharingan-prediction"], art: "./src/assets/generated/skill-raiden-musou-shinsetsu.webp", text: "開場閃避 +1、能量 +1；第一張戰術牌使所有敵人虛弱 5 點。", effects: { openingEvade: 1, openingEnergy: 1, firstTacticWeakAll: 5 } },
    { id: "firework-black-sun", name: "黑日煙火", requiredTags: ["hanamizaka-firework", "black-flame-seed"], art: "./src/assets/generated/skill-yoimiya-ryukin-saxifrage.webp", text: "第一張攻擊牌燃燒 +12。單體攻擊命中帶狀態敵人時傷害 +5。", effects: { firstAttackBurn: 12, statusExploitBonus: 5 } },
    { id: "watatsumi-qi-command", name: "海祇內息陣", requiredTags: ["sangonomiya-war-table", "inner-qi-breath"], art: "./src/assets/generated/skill-kokomi-nereids-ascension.webp", text: "回合開始全隊恢復 3 生命並獲得 4 護甲；第一張戰術牌抽 1 張。", effects: { turnHealAll: 3, turnBlockAll: 4, firstTacticDraw: 1 } }
  );

  cards.push(
    { id: "raiden-musou-shinsetsu", name: "雷電影·夢想真說", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 44, pierce: true, gainEnergy: 1, weakAll: 5, text: "無想一刀斬開一心淨土，穿透護甲對所有敵人造成 44 傷害並虛弱 5 點，獲得 1 能量。", upgrade: { damageAll: 62, weakAll: 8 }, tags: ["雷電影", "無想一刀"] },
    { id: "ayaka-soumetsu", name: "神里綾華·神里流霜滅", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 30, damageAll: 16, weakAll: 5, text: "霜風雪關扇切入敵陣，造成 30 單體傷害與 16 群體傷害，所有敵人虛弱 5 點。", upgrade: { damage: 42, damageAll: 24, weakAll: 8 }, tags: ["神里綾華", "霜滅"] },
    { id: "yoimiya-ryukin-saxifrage", name: "宵宮·琉金雲間草", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 20, burnAll: 8, draw: 1, text: "煙火在敵陣上空炸開，對所有敵人造成 20 傷害並燃燒 8 點，抽 1 張牌。", upgrade: { damageAll: 30, burnAll: 12, draw: 2 }, tags: ["宵宮", "煙火"] },
    { id: "kokomi-nereids-ascension", name: "心海·海人化羽", category: "signature", type: "support", rarity: "signature", cost: 2, healAll: 12, blockAll: 14, draw: 1, reduceStress: 5, text: "海月潮汐覆蓋戰線，全隊恢復 12 生命、獲得 14 護甲、壓力 -5，抽 1 張牌。", upgrade: { healAll: 18, blockAll: 22, reduceStress: 8, draw: 2 }, tags: ["心海", "海祇島"] },
    { id: "kazuha-kazuha-slash", name: "萬葉·萬葉之一刀", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 24, weakAll: 4, draw: 1, evadeOwner: 1, text: "風聲收束成一刀，對所有敵人造成 24 傷害並虛弱 4 點，抽 1 張牌，萬葉獲得 1 次閃避。", upgrade: { damageAll: 36, weakAll: 7, draw: 2 }, tags: ["萬葉", "風"] },
    { id: "sara-tengu-jurai", name: "九條裟羅·天狗咒雷", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 38, pierce: true, blockAll: 10, weakTarget: 6, text: "天狗羽箭落雷，穿透護甲造成 38 傷害並使目標虛弱 6 點，全隊獲得 10 護甲。", upgrade: { damage: 54, blockAll: 18, weakTarget: 9 }, tags: ["九條裟羅", "天狗"] },
    { id: "itto-royal-descent", name: "荒瀧一斗·最惡鬼王", category: "signature", type: "attack", rarity: "signature", cost: 3, damage: 56, damageAll: 12, addStress: 5, blockAll: 12, text: "鬼王金碎棒正面砸下，造成 56 單體傷害與 12 群體傷害，全隊獲得 12 護甲，壓力 +5。", upgrade: { damage: 74, damageAll: 20, addStress: 2, blockAll: 20 }, tags: ["荒瀧一斗", "鬼王"] },
    { id: "genshin-inazuma-iai", name: "雷光居合", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 34, pierce: true, gainEnergy: 1, text: "穿透護甲造成 34 傷害並獲得 1 能量。眼狩令的刀光快到只剩雷聲。", upgrade: { damage: 48 }, tags: ["原神", "稻妻", "雷"], sourceId: "genshin-inazuma", sourceName: "原神·稻妻" },
    { id: "genshin-inazuma-resistance-plan", name: "海祇反攻策", category: "general", type: "support", rarity: "rare", cost: 2, healAll: 8, blockAll: 14, draw: 1, text: "全隊恢復 8 生命、獲得 14 護甲，抽 1 張牌。心海的預案把敗退變成誘敵。", upgrade: { healAll: 13, blockAll: 22, draw: 2 }, tags: ["原神", "稻妻", "海祇島"], sourceId: "genshin-inazuma", sourceName: "原神·稻妻" },
    { id: "genshin-inazuma-firework-signal", name: "長野原煙火信號", category: "general", type: "attack", rarity: "uncommon", cost: 1, damageAll: 12, burnAll: 5, text: "對所有敵人造成 12 傷害並燃燒 5 點。煙火不是慶典，是反抗軍集合信號。", upgrade: { damageAll: 20, burnAll: 8 }, tags: ["原神", "稻妻", "煙火"], sourceId: "genshin-inazuma", sourceName: "原神·稻妻" },
    { id: "genshin-inazuma-vision-echo", name: "願望迴響", category: "general", type: "tactic", rarity: "uncommon", cost: 1, draw: 2, weakAll: 3, reduceStress: 4, text: "抽 2 張牌，所有敵人虛弱 3 點，全隊壓力 -4。被奪走的神之眼仍在千手百眼像下回響。", upgrade: { draw: 3, weakAll: 5, reduceStress: 7 }, tags: ["原神", "稻妻", "願望"], sourceId: "genshin-inazuma", sourceName: "原神·稻妻" }
  );

  equipment.push(
    { id: "mistsplitter-reforged", name: "霧切之回光", rarity: "legendary", effect: "firstAttackPierce", amount: 10, upgradedAmount: 15, text: "每回合第一張攻擊牌穿透護甲，並額外造成 10 點傷害。刀光像稻妻雷暴裡的裂縫。", sourceId: "genshin-inazuma-equipment", sourceName: "稻妻神器" },
    { id: "thundering-pulse", name: "飛雷之弦振", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。弓弦震動時，煙火與雷鳴同時落下。", sourceId: "genshin-inazuma-equipment", sourceName: "稻妻神器" },
    { id: "omamori-yae", name: "鳴神御守", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。八重神子的御守總在最尷尬時刻派上用場。", sourceId: "genshin-inazuma-equipment", sourceName: "稻妻神器" },
    { id: "vision-shell", name: "神之眼空殼", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "第一回合額外獲得 1 能量。空殼裡殘留的願望會短暫照亮一心淨土。", sourceId: "genshin-inazuma-equipment", sourceName: "稻妻神器" }
  );

  bloodlines.push(
    { characterId: "raiden-ei", name: "一心淨土", text: "夢想真說額外造成 14 群體穿甲傷害，並使所有敵人再虛弱 6 點。", sideStoryCost: { rewardPointCost: 15000, sideStoryCost: 6 }, effect: { extraDamageAll: 14, weakAll: 6 } },
    { characterId: "kamisato-ayaka", name: "白鷺霜華", text: "神里流霜滅穿透護甲，額外使所有敵人虛弱 5 點。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { pierce: true, weakAll: 5 } },
    { characterId: "yoimiya", name: "長野原火候", text: "琉金雲間草額外燃燒所有敵人 8 點，並抽 1 張牌。", sideStoryCost: { rewardPointCost: 8600, sideStoryCost: 3 }, effect: { burnAll: 8, draw: 1 } },
    { characterId: "sangonomiya-kokomi", name: "現人神巫女兵法", text: "海人化羽額外恢復全隊 8 生命，並讓全隊壓力再下降 5。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { healAll: 8, reduceStress: 5 } },
    { characterId: "kaedehara-kazuha", name: "友人願望之風", text: "萬葉之一刀額外抽 1 張牌，萬葉獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 4 }, effect: { draw: 1, evadeOwner: 1 } },
    { characterId: "kujou-sara", name: "天狗雷羽", text: "天狗咒雷額外造成 12 傷害，並讓全隊獲得 8 護甲。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { extraDamage: 12, blockAll: 8 } },
    { characterId: "arataki-itto", name: "赤鬼王血", text: "最惡鬼王額外造成 16 單體傷害，並使一斗獲得 10 護甲。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 4 }, effect: { extraDamage: 16, blockOwner: 10 } }
  );

  const cyberpunkEdgerunnersCharacters = [
    { id: "david-martinez", name: "大衛·馬丁尼茲", role: "沙德威斯坦邊緣行者", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 112, stress: 30, energyContribution: -1, passiveId: "opening-overdrive", passiveText: "隱藏人物。第一回合額外獲得 2 能量，但自身壓力 +8；沙德威斯坦會把夜城的第一秒拉長到足夠改命。", signatureCardId: "david-sandevistan-overdrive", unlock: "hidden-night-city-moon", hidden: true },
    { id: "lucy-kushinada", name: "露西", role: "月面夢想網路行者", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 74, stress: 12, energyContribution: 3, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。她會先切斷敵方網路，再讓隊伍進場。", signatureCardId: "lucy-moonwire-breach", unlock: "cyberpunk-edgerunners-night-city" },
    { id: "rebecca-edgerunners", name: "蕾貝卡", role: "雙槍狂火突擊手", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 86, stress: 22, energyContribution: 0, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。她的第二聲槍響通常比警報還快。", signatureCardId: "rebecca-guts-barrage", unlock: "cyberpunk-edgerunners-night-city" },
    { id: "maine-edgerunners", name: "曼恩", role: "重鉻義體隊長", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 122, stress: 28, energyContribution: -1, passiveId: "front-guard", passiveText: "回合開始前排與生命最低隊員獲得 4 護甲。重鉻義體把火線扛在最前面。", signatureCardId: "maine-projectile-launcher", unlock: "cyberpunk-edgerunners-night-city" },
    { id: "dorio-edgerunners", name: "朵莉歐", role: "近戰護衛副隊", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 104, stress: 16, energyContribution: 1, passiveId: "turn-block", passiveText: "回合開始全隊獲得 3 護甲。她會把失控的隊友和槍線一起按回隊形。", signatureCardId: "dorio-bodyguard-lock", unlock: "cyberpunk-edgerunners-night-city" },
    { id: "kiwi-edgerunners", name: "琦薇", role: "冷接口黑客", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 66, stress: 10, energyContribution: 3, passiveId: "intent-draw", passiveText: "敵人準備防禦或施加壓力時，回合開始額外抽 1 張牌。冷啟動比信任更可靠。", signatureCardId: "kiwi-icebreaker", unlock: "cyberpunk-edgerunners-night-city" },
    { id: "falco-edgerunners", name: "法爾科", role: "夜城撤離車手", faction: "Cyberpunk: Edgerunners", factionId: "cyberpunk-edgerunners", maxHp: 92, stress: 13, energyContribution: 1, passiveId: "opening-draw", passiveText: "每場戰鬥第一回合額外抽 1 張牌。車輪先找到退路，槍才決定誰能上車。", signatureCardId: "falco-getaway-drive", unlock: "cyberpunk-edgerunners-night-city" }
  ];
  characters.push(...cyberpunkEdgerunnersCharacters);

  customTags.push(
    { id: "sandevistan-reflexware", name: "沙德威斯坦神經件", family: "義體", tier: "A", cost: 8400, art: "./src/assets/generated/skill-david-sandevistan-overdrive.webp", text: "第一回合能量 +1；開場閃避 +1；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, openingEvade: 1, turnStressAll: 1 } },
    { id: "netrunner-icebath", name: "冰浴網路行者", family: "黑客", tier: "B", cost: 3800, art: "./src/assets/generated/skill-lucy-moonwire-breach.webp", text: "第一張戰術牌抽 1 張並使所有敵人虛弱 3 點。", effects: { firstTacticDraw: 1, firstTacticWeakAll: 3 } },
    { id: "chrome-tolerance", name: "重鉻耐受", family: "義體", tier: "A", cost: 7800, art: "./src/assets/generated/equipment-military-grade-sandevistan.webp", text: "最大生命 +15；攻擊牌傷害 +2；回合開始全隊壓力 +1。", effects: { maxHp: 15, attackBonus: 2, turnStressAll: 1 } }
  );
  customMutations.push(
    { id: "sandevistan-super-soldier", name: "超兵沙德威斯坦", requiredTags: ["sandevistan-reflexware", "super-soldier-serum"], art: "./src/assets/generated/skill-david-sandevistan-overdrive.webp", text: "第一回合能量 +2、開場閃避 +1，攻擊牌傷害 +2。", effects: { openingEnergy: 2, openingEvade: 1, attackBonus: 2 } },
    { id: "netrunner-sharingan-loop", name: "冰浴寫輪迴路", requiredTags: ["netrunner-icebath", "sharingan-prediction"], art: "./src/assets/generated/skill-lucy-moonwire-breach.webp", text: "開場抽 1 張牌；第一張戰術牌使所有敵人虛弱 6 點並抽 1 張。", effects: { openingDraw: 1, firstTacticWeakAll: 6, firstTacticDraw: 1 } },
    { id: "chrome-g-virus-frame", name: "重鉻G病毒骨架", requiredTags: ["chrome-tolerance", "g-virus-regeneration"], art: "./src/assets/generated/equipment-cyberskeleton-frame.webp", text: "最大生命 +25。回合開始時全隊恢復 4 生命，所有攻擊牌傷害 +2。", effects: { maxHp: 25, turnHealOwner: 4, attackBonus: 2 } }
  );

  cards.push(
    { id: "david-sandevistan-overdrive", name: "大衛·沙德威斯坦超頻", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 38, pierce: true, gainEnergy: 1, evadeOwner: 1, addStress: 6, text: "大衛把時間切成殘影，穿透護甲對所有敵人造成 38 傷害，獲得 1 能量與 1 次閃避；全隊壓力 +6。", upgrade: { damageAll: 56, addStress: 3 }, tags: ["大衛", "沙德威斯坦"] },
    { id: "lucy-moonwire-breach", name: "露西·月面線纜入侵", category: "signature", type: "tactic", rarity: "signature", cost: 2, damageAll: 14, weakAll: 6, draw: 2, reduceStress: 4, text: "單分子線纜與深網入侵同時切入，對所有敵人造成 14 傷害並虛弱 6 點，抽 2 張牌，全隊壓力 -4。", upgrade: { damageAll: 24, weakAll: 9, draw: 3 }, tags: ["露西", "黑客"] },
    { id: "rebecca-guts-barrage", name: "蕾貝卡·GUTS亂射", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 42, damageAll: 10, burnAll: 4, text: "霰彈火力近距離炸開，造成 42 單體傷害與 10 群體傷害，所有敵人燃燒 4 點。", upgrade: { damage: 60, damageAll: 18, burnAll: 7 }, tags: ["蕾貝卡", "重火力"] },
    { id: "maine-projectile-launcher", name: "曼恩·腕炮壓制", category: "signature", type: "attack", rarity: "signature", cost: 2, damageAll: 26, blockAll: 14, addStress: 4, text: "腕部發射器轟開槍線，對所有敵人造成 26 傷害，全隊獲得 14 護甲；全隊壓力 +4。", upgrade: { damageAll: 38, blockAll: 22, addStress: 2 }, tags: ["曼恩", "重鉻"] },
    { id: "dorio-bodyguard-lock", name: "朵莉歐·近身封鎖", category: "signature", type: "guard", rarity: "signature", cost: 2, damage: 24, blockAll: 24, weakTarget: 6, text: "朵莉歐貼身壓住火線，造成 24 傷害並使目標虛弱 6 點，全隊獲得 24 護甲。", upgrade: { damage: 36, blockAll: 36, weakTarget: 9 }, tags: ["朵莉歐", "護衛"] },
    { id: "kiwi-icebreaker", name: "琦薇·破冰後門", category: "signature", type: "tactic", rarity: "signature", cost: 1, draw: 2, weakAll: 4, poisonAll: 4, text: "冰冷後門鑽進敵方義眼，抽 2 張牌，所有敵人虛弱 4 點並中毒 4 點。", upgrade: { draw: 3, weakAll: 6, poisonAll: 7 }, tags: ["琦薇", "破冰"] },
    { id: "falco-getaway-drive", name: "法爾科·極限撤離", category: "signature", type: "support", rarity: "signature", cost: 1, blockAll: 12, draw: 1, evadeAll: 1, reduceStress: 5, text: "法爾科把車甩進槍線死角，全隊獲得 12 護甲與 1 次閃避，抽 1 張牌，壓力 -5。", upgrade: { blockAll: 20, draw: 2, reduceStress: 8 }, tags: ["法爾科", "撤離"] },
    { id: "edgerunners-sandevistan-slash", name: "沙德威斯坦殘影斬", category: "general", type: "attack", rarity: "rare", cost: 2, damage: 34, pierce: true, evadeOwner: 1, addStress: 3, text: "穿透護甲造成 34 傷害，使用者獲得 1 次閃避；全隊壓力 +3。夜城的速度永遠有利息。", upgrade: { damage: 49, addStress: 1 }, tags: ["Cyberpunk", "沙德威斯坦"], sourceId: "cyberpunk-edgerunners", sourceName: "Cyberpunk: Edgerunners" },
    { id: "edgerunners-smartgun-barrage", name: "智能槍彈幕", category: "general", type: "attack", rarity: "uncommon", cost: 1, damageAll: 13, weakAll: 3, text: "對所有敵人造成 13 傷害並虛弱 3 點。智能彈道會自己找到夜城最薄的掩體。", upgrade: { damageAll: 21, weakAll: 5 }, tags: ["Cyberpunk", "智能槍"], sourceId: "cyberpunk-edgerunners", sourceName: "Cyberpunk: Edgerunners" },
    { id: "edgerunners-icebath-breach", name: "冰浴深潛入侵", category: "general", type: "tactic", rarity: "rare", cost: 2, draw: 2, weakAll: 4, poisonAll: 4, text: "抽 2 張牌，所有敵人虛弱 4 點並中毒 4 點。黑牆邊緣的寒意會先熄掉敵方義體。", upgrade: { draw: 3, weakAll: 6, poisonAll: 7 }, tags: ["Cyberpunk", "黑客"], sourceId: "cyberpunk-edgerunners", sourceName: "Cyberpunk: Edgerunners" },
    { id: "edgerunners-crew-cover", name: "邊緣行者火力掩護", category: "general", type: "guard", rarity: "uncommon", cost: 1, blockAll: 16, counterDamage: 6, draw: 1, text: "全隊獲得 16 護甲，下一次反擊更重，抽 1 張牌。夜城小隊活下來靠的不是乾淨計畫。", upgrade: { blockAll: 25, counterDamage: 10, draw: 2 }, tags: ["Cyberpunk", "小隊"], sourceId: "cyberpunk-edgerunners", sourceName: "Cyberpunk: Edgerunners" }
  );

  equipment.push(
    { id: "military-grade-sandevistan", name: "軍用級沙德威斯坦", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "第一回合額外獲得 1 能量。植入件把戰場第一秒拆成可以搶跑的數十幀。", sourceId: "cyberpunk-equipment", sourceName: "夜城義體" },
    { id: "monowire-spool", name: "單分子線纜線圈", rarity: "rare", effect: "firstAttackPierce", amount: 8, upgradedAmount: 12, text: "每回合第一張攻擊牌穿透護甲，並額外造成 8 點傷害。線纜細到只在切開後才被看見。", sourceId: "cyberpunk-equipment", sourceName: "夜城義體" },
    { id: "guts-shotgun", name: "GUTS霰彈槍", rarity: "legendary", effect: "attackBonus", amount: 5, upgradedAmount: 8, text: "持有者存活時，所有攻擊牌傷害 +5。後座力像在提醒你別把夜城當遊樂場。", sourceId: "cyberpunk-equipment", sourceName: "夜城義體" },
    { id: "cyberskeleton-frame", name: "賽博骨架框體", rarity: "legendary", effect: "turnBlock", amount: 7, upgradedAmount: 11, text: "回合開始全隊獲得 7 護甲。過重框架會替隊伍扛住火力，也會把使用者往邊緣推。", sourceId: "cyberpunk-equipment", sourceName: "夜城義體" }
  );

  bloodlines.push(
    { characterId: "david-martinez", name: "邊緣行者適格", text: "沙德威斯坦超頻額外造成 12 群體穿甲傷害，並讓大衛再獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 15000, sideStoryCost: 6 }, effect: { extraDamageAll: 12, evadeOwner: 1 } },
    { characterId: "lucy-kushinada", name: "月面深網夢", text: "月面線纜入侵額外抽 1 張牌，並使所有敵人再虛弱 4 點。", sideStoryCost: { rewardPointCost: 9800, sideStoryCost: 4 }, effect: { draw: 1, weakAll: 4 } },
    { characterId: "rebecca-edgerunners", name: "霰彈狂心", text: "GUTS亂射額外造成 14 單體傷害，並燃燒所有敵人 5 點。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { extraDamage: 14, burnAll: 5 } },
    { characterId: "maine-edgerunners", name: "重鉻隊長", text: "腕炮壓制額外提供全隊 12 護甲，並造成 8 群體傷害。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { blockAll: 12, extraDamageAll: 8 } },
    { characterId: "dorio-edgerunners", name: "副隊防線", text: "近身封鎖額外提供全隊 10 護甲，並讓朵莉歐獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 8200, sideStoryCost: 3 }, effect: { blockAll: 10, evadeOwner: 1 } },
    { characterId: "kiwi-edgerunners", name: "冷啟動後門", text: "破冰後門額外使所有敵人中毒 5 點，並抽 1 張牌。", sideStoryCost: { rewardPointCost: 8400, sideStoryCost: 3 }, effect: { poisonAll: 5, draw: 1 } },
    { characterId: "falco-edgerunners", name: "最後撤離線", text: "極限撤離額外讓全隊獲得 8 護甲，並降低 4 壓力。", sideStoryCost: { rewardPointCost: 8000, sideStoryCost: 3 }, effect: { blockAll: 8, reduceStress: 4 } }
  );

  enemies.push(
    { id: "genshin-inazuma-tenryou-samurai", name: "天領奉行武士", maxHp: 340, stressAura: 16, intents: [{ kind: "attack", label: "眼狩令突刺", amount: 56, targetMode: "front" }, { kind: "guard", label: "奉行陣列", amount: 46 }, { kind: "stress", label: "通緝布告", amount: 26, targetMode: "all" }] },
    { id: "genshin-inazuma-kairagi-line", name: "海亂鬼雷火線", maxHp: 430, stressAura: 18, regen: 8, intents: [{ kind: "cleave", label: "雷火二連斬", amount: 34, targetMode: "all" }, { kind: "attack", label: "居合反撲", amount: 68, targetMode: "random" }, { kind: "regen", label: "惡鬼重整", amount: 36, block: 20 }] },
    { id: "genshin-inazuma-shogunate-elite", name: "幕府奪眼精銳", maxHp: 580, stressAura: 22, intents: [{ kind: "attack", label: "封願雷槍", amount: 84, targetMode: "random" }, { kind: "cleave", label: "鎮壓齊射", amount: 40, targetMode: "all" }, { kind: "stress", label: "願望剝離", amount: 38, targetMode: "all" }] },
    { id: "genshin-inazuma-signora-crimson-witch", name: "女士·熾烈魔女", maxHp: 760, stressAura: 28, regen: 10, intents: [{ kind: "cleave", label: "冰棺寒潮", amount: 46, targetMode: "all" }, { kind: "attack", label: "焚盡鞭火", amount: 92, targetMode: "front" }, { kind: "stress", label: "外交羞辱", amount: 44, targetMode: "all" }, { kind: "regen", label: "魔女燃燒", amount: 50, block: 28 }] },
    { id: "genshin-inazuma-raiden-puppet", name: "雷電將軍·永恆人偶", maxHp: 1120, stressAura: 36, regen: 18, intents: [{ kind: "attack", label: "無想一刀", amount: 132, targetMode: "front" }, { kind: "cleave", label: "夢想雷暴", amount: 62, targetMode: "all" }, { kind: "stress", label: "一心淨土封鎖", amount: 62, targetMode: "all" }, { kind: "regen", label: "永恆機關", amount: 74, block: 42 }], phaseTwo: { name: "雷電影 一心淨土", maxHp: 900, stressAura: 42, regen: 24, intents: [{ kind: "attack", label: "願望匯聚斬", amount: 150, targetMode: "random" }, { kind: "cleave", label: "雷鳴寂滅", amount: 76, targetMode: "all" }, { kind: "stress", label: "永恆質問", amount: 70, targetMode: "all" }, { kind: "regen", label: "神格重構", amount: 88, block: 50 }] } }
  );

  encounters.push(
    { id: "genshin-inazuma-ritou-decree", name: "離島·鎖國令盤查", tier: "normal", enemies: ["genshin-inazuma-tenryou-samurai", "genshin-inazuma-kairagi-line"], rewardPoints: 6600 },
    { id: "genshin-inazuma-komore-teahouse", name: "木漏茶室·社奉行密談", tier: "normal", enemies: ["genshin-inazuma-tenryou-samurai", "genshin-inazuma-tenryou-samurai"], rewardPoints: 6800 },
    { id: "genshin-inazuma-watatsumi-front", name: "海祇島·反抗軍前線", tier: "elite", enemies: ["genshin-inazuma-shogunate-elite", "genshin-inazuma-kairagi-line"], rewardPoints: 9600 },
    { id: "genshin-inazuma-tenshukaku-signora", name: "天守閣·御前決鬥", tier: "miniboss", enemies: ["genshin-inazuma-signora-crimson-witch"], rewardPoints: 14800 },
    { id: "genshin-inazuma-plane-euthymia", name: "一心淨土·永恆之戰", tier: "boss", enemies: ["genshin-inazuma-raiden-puppet"], rewardPoints: 25000 }
  );

  const genshinInazumaScenario = { id: "genshin-inazuma-vision-hunt", name: "原神·稻妻", subtitle: "眼狩令到一心淨土", intro: "白光落在離島碼頭時，鎖國令像鐵幕一樣罩住稻妻。神之眼被嵌進千手百眼神像，反抗軍在海祇島苦撐，天守閣內的御前決鬥正把一切推向雷電將軍的一刀。", recruitmentPool: ["kamisato-ayaka", "yoimiya", "sangonomiya-kokomi", "kaedehara-kazuha", "kujou-sara", "arataki-itto", "chu-xuan", "zhan-lan", "zero", "luo-yinglong"], normal: ["genshin-inazuma-ritou-decree", "genshin-inazuma-komore-teahouse"], elite: ["genshin-inazuma-watatsumi-front"], miniboss: "genshin-inazuma-tenshukaku-signora", boss: "genshin-inazuma-plane-euthymia", eventTitle: "眼狩令與永恆質問", eventText: "稻妻的願望被收進神像，八重神子等待有人把民眾的願望送進一心淨土。若中洲隊能讓雷電影聽見被奪走的聲音，永恆便不再只是停滯。", scenarioPowerName: "願望雷鳴", scenarioPowerText: "本次遠征第一回合額外獲得 1 能量，每回合全隊獲得 4 護甲。", scenarioPower: { id: "inazuma-wish-thunder", effect: "openingEnergy", amount: 1 }, hiddenProtagonistId: "raiden-ei", eventChoices: { stage1: [{ id: "inazuma-komore-network", title: "接入社奉行暗線", text: "跟隨神里綾華與托馬避開離島盤查，把眼狩令背後的願望名冊交給八重神子。" }, { id: "inazuma-watatsumi-counteroffensive", title: "支援海祇島反攻", text: "加入心海的反抗軍前線，用補給、誘敵與煙火信號拖住幕府軍。" }, { id: "inazuma-tenshukaku-duel", title: "直入天守閣御前", text: "以最快速度追上女士與雷電將軍，在御前決鬥和無想一刀前搶到決定權。" }], stage2: { "inazuma-komore-network": [{ id: "inazuma-yae-wish-plan", title: "交出願望名冊", text: "八重神子接過名冊，要求中洲隊把民眾願望帶進一心淨土，而不是只擊敗人偶。" }, { id: "inazuma-commission-infiltration", title: "潛入天領奉行", text: "讓楚軒與零點摸進奉行檔案庫，切斷眼狩令追捕名單。" }], "inazuma-watatsumi-counteroffensive": [{ id: "inazuma-kokomi-supply-web", title: "補全海祇補給線", text: "心海把每一次撤退都改寫成誘敵，讓反抗軍不是背景而是戰局槓桿。" }, { id: "inazuma-firework-uprising", title: "點燃煙火起義", text: "宵宮用長野原煙火把稻妻城的沉默炸開，讓被奪願望的人知道反抗還在。" }], "inazuma-tenshukaku-duel": [{ id: "inazuma-signora-trial", title: "御前擊敗女士", text: "在外交羞辱變成處決前，先把女士逼進熾烈魔女形態，讓愚人眾暗線暴露。" }, { id: "inazuma-kazuha-parry", title: "接住無想一刀", text: "讓萬葉帶著友人的願望站在刀前，替隊伍爭取進入一心淨土的一瞬。" }] }, stage3: { "inazuma-yae-wish-plan": [{ id: "inazuma-ei-wish-reached", title: "願望抵達一心淨土", text: "把千手百眼神像中回響的願望交給雷電影，讓她看見永恆之外仍有人活著前進。" }, { id: "inazuma-omamori-route", title: "收下神子御守", text: "不正面說服雷電影，先以八重神子的御守換取戰術增益與退路。" }], "inazuma-commission-infiltration": [{ id: "inazuma-decree-files-burned", title: "焚毀眼狩名冊", text: "天領奉行失去追捕清單，城內壓力下降，但雷電將軍的核心命令仍未動搖。" }, { id: "inazuma-ei-wish-reached", title: "以名冊作為願望證據", text: "把被剝奪的願望逐一擺到雷電影面前，逼永恆回答每一個名字。" }], "inazuma-kokomi-supply-web": [{ id: "inazuma-watatsumi-sustained", title: "反抗軍戰線續命", text: "海祇島撐過最危險的缺口，隊伍獲得恢復與支線判定。" }, { id: "inazuma-ei-wish-reached", title: "讓前線願望入淨土", text: "把海祇島士兵的求生、悔恨與勝利願望送進一心淨土。" }], "inazuma-firework-uprising": [{ id: "inazuma-firework-city-signal", title: "稻妻城煙火起義", text: "煙火成為全城信號，眼狩令的恐懼被短暫撕開。" }, { id: "inazuma-kazuha-parry-result", title: "煙火掩護萬葉突入", text: "宵宮的煙火替萬葉爭取一瞬，友人的神之眼再度亮起。" }], "inazuma-signora-trial": [{ id: "inazuma-signora-defeated", title: "御前決鬥勝出", text: "女士敗退，愚人眾對稻妻的干涉被迫轉入幕後。" }, { id: "inazuma-ei-wish-reached", title: "以御前勝負換取對話", text: "勝利不是終點，而是進入一心淨土的門票。" }], "inazuma-kazuha-parry": [{ id: "inazuma-kazuha-parry-result", title: "友人願望接刀", text: "萬葉用兩枚神之眼的光接住無想一刀，隊伍被推進一心淨土。" }, { id: "inazuma-ei-wish-reached", title: "趁刀光入淨土", text: "在無想一刀被接下的瞬間，中洲隊把願望推向雷電影本人。" }] } }, eventOutcomes: { "inazuma-ei-wish-reached": { title: "永恆開始流動", text: "雷電影聽見千手百眼神像中所有未熄滅的願望。她承認永恆不是停滯，並以隱藏角色身份加入中洲隊，觀察新的前進方式。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "plane-euthymia-route", effect: "openingEnergy", amount: 1 }], rewards: ["隱藏角色：雷電影", "支線劇情 +2", "本次遠征第一回合能量 +1"], costs: ["稻妻將面對重新開國後的動盪，不再能把痛苦封進永恆。"], storyImpact: "眼狩令、鎖國令、反抗軍與一心淨土被串成一次願望回流，雷電影第一次不再只聽見自己的答案。", worldState: "眼狩令解除，稻妻城與海祇島停火，天領奉行必須清算被愚人眾利用的裂縫。" }, "inazuma-omamori-route": { title: "神子御守入手", text: "八重神子把御守塞進隊伍手裡，笑著說下次別把神明的心結拖到最後一秒。", effects: [{ type: "legendary-equipment" }, { type: "side-story", amount: 1 }], rewards: ["傳說裝備", "支線劇情 +1"], costs: ["雷電影仍未真正被說服，隱藏招募延後。"], storyImpact: "八重神子保留了談判餘地，但永恆的核心仍等著下一次被敲開。", worldState: "鳴神大社暗線延續，稻妻局勢暫時緩和。" }, "inazuma-decree-files-burned": { title: "眼狩名冊焚毀", text: "追捕名冊在火中化成灰，幕府軍失去精準鎖定目標的能力。", effects: [{ type: "run-power", id: "decree-file-burn", effect: "openingBlock", amount: 12 }, { type: "heal", amount: 0.12, stressRelief: 10 }], rewards: ["開場護甲 +12", "全隊恢復與壓力下降"], costs: ["沒有直接進入一心淨土，雷電影仍在遠處。"], storyImpact: "被奪願望的人得到喘息，但眼狩令的根源還沒有被說服。", worldState: "稻妻城內追捕暫停，社奉行暗線安全撤離。" }, "inazuma-watatsumi-sustained": { title: "海祇戰線續命", text: "心海的預案讓反抗軍撐過缺糧與圍剿，前線不再只是等待失敗。", effects: [{ type: "heal", amount: 0.18, stressRelief: 18 }, { type: "side-story", amount: 1 }], rewards: ["全隊恢復與壓力下降", "支線劇情 +1"], costs: ["天守閣核心對話被延後。"], storyImpact: "海祇島獲得真正的戰術縱深，反抗軍能把願望送到城門前。", worldState: "海祇島士氣回升，幕府軍推進受阻。" }, "inazuma-firework-city-signal": { title: "煙火照亮稻妻城", text: "長野原煙火在城中炸開，沉默的人群第一次同時抬頭。", effects: [{ type: "rare-card" }, { type: "run-power", id: "firework-uprising", effect: "attackBonus", amount: 4 }], rewards: ["稀有牌獎勵", "本次遠征攻擊 +4"], costs: ["煙火暴露了反抗暗線，下一場戰鬥壓力上升。"], storyImpact: "願望不再只藏在神之眼裡，也藏在每一個抬頭的人心裡。", worldState: "城內戒嚴升級，但恐懼已經不再完整。" }, "inazuma-signora-defeated": { title: "御前決鬥勝出", text: "女士在天守閣敗出，冰與火都沒能替愚人眾保住稻妻的暗線。", effects: [{ type: "run-power", id: "crimson-witch-break", effect: "attackBonus", amount: 6 }, { type: "reward-points", amount: 1200 }], rewards: ["本次遠征攻擊 +6", "獎勵點 +1200"], costs: ["無想一刀仍將落下，必須準備接刀。"], storyImpact: "愚人眾操盤被打斷，雷電將軍必須親自面對願望問題。", worldState: "天守閣的外交屏障崩裂，幕府內部開始動搖。" }, "inazuma-kazuha-parry-result": { title: "友人願望接刀", text: "萬葉接住無想一刀的瞬間，友人的神之眼再次亮起，所有人都聽見願望不是可以被沒收的東西。", effects: [{ type: "scenario-power" }, { type: "side-story", amount: 1 }], rewards: ["劇本增益：願望雷鳴", "支線劇情 +1"], costs: ["萬葉承受了刀勢餘波，全隊壓力 +12"], storyImpact: "無想一刀不再是不可逆的天威，稻妻看見凡人也能接住神明的停滯。", worldState: "一心淨土的門被打開，願望開始倒灌。" } } };
  scenarioOpenings["genshin-inazuma-vision-hunt"] = {
    title: "願望被釘入神像之夜",
    premise: "白光消散時，離島碼頭正在盤查外來者。鎖國令封住海路，眼狩令把神之眼嵌進千手百眼神像；海祇島反抗軍疲於奔命，天守閣內則等待一場能把所有願望推進一心淨土的御前決鬥。",
    dialogue: [
      { speaker: "主神", line: "主線：突破鎖國令、阻止眼狩令、擊敗御前決鬥中的女士，並在一心淨土內說服雷電影。隱藏判定：讓願望抵達雷神。" },
      { speaker: "神里綾華", line: "若只是逃出稻妻，眼狩令還會繼續。請幫我們把被奪走的願望帶回人群之中。" },
      { speaker: "珊瑚宮心海", line: "反抗軍不是為勝利而戰，是為了讓每一個願望撐到明天。補給線由我負責，突破口交給你們。" },
      { speaker: "楓原萬葉", line: "風裡有熟悉的聲音。若那一刀再次落下，我會帶著友人的願望站到它面前。" },
      { speaker: "八重神子", line: "想敲開影的心門，靠蠻力可不夠。把那些願望帶進一心淨土，她才會真正聽見。" },
      { speaker: "楚軒", line: "眼狩令是社會控制，一心淨土是心理閉環。打碎前者只能止血，說服雷電影才是通關條件。" }
    ],
    panels: [
      { enemyId: "genshin-inazuma-tenryou-samurai", title: "離島鎖國盤查", text: "天領奉行的刀柄按在神之眼旁，外來者的每一步都被寫進通緝簿。" },
      { enemyId: "genshin-inazuma-kairagi-line", title: "踏鞴砂雷火線", text: "海亂鬼在雷雨與爐火間伏擊，流浪武士的刀光像被眼狩令逼出的裂痕。" },
      { enemyId: "genshin-inazuma-shogunate-elite", title: "海祇前線鎮壓", text: "幕府精銳壓向反抗軍營地，心海的預案必須比敵人的下一輪齊射更早落下。" },
      { enemyId: "genshin-inazuma-signora-crimson-witch", title: "天守閣御前決鬥", text: "女士在冰與火之間褪去外交假面，御前決鬥的勝負將直接引來雷電將軍的刀。" },
      { enemyId: "genshin-inazuma-raiden-puppet", title: "一心淨土永恆戰", text: "雷光切開意識空間，千手百眼神像中的願望像星火一樣湧向雷電影。" }
    ]
  };
  genshinInazumaScenario.opening = scenarioOpenings["genshin-inazuma-vision-hunt"];
  scenarios.push(genshinInazumaScenario);
  hiddenProtagonistsByScenario["genshin-inazuma-vision-hunt"] = "raiden-ei";

  enemies.push(
    { id: "cyberpunk-maelstrom-scavs", name: "漩渦幫義體拆解隊", maxHp: 380, stressAura: 18, intents: [{ kind: "attack", label: "螳螂刀突襲", amount: 62, targetMode: "random" }, { kind: "stress", label: "義眼恐嚇", amount: 30, targetMode: "all" }, { kind: "guard", label: "廢件掩體", amount: 44 }] },
    { id: "cyberpunk-militech-tac-squad", name: "軍用科技戰術小隊", maxHp: 520, stressAura: 20, intents: [{ kind: "cleave", label: "智能彈幕", amount: 38, targetMode: "all" }, { kind: "guard", label: "戰術盾牆", amount: 58 }, { kind: "attack", label: "穿甲點射", amount: 82, targetMode: "front" }] },
    { id: "cyberpunk-arasaka-netrunner", name: "荒坂黑客獵犬", maxHp: 460, stressAura: 24, intents: [{ kind: "stress", label: "腦機灼燒", amount: 44, targetMode: "all" }, { kind: "attack", label: "黑冰反噬", amount: 76, targetMode: "random" }, { kind: "guard", label: "ICE防火牆", amount: 64 }] },
    { id: "cyberpunk-cyberpsycho-exosuit", name: "賽博精神病外骨骼", maxHp: 760, stressAura: 32, regen: 14, intents: [{ kind: "attack", label: "義體暴走重擊", amount: 104, targetMode: "front" }, { kind: "cleave", label: "微型飛彈亂射", amount: 50, targetMode: "all" }, { kind: "stress", label: "精神崩壞噪音", amount: 48, targetMode: "all" }, { kind: "regen", label: "自動修復注射", amount: 54, block: 30 }] },
    { id: "cyberpunk-adam-smasher", name: "亞當·碎骨", maxHp: 1180, stressAura: 42, regen: 20, intents: [{ kind: "attack", label: "傳奇殺戮重拳", amount: 146, targetMode: "front" }, { kind: "cleave", label: "火箭艙齊射", amount: 68, targetMode: "all" }, { kind: "stress", label: "夜城絕望宣告", amount: 72, targetMode: "all" }, { kind: "regen", label: "荒坂戰鬥義體重構", amount: 82, block: 46 }], phaseTwo: { name: "亞當·碎骨 塔頂殲滅模式", maxHp: 960, stressAura: 48, regen: 26, intents: [{ kind: "attack", label: "沙德威斯坦截殺", amount: 162, targetMode: "random" }, { kind: "cleave", label: "重火力清場", amount: 82, targetMode: "all" }, { kind: "stress", label: "傳奇終結", amount: 78, targetMode: "all" }, { kind: "regen", label: "義體冗餘啟動", amount: 94, block: 54 }] } }
  );

  encounters.push(
    { id: "cyberpunk-santo-domingo-scavs", name: "聖多明哥·義體拆解巷", tier: "normal", enemies: ["cyberpunk-maelstrom-scavs", "cyberpunk-maelstrom-scavs"], rewardPoints: 7200 },
    { id: "cyberpunk-militech-convoy", name: "軍用科技·運輸車劫案", tier: "normal", enemies: ["cyberpunk-militech-tac-squad", "cyberpunk-maelstrom-scavs"], rewardPoints: 7600 },
    { id: "cyberpunk-arasaka-datafort", name: "荒坂數據堡壘·黑冰追獵", tier: "elite", enemies: ["cyberpunk-arasaka-netrunner", "cyberpunk-militech-tac-squad"], rewardPoints: 10800 },
    { id: "cyberpunk-cyberpsycho-docks", name: "碼頭·賽博精神病暴走", tier: "miniboss", enemies: ["cyberpunk-cyberpsycho-exosuit"], rewardPoints: 15600 },
    { id: "cyberpunk-arasaka-tower-smasher", name: "荒坂塔頂·亞當碎骨", tier: "boss", enemies: ["cyberpunk-adam-smasher"], rewardPoints: 26000 }
  );

  const cyberpunkEdgerunnersScenario = { id: "cyberpunk-edgerunners-night-city", name: "Cyberpunk: Edgerunners", subtitle: "夜城邊緣到荒坂塔頂", intro: "白光落進夜城公寓時，荒坂學院、漩渦幫交易、軍用科技運輸車與月面夢想已經把大衛推向沙德威斯坦。若中洲隊不改寫速度與義體的代價，塔頂只會剩下亞當·碎骨的最後一拳。", recruitmentPool: ["lucy-kushinada", "rebecca-edgerunners", "maine-edgerunners", "dorio-edgerunners", "kiwi-edgerunners", "falco-edgerunners", "chu-xuan", "zero", "zhao-yingkong", "leon-kennedy"], normal: ["cyberpunk-santo-domingo-scavs", "cyberpunk-militech-convoy"], elite: ["cyberpunk-arasaka-datafort"], miniboss: "cyberpunk-cyberpsycho-docks", boss: "cyberpunk-arasaka-tower-smasher", eventTitle: "沙德威斯坦與月面逃亡", eventText: "露西想把大衛帶離荒坂的黑網，曼恩小隊在義體代價裡逐步失速，蕾貝卡仍把槍口頂在夜城臉上。若能讓大衛在塔頂前停下超頻，月亮就不再只是死前願望。", scenarioPowerName: "夜城超頻", scenarioPowerText: "本次遠征第一回合額外獲得 1 能量，第一張攻擊牌穿透護甲，但回合開始全隊壓力 +1。", scenarioPower: { id: "night-city-overclock", effect: "openingEnergy", amount: 1 }, hiddenProtagonistId: "david-martinez", eventChoices: { stage1: [{ id: "cyberpunk-academy-sandevistan", title: "截下學院沙德威斯坦", text: "在荒坂學院與街頭衝突之間插手，讓大衛不是單獨把軍用植入件裝進脊椎。" }, { id: "cyberpunk-crew-heist-line", title: "加入曼恩小隊劫案", text: "跟著曼恩、朵莉歐與蕾貝卡進入軍用科技運輸線，把夜城任務改成可撤離的戰術圖。" }, { id: "cyberpunk-lucy-blackwall", title: "保護露西深網線", text: "陪露西追查荒坂黑網與月面資料，避免她被迫獨自把大衛推離真相。" }], stage2: { "cyberpunk-academy-sandevistan": [{ id: "cyberpunk-gloria-debt-cut", title: "切斷荒坂債務鉤子", text: "楚軒逆算保險、校方與醫療費，把大衛被逼進夜城底層的第一個鉤子拆掉。" }, { id: "cyberpunk-reflex-training", title: "建立超頻節制訓練", text: "用主神戰鬥回放訓練沙德威斯坦節奏，讓速度變成技能而不是自殺。" }], "cyberpunk-crew-heist-line": [{ id: "cyberpunk-maine-stabilized", title: "穩住曼恩義體崩壞", text: "朵莉歐與詹嵐聯手壓住曼恩的精神噪音，讓小隊不在第一個崩點散掉。" }, { id: "cyberpunk-rebecca-fireline", title: "讓蕾貝卡接管火力窗口", text: "蕾貝卡把追兵壓回掩體，法爾科提前規劃撤離線，隊伍不用靠犧牲換出口。" }], "cyberpunk-lucy-blackwall": [{ id: "cyberpunk-lucy-truth-shared", title: "把荒坂真相交給大衛", text: "露西不再獨自刪除大衛的實驗資料，而是讓中洲隊把真相變成共同決策。" }, { id: "cyberpunk-kiwi-double-cross-read", title: "提前讀出琦薇背刺", text: "用齊騰一和楚軒的雙重驗證，提早標記 Faraday 的交易鏈。" }] }, stage3: { "cyberpunk-gloria-debt-cut": [{ id: "cyberpunk-david-moon-route", title: "把月球票變成活路", text: "大衛不再把月亮當遺言，而是把露西的夢當成撤離座標。" }, { id: "cyberpunk-sandevistan-cache", title: "保留軍用植入件緩衝", text: "不直接招募大衛，改把沙德威斯坦節制資料轉成主神強化。" }], "cyberpunk-reflex-training": [{ id: "cyberpunk-david-moon-route", title: "讓大衛學會停下", text: "訓練不是為了更快，而是讓他能在碎骨出現前停下超頻。" }, { id: "cyberpunk-overclock-power", title: "把超頻壓成劇本增益", text: "保留速度優勢，但不把大衛拉進隊伍。" }], "cyberpunk-maine-stabilized": [{ id: "cyberpunk-maine-crew-survives", title: "曼恩小隊活過崩點", text: "小隊不再用隊長的失控換取經驗，夜城支線因此多出一條可用人脈。" }, { id: "cyberpunk-david-moon-route", title: "把曼恩的錯誤交給大衛", text: "讓大衛正面看見義體崩壞的結局，提前踩住煞車。" }], "cyberpunk-rebecca-fireline": [{ id: "cyberpunk-rebecca-cover-success", title: "蕾貝卡火力線成功撤離", text: "蕾貝卡沒有被塔頂落點吞掉，火力掩護變成隊伍牌組。" }, { id: "cyberpunk-david-moon-route", title: "讓蕾貝卡拖住碎骨", text: "火力不是為了殉爆，而是替大衛和露西爭一秒撤離。" }], "cyberpunk-lucy-truth-shared": [{ id: "cyberpunk-david-moon-route", title: "露西與大衛共同逃亡", text: "真相沒有被一個人背走，大衛終於知道自己正在被推向哪個實驗終點。" }, { id: "cyberpunk-lucy-moon-ticket", title: "保留月面逃亡票", text: "讓露西先脫離荒坂黑網，隊伍獲得支線與恢復。" }], "cyberpunk-kiwi-double-cross-read": [{ id: "cyberpunk-faraday-deal-burned", title: "燒掉 Faraday 交易鏈", text: "琦薇的背刺被提前拆出，Faraday 無法把小隊送進荒坂口袋。" }, { id: "cyberpunk-david-moon-route", title: "用背刺證據換塔頂撤離", text: "荒坂內線被反向利用，大衛有機會在塔頂前下車。" }] } }, eventOutcomes: { "cyberpunk-david-moon-route": { title: "月球不是遺言", text: "大衛在沙德威斯坦超頻到極限前被拉回來。露西的月面夢不再是獨自逃亡，他以隱藏角色身份加入中洲隊，帶著夜城速度學會活下去。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "moon-route-overclock", effect: "openingEnergy", amount: 1 }], rewards: ["隱藏角色：大衛·馬丁尼茲", "支線劇情 +2", "本次遠征第一回合能量 +1"], costs: ["夜城不會因此變善良，荒坂仍會追索丟失的實驗樣本。"], storyImpact: "沙德威斯坦、月面夢、曼恩小隊崩點與荒坂塔頂被改寫成一次撤離，而不是一場傳奇死亡。", worldState: "露西脫離黑網追捕，蕾貝卡與法爾科保住撤離線，夜城多了一個活著的傳說。" }, "cyberpunk-sandevistan-cache": { title: "沙德威斯坦緩衝資料", text: "植入件沒有繼續推大衛上路，主神把節制資料轉成可購買義體強化。", effects: [{ type: "scenario-power" }, { type: "side-story", amount: 1 }], rewards: ["劇本增益：夜城超頻", "支線劇情 +1"], costs: ["大衛暫時沒有加入隊伍。"], storyImpact: "速度被重新定義為可控技術，而不是夜城拿來收割少年的燃料。", worldState: "荒坂遺失部分軍用義體測試資料，追捕強度上升。" }, "cyberpunk-overclock-power": { title: "超頻節奏穩定", text: "隊伍掌握一套可短暫加速的夜城戰術，但沒有完全改寫大衛的塔頂線。", effects: [{ type: "scenario-power" }, { type: "reward-points", amount: 1300 }], rewards: ["劇本增益：夜城超頻", "獎勵點 +1300"], costs: ["賽博精神病風險仍在大衛身上累積。"], storyImpact: "速度變成隊伍資源，但核心人物仍在危險邊緣。", worldState: "夜城傭兵圈開始流傳中洲隊的超頻打法。" }, "cyberpunk-maine-crew-survives": { title: "曼恩小隊活過崩點", text: "曼恩沒有在義體噪音中完全失控，朵莉歐把隊長拖回撤離車。", effects: [{ type: "heal", amount: 0.16, stressRelief: 18 }, { type: "side-story", amount: 1 }], rewards: ["全隊恢復與壓力下降", "支線劇情 +1"], costs: ["小隊仍欠夜城一筆很難還的債。"], storyImpact: "大衛看見前輩不是只能以死亡收場，義體代價被提前攤開。", worldState: "曼恩小隊保存戰力，Faraday 的掌控力下降。" }, "cyberpunk-rebecca-cover-success": { title: "火力線撤離成功", text: "蕾貝卡把追兵釘回街角，法爾科從槍火縫隙裡拉出撤離路線。", effects: [{ type: "rare-card" }, { type: "run-power", id: "rebecca-cover-line", effect: "attackBonus", amount: 5 }], rewards: ["稀有牌獎勵", "本次遠征攻擊 +5"], costs: ["高調槍戰讓荒坂追蹤更快。"], storyImpact: "火力不再只是陪葬，而是把小隊從夜城吞噬裡拽出來。", worldState: "NCPD與荒坂同時提高通緝等級。" }, "cyberpunk-lucy-moon-ticket": { title: "月面票保留", text: "露西拿回逃往月球的路線資料，並把其中一段安全節點交給隊伍。", effects: [{ type: "heal", amount: 0.12, stressRelief: 20 }, { type: "legendary-equipment" }], rewards: ["全隊恢復與壓力下降", "傳說裝備"], costs: ["露西仍需要時間完全脫離荒坂黑網。"], storyImpact: "月亮從幻覺變成實際撤離座標，大衛線獲得緩衝。", worldState: "荒坂黑網追蹤短暫失焦。" }, "cyberpunk-faraday-deal-burned": { title: "Faraday 交易鏈燒毀", text: "交易記錄被反向拋給荒坂競爭部門，Faraday 的出賣還沒收款就先爆炸。", effects: [{ type: "reward-points", amount: 1600 }, { type: "run-power", id: "burned-deal-route", effect: "openingBlock", amount: 12 }], rewards: ["獎勵點 +1600", "開場護甲 +12"], costs: ["琦薇與隊伍之間的信任無法完全修復。"], storyImpact: "背刺不再是定局，夜城交易規則被中洲隊反咬一口。", worldState: "Faraday 失去荒坂信任，軍用科技也開始追查資料流向。" } } };
  scenarioOpenings["cyberpunk-edgerunners-night-city"] = {
    title: "夜城把夢標成違禁品",
    premise: "白光散去時，大衛的公寓窗外正在下夜城的霓虹雨。沙德威斯坦、荒坂黑網、曼恩小隊、月球票與亞當·碎骨都在同一條下坡路上；這次中洲隊要做的不是跑得更快，而是讓大衛在終點前停下來。",
    dialogue: [
      { speaker: "主神", line: "主線：介入沙德威斯坦植入、穩住曼恩小隊、切斷荒坂黑網，並在塔頂阻止亞當·碎骨收束結局。隱藏判定：讓大衛活著抵達月面路線。" },
      { speaker: "大衛·馬丁尼茲", line: "我知道這東西會把人燒空。可如果我不跑快一點，夜城連她的夢都會搶走。" },
      { speaker: "露西", line: "不要相信夜城給的出口。它只會把你送到另一個籠子裡。除非我們自己開門。" },
      { speaker: "蕾貝卡", line: "講完了沒？有追兵就打追兵，有碎骨就先把路炸出來。誰都別在我面前裝成結局。" },
      { speaker: "曼恩", line: "小子，重鉻不是勳章。它會先讓你像英雄，再讓你忘記自己還是人。" },
      { speaker: "楚軒", line: "夜城的社會規則是消耗模型。大衛不是意外，他是荒坂、債務、義體市場與情感槓桿共同導出的結果。" }
    ],
    panels: [
      { enemyId: "cyberpunk-maelstrom-scavs", title: "義體拆解巷", text: "漩渦幫的紅色義眼在巷口亮起，拆下來的義體被當成下一場交易的籌碼。" },
      { enemyId: "cyberpunk-militech-tac-squad", title: "軍用科技運輸線", text: "戰術小隊封住高架路，智能彈道在霓虹雨裡自動尋找最脆弱的掩體。" },
      { enemyId: "cyberpunk-arasaka-netrunner", title: "荒坂黑冰追獵", text: "露西的冰浴艙外警報跳紅，黑冰沿著連線反撲，試圖把月面夢燒成數據灰。" },
      { enemyId: "cyberpunk-cyberpsycho-exosuit", title: "賽博精神病暴走", text: "外骨骼在碼頭拖出火花，義體噪音把人性壓到只剩命令與反射。" },
      { enemyId: "cyberpunk-adam-smasher", title: "荒坂塔頂碎骨", text: "亞當·碎骨站在塔頂火光裡，像夜城親手做出的終點，等著把傳奇打成警示牌。" }
    ]
  };
  cyberpunkEdgerunnersScenario.opening = scenarioOpenings["cyberpunk-edgerunners-night-city"];
  scenarios.push(cyberpunkEdgerunnersScenario);
  hiddenProtagonistsByScenario["cyberpunk-edgerunners-night-city"] = "david-martinez";

  const niohCharacters = [
    { id: "william-adams-nioh", name: "威廉·亞當斯", role: "金髮武士與守護靈契約者", faction: "仁王", factionId: "nioh", maxHp: 116, stress: 18, energyContribution: 0, passiveId: "opening-overdrive", passiveText: "隱藏人物。第一回合額外獲得 2 能量，但自身壓力 +8；九十九武器會把妖氣與精華壓成一瞬爆發。", signatureCardId: "william-living-weapon", unlock: "hidden-nioh-saoirse", hidden: true },
    { id: "hattori-hanzo-nioh", name: "服部半藏", role: "伊賀忍者頭目", faction: "仁王", factionId: "nioh", maxHp: 86, stress: 9, energyContribution: 1, passiveId: "opening-draw", passiveText: "每場戰鬥第一回合額外抽 1 張牌。忍術會先替隊伍標出妖怪的破綻。", signatureCardId: "hanzo-kusarigama-ambush", unlock: "nioh-yokai-sengoku" },
    { id: "okatsu-nioh", name: "阿勝", role: "德川密探", faction: "仁王", factionId: "nioh", maxHp: 82, stress: 10, energyContribution: 1, passiveId: "second-card-strike", passiveText: "每回合打出第二張牌時，追加 5 點傷害。她的短刃通常在敵人反應前已經收回。", signatureCardId: "okatsu-shadow-dance", unlock: "nioh-yokai-sengoku" },
    { id: "tachibana-ginchiyo", name: "立花誾千代", role: "雷切女武者", faction: "仁王", factionId: "nioh", maxHp: 94, stress: 8, energyContribution: 0, passiveId: "first-attack-pierce", passiveText: "每回合第一張攻擊牌穿透護甲。雷切出鞘時，妖怪的護甲會先被雷聲撕開。", signatureCardId: "ginchiyo-raikiri-thunder", unlock: "nioh-yokai-sengoku" },
    { id: "tachibana-muneshige", name: "立花宗茂", role: "西國無雙劍豪", faction: "仁王", factionId: "nioh", maxHp: 106, stress: 12, energyContribution: 0, passiveId: "first-heavy-attack", passiveText: "每回合第一張費用 2 以上攻擊牌傷害 +6。居合與雷犬會把決鬥壓成一刀。", signatureCardId: "muneshige-iai-duel", unlock: "nioh-yokai-sengoku" },
    { id: "fuku-nioh", name: "福", role: "陰陽師", faction: "仁王", factionId: "nioh", maxHp: 70, stress: 7, energyContribution: 3, passiveId: "first-tactic-discount", passiveText: "每回合第一張戰術牌費用 -1，最低為 0。符咒先落下，戰場才開始計算。", signatureCardId: "fuku-onmyo-seal", unlock: "nioh-yokai-sengoku" },
    { id: "yasuke-nioh", name: "彌助", role: "黑武士重甲護衛", faction: "仁王", factionId: "nioh", maxHp: 124, stress: 14, energyContribution: -1, passiveId: "front-guard", passiveText: "回合開始前排與生命最低隊員獲得 4 護甲。重甲會先替隊伍吃下妖鬼的第一擊。", signatureCardId: "yasuke-obsidian-guard", unlock: "nioh-yokai-sengoku" }
  ];
  characters.push(...niohCharacters);

  customTags.push(
    { id: "living-weapon-spirit", name: "九十九武器契約", family: "守護靈", tier: "A", cost: 8600, art: "./src/assets/generated/skill-william-living-weapon.webp", text: "第一回合能量 +1；所有攻擊牌傷害 +2；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, attackBonus: 2, turnStressAll: 1 } },
    { id: "onmyo-talisman-craft", name: "陰陽符咒術", family: "陰陽術", tier: "B", cost: 3900, art: "./src/assets/generated/skill-fuku-onmyo-seal.webp", text: "第一張戰術牌使所有敵人虛弱 4 點並抽 1 張牌。", effects: { firstTacticWeakAll: 4, firstTacticDraw: 1 } },
    { id: "yokai-core-residue", name: "妖怪魂核殘滓", family: "妖怪", tier: "A", cost: 7900, art: "./src/assets/generated/enemy-nioh-yoki-brute.webp", text: "攻擊牌傷害 +2。單體攻擊命中帶狀態敵人時傷害 +5。", effects: { attackBonus: 2, statusExploitBonus: 5 } }
  );
  customMutations.push(
    { id: "living-weapon-super-soldier", name: "超兵九十九武器", requiredTags: ["living-weapon-spirit", "super-soldier-serum"], art: "./src/assets/generated/skill-william-living-weapon.webp", text: "第一回合能量 +2；所有攻擊牌傷害 +4；回合開始全隊壓力 +1。", effects: { openingEnergy: 2, attackBonus: 4, turnStressAll: 1 } },
    { id: "onmyo-sharingan-barrier", name: "陰陽寫輪結界", requiredTags: ["onmyo-talisman-craft", "sharingan-prediction"], art: "./src/assets/generated/skill-fuku-onmyo-seal.webp", text: "開場閃避 +1；第一張戰術牌使所有敵人虛弱 6 點並抽 1 張。", effects: { openingEvade: 1, firstTacticWeakAll: 6, firstTacticDraw: 1 } },
    { id: "yokai-blackfire-core", name: "妖核黑炎", requiredTags: ["yokai-core-residue", "black-flame-seed"], art: "./src/assets/generated/enemy-nioh-kelley-alchemist.webp", text: "攻擊同時附加燃燒與中毒。單體攻擊命中帶狀態敵人時傷害 +7。", effects: { attackBurn: 3, attackPoison: 3, statusExploitBonus: 7 } }
  );

  cards.push(
    { id: "william-living-weapon", name: "威廉·九十九武器解放", category: "signature", type: "attack", rarity: "signature", cost: 3, damageAll: 40, pierce: true, gainEnergy: 1, blockAll: 12, addStress: 5, text: "守護靈化成九十九武器，穿透護甲對所有敵人造成 40 傷害，獲得 1 能量，全隊獲得 12 護甲；壓力 +5。", upgrade: { damageAll: 58, blockAll: 20, addStress: 2 }, tags: ["威廉", "守護靈"] },
    { id: "hanzo-kusarigama-ambush", name: "半藏·鎖鎌伏擊", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 34, pierce: true, draw: 1, weakTarget: 5, text: "鎖鎌從死角纏住妖怪，穿透護甲造成 34 傷害，使目標虛弱 5 點，抽 1 張牌。", upgrade: { damage: 48, weakTarget: 8, draw: 2 }, tags: ["半藏", "忍術"] },
    { id: "okatsu-shadow-dance", name: "阿勝·影舞連斬", category: "signature", type: "attack", rarity: "signature", cost: 1, damage: 24, evadeOwner: 1, draw: 1, text: "短刃貼地連斬造成 24 傷害，阿勝獲得 1 次閃避，抽 1 張牌。", upgrade: { damage: 36, draw: 2 }, tags: ["阿勝", "密探"] },
    { id: "ginchiyo-raikiri-thunder", name: "誾千代·雷切奔雷", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 36, damageAll: 12, pierce: true, weakAll: 4, text: "雷切拔刀，穿透護甲造成 36 單體傷害與 12 群體傷害，所有敵人虛弱 4 點。", upgrade: { damage: 52, damageAll: 20, weakAll: 7 }, tags: ["誾千代", "雷切"] },
    { id: "muneshige-iai-duel", name: "宗茂·西國無雙居合", category: "signature", type: "attack", rarity: "signature", cost: 2, damage: 46, pierce: true, gainEnergy: 1, text: "宗茂以居合壓住決鬥節奏，穿透護甲造成 46 傷害，獲得 1 能量。", upgrade: { damage: 64 }, tags: ["宗茂", "居合"] },
    { id: "fuku-onmyo-seal", name: "福·陰陽封魔符", category: "signature", type: "tactic", rarity: "signature", cost: 1, draw: 2, weakAll: 5, blockAll: 8, text: "陰陽符咒鎖住妖氣，抽 2 張牌，所有敵人虛弱 5 點，全隊獲得 8 護甲。", upgrade: { draw: 3, weakAll: 8, blockAll: 14 }, tags: ["福", "陰陽術"] },
    { id: "yasuke-obsidian-guard", name: "彌助·黑武士護陣", category: "signature", type: "guard", rarity: "signature", cost: 2, damageAll: 16, blockAll: 28, counterDamage: 8, text: "黑武士重甲撞開妖群，對所有敵人造成 16 傷害，全隊獲得 28 護甲，下一次反擊更重。", upgrade: { damageAll: 24, blockAll: 42, counterDamage: 12 }, tags: ["彌助", "重甲"] },
    { id: "nioh-living-weapon-flare", name: "九十九武器爆燃", category: "general", type: "attack", rarity: "rare", cost: 2, damageAll: 22, pierce: true, gainEnergy: 1, addStress: 3, text: "穿透護甲對所有敵人造成 22 傷害並獲得 1 能量；全隊壓力 +3。守護靈爆燃會把精華短暫點成刀光。", upgrade: { damageAll: 34, addStress: 1 }, tags: ["仁王", "九十九武器"], sourceId: "nioh", sourceName: "仁王" },
    { id: "nioh-onmyo-slow-talisman", name: "遲鈍封魔符", category: "general", type: "tactic", rarity: "rare", cost: 1, draw: 1, weakAll: 5, poisonAll: 3, text: "抽 1 張牌，所有敵人虛弱 5 點並中毒 3 點。陰陽術會讓妖怪的殺意慢半拍。", upgrade: { draw: 2, weakAll: 8, poisonAll: 5 }, tags: ["仁王", "陰陽術"], sourceId: "nioh", sourceName: "仁王" },
    { id: "nioh-ninja-kunai-storm", name: "忍術苦無雨", category: "general", type: "attack", rarity: "uncommon", cost: 1, damageAll: 12, weakAll: 3, draw: 1, text: "對所有敵人造成 12 傷害並虛弱 3 點，抽 1 張牌。苦無先落地，半藏的人才現身。", upgrade: { damageAll: 20, weakAll: 5, draw: 2 }, tags: ["仁王", "忍術"], sourceId: "nioh", sourceName: "仁王" },
    { id: "nioh-guardian-spirit-ward", name: "守護靈結界", category: "general", type: "guard", rarity: "uncommon", cost: 1, blockAll: 18, reduceStress: 5, counterDamage: 5, text: "全隊獲得 18 護甲，壓力 -5，下一次反擊更重。守護靈繞場時，妖氣會被推回邊界。", upgrade: { blockAll: 28, reduceStress: 8, counterDamage: 8 }, tags: ["仁王", "守護靈"], sourceId: "nioh", sourceName: "仁王" }
  );

  equipment.push(
    { id: "raikiri-katana", name: "雷切太刀", rarity: "legendary", effect: "firstAttackPierce", amount: 10, upgradedAmount: 15, text: "每回合第一張攻擊牌穿透護甲，並額外造成 10 點傷害。刀身仍殘留立花家的雷聲。", sourceId: "nioh-equipment", sourceName: "戰國神器" },
    { id: "kusarigama-chainblade", name: "伊賀鎖鎌", rarity: "rare", effect: "openingDraw", amount: 2, upgradedAmount: 3, text: "每場戰鬥第一回合額外抽 2 張牌。鎖鎌會把遠處破綻拖到面前。", sourceId: "nioh-equipment", sourceName: "戰國神器" },
    { id: "onmyo-talisman-case", name: "陰陽符匣", rarity: "rare", effect: "turnBlock", amount: 6, upgradedAmount: 9, text: "回合開始全隊獲得 6 護甲。符匣裡每一張紙都壓著一段妖氣。", sourceId: "nioh-equipment", sourceName: "戰國神器" },
    { id: "guardian-spirit-amulet", name: "守護靈護符", rarity: "legendary", effect: "openingEnergy", amount: 1, upgradedAmount: 2, text: "第一回合額外獲得 1 能量。護符會在精華暴走前把力量拉回手中。", sourceId: "nioh-equipment", sourceName: "戰國神器" }
  );

  bloodlines.push(
    { characterId: "william-adams-nioh", name: "守護靈九十九契約", text: "九十九武器解放額外造成 12 群體穿甲傷害，並讓全隊再獲得 10 護甲。", sideStoryCost: { rewardPointCost: 15000, sideStoryCost: 6 }, effect: { extraDamageAll: 12, blockAll: 10 } },
    { characterId: "hattori-hanzo-nioh", name: "伊賀忍術傳承", text: "鎖鎌伏擊額外抽 1 張牌，並使目標再虛弱 4 點。", sideStoryCost: { rewardPointCost: 9000, sideStoryCost: 4 }, effect: { draw: 1, weakTarget: 4 } },
    { characterId: "okatsu-nioh", name: "德川暗線步法", text: "影舞連斬額外造成 10 傷害，阿勝再獲得 1 次閃避。", sideStoryCost: { rewardPointCost: 8600, sideStoryCost: 3 }, effect: { extraDamage: 10, evadeOwner: 1 } },
    { characterId: "tachibana-ginchiyo", name: "雷切女武神", text: "雷切奔雷額外造成 10 單體傷害，並使所有敵人再虛弱 4 點。", sideStoryCost: { rewardPointCost: 9400, sideStoryCost: 4 }, effect: { extraDamage: 10, weakAll: 4 } },
    { characterId: "tachibana-muneshige", name: "西國無雙劍意", text: "西國無雙居合額外造成 14 傷害，並獲得 1 能量。", sideStoryCost: { rewardPointCost: 9600, sideStoryCost: 4 }, effect: { extraDamage: 14, gainEnergy: 1 } },
    { characterId: "fuku-nioh", name: "陰陽封魔法印", text: "陰陽封魔符額外使所有敵人虛弱 4 點，並讓全隊獲得 8 護甲。", sideStoryCost: { rewardPointCost: 8800, sideStoryCost: 3 }, effect: { weakAll: 4, blockAll: 8 } },
    { characterId: "yasuke-nioh", name: "黑武士不退甲", text: "黑武士護陣額外提供全隊 12 護甲，彌助獲得 10 護甲。", sideStoryCost: { rewardPointCost: 9200, sideStoryCost: 4 }, effect: { blockAll: 12, blockOwner: 10 } }
  );

  enemies.push(
    { id: "nioh-yoki-brute", name: "妖鬼重兵", maxHp: 390, stressAura: 18, intents: [{ kind: "attack", label: "鐵棒碎甲", amount: 64, targetMode: "front" }, { kind: "cleave", label: "妖氣橫掃", amount: 32, targetMode: "all" }, { kind: "guard", label: "常世護身", amount: 48 }] },
    { id: "nioh-onryoki-chains", name: "怨靈鬼鎖球", maxHp: 540, stressAura: 22, regen: 8, intents: [{ kind: "attack", label: "鎖球猛砸", amount: 86, targetMode: "front" }, { kind: "cleave", label: "鐵鏈旋風", amount: 40, targetMode: "all" }, { kind: "stress", label: "怨念怒吼", amount: 36, targetMode: "all" }, { kind: "regen", label: "常世回氣", amount: 38, block: 20 }] },
    { id: "nioh-hino-enma", name: "飛緣魔", maxHp: 610, stressAura: 26, intents: [{ kind: "stress", label: "魅惑尖嘯", amount: 46, targetMode: "all" }, { kind: "attack", label: "傘刃俯衝", amount: 92, targetMode: "random" }, { kind: "guard", label: "妖翼回避", amount: 64 }] },
    { id: "nioh-kelley-alchemist", name: "愛德華·凱瑞鍊金術師", maxHp: 820, stressAura: 32, regen: 14, intents: [{ kind: "stress", label: "精華操弄", amount: 52, targetMode: "all" }, { kind: "attack", label: "人造妖氣爆裂", amount: 104, targetMode: "random" }, { kind: "cleave", label: "複製咒陣", amount: 52, targetMode: "all" }, { kind: "regen", label: "賢者石修補", amount: 58, block: 32 }] },
    { id: "nioh-yamata-no-orochi", name: "八岐大蛇·精華暴走", maxHp: 1200, stressAura: 44, regen: 22, intents: [{ kind: "cleave", label: "八首災焰", amount: 72, targetMode: "all" }, { kind: "attack", label: "妖蛇吞噬", amount: 150, targetMode: "front" }, { kind: "stress", label: "常世淹沒", amount: 76, targetMode: "all" }, { kind: "regen", label: "精華再生", amount: 86, block: 48 }], phaseTwo: { name: "大嶽丸幻影 常世核心", maxHp: 980, stressAura: 50, regen: 28, intents: [{ kind: "attack", label: "三明劍斬", amount: 168, targetMode: "random" }, { kind: "cleave", label: "常世崩落", amount: 86, targetMode: "all" }, { kind: "stress", label: "妖魔王威壓", amount: 82, targetMode: "all" }, { kind: "regen", label: "魂核重構", amount: 96, block: 56 }] } }
  );

  encounters.push(
    { id: "nioh-london-tower-yokai", name: "倫敦塔·精華越獄", tier: "normal", enemies: ["nioh-yoki-brute", "nioh-yoki-brute"], rewardPoints: 7600 },
    { id: "nioh-kyushu-onryoki", name: "九州海岸·怨靈鬼鎖球", tier: "normal", enemies: ["nioh-onryoki-chains", "nioh-yoki-brute"], rewardPoints: 8200 },
    { id: "nioh-bathhouse-hinoenma", name: "常世溫泉·飛緣魔", tier: "elite", enemies: ["nioh-hino-enma", "nioh-yoki-brute"], rewardPoints: 11200 },
    { id: "nioh-sekigahara-kelley", name: "關原戰場·凱瑞咒陣", tier: "miniboss", enemies: ["nioh-kelley-alchemist"], rewardPoints: 16200 },
    { id: "nioh-azuchi-orochi", name: "安土城·八岐大蛇", tier: "boss", enemies: ["nioh-yamata-no-orochi"], rewardPoints: 27000 }
  );

  const niohScenario = { id: "nioh-yokai-sengoku", name: "仁王", subtitle: "倫敦塔到安土城妖禍", intro: "白光落進倫敦塔地牢時，威廉的守護靈瑟夏被凱瑞奪走，精華正被送往戰國日本。半藏在黑船陰影裡等待異國武士，關原的戰火與常世裂縫即將把安土城推成妖怪巢穴。", recruitmentPool: ["hattori-hanzo-nioh", "okatsu-nioh", "tachibana-ginchiyo", "tachibana-muneshige", "fuku-nioh", "yasuke-nioh", "chu-xuan", "zhao-yingkong", "qi-tengyi", "luo-yinglong"], normal: ["nioh-london-tower-yokai", "nioh-kyushu-onryoki"], elite: ["nioh-bathhouse-hinoenma"], miniboss: "nioh-sekigahara-kelley", boss: "nioh-azuchi-orochi", eventTitle: "守護靈與精華戰國", eventText: "凱瑞以精華把戰國亡魂餵成妖禍，威廉追著瑟夏與仇敵穿過九州、近江與關原。若中洲隊能把守護靈從主神獎勵之外救回來，妖怪戰場就不會只剩殺戮循環。", scenarioPowerName: "九十九武器共鳴", scenarioPowerText: "本次遠征第一回合額外獲得 1 能量，每回合第一張攻擊牌穿透護甲。", scenarioPower: { id: "nioh-living-weapon-resonance", effect: "openingEnergy", amount: 1 }, hiddenProtagonistId: "william-adams-nioh", eventChoices: { stage1: [{ id: "nioh-london-saoirse", title: "追上倫敦塔守護靈線", text: "在凱瑞帶走瑟夏前標記精華流向，讓威廉不是孤身被推進戰國。" }, { id: "nioh-hanzo-tokai-road", title: "跟半藏走東海道", text: "接入德川暗線，沿九州與近江的妖怪節點逐段追蹤凱瑞。" }, { id: "nioh-sekigahara-war", title: "直入關原戰場", text: "用中洲隊火力切進關原戰場，在精華咒陣完全啟動前撕開戰線。" }], stage2: { "nioh-london-saoirse": [{ id: "nioh-saoirse-anchor", title: "固定瑟夏定位", text: "讓詹嵐與福用精神鏈和陰陽符把守護靈定位固定在威廉身上。" }, { id: "nioh-amrita-ledger", title: "複寫精華帳簿", text: "齊騰一把精華流向抄進主神記錄，確認凱瑞要把戰爭變成妖氣鍊成陣。" }], "nioh-hanzo-tokai-road": [{ id: "nioh-ninja-yokai-map", title: "半藏妖怪路線圖", text: "半藏標出常世裂縫，阿勝負責把凱瑞的眼線從暗處拖出來。" }, { id: "nioh-ginchiyo-raikiri-line", title: "立花雷切破妖", text: "誾千代與宗茂以雷切和居合切開妖氣節點，讓隊伍取得武家支援。" }], "nioh-sekigahara-war": [{ id: "nioh-kelley-circle-break", title: "破壞凱瑞咒陣", text: "在關原亡魂被精華點燃前，楚軒逆算咒陣的供能節點。" }, { id: "nioh-yasuke-azuchi-gate", title: "黑武士守住安土城門", text: "彌助以重甲守住城門，替隊伍爭取衝向大蛇核心的時間。" }] }, stage3: { "nioh-saoirse-anchor": [{ id: "nioh-william-saoirse-returned", title: "瑟夏回到威廉身邊", text: "守護靈沒有被鍊成消耗，威廉的九十九武器重新亮起。" }, { id: "nioh-guardian-talisman-cache", title: "保留守護靈護符", text: "不直接招募威廉，先把守護靈殘響轉成裝備與劇本增益。" }], "nioh-amrita-ledger": [{ id: "nioh-amrita-ledger-sealed", title: "封存精華帳簿", text: "精華流向被主神承認，隊伍獲得支線與符咒強化。" }, { id: "nioh-william-saoirse-returned", title: "用帳簿反追凱瑞", text: "沿精華帳簿反向定位瑟夏，把威廉帶回核心路線。" }], "nioh-ninja-yokai-map": [{ id: "nioh-hanzo-network-secured", title: "忍者網封住常世裂縫", text: "半藏與阿勝把常世裂縫逐段釘住，妖怪潮不再從背後湧出。" }, { id: "nioh-william-saoirse-returned", title: "忍者暗線送回瑟夏", text: "暗線把守護靈送回威廉身邊，凱瑞失去最關鍵籌碼。" }], "nioh-ginchiyo-raikiri-line": [{ id: "nioh-raikiri-yokai-break", title: "雷切破妖成功", text: "雷切劈開妖氣結界，立花家的戰線替隊伍穩住關原側翼。" }, { id: "nioh-william-saoirse-returned", title: "雷切開出守護靈路", text: "雷光切穿常世，讓瑟夏能重新回到威廉身邊。" }], "nioh-kelley-circle-break": [{ id: "nioh-kelley-ritual-broken", title: "凱瑞咒陣崩壞", text: "精華鍊成陣反噬，凱瑞無法再把戰場亡魂餵給大蛇。" }, { id: "nioh-william-saoirse-returned", title: "以咒陣反噬救回威廉", text: "咒陣崩壞的一瞬，威廉奪回守護靈並斬向大蛇核心。" }], "nioh-yasuke-azuchi-gate": [{ id: "nioh-azuchi-gate-held", title: "安土城門守住", text: "彌助守住城門，隊伍獲得恢復與護甲路線。" }, { id: "nioh-william-saoirse-returned", title: "城門反攻接回守護靈", text: "城門穩住後，威廉終於能從常世核心抽回瑟夏。" }] } }, eventOutcomes: { "nioh-william-saoirse-returned": { title: "九十九武器不再失控", text: "瑟夏回到威廉身邊，九十九武器不再只是凱瑞精華鍊成的燃料。威廉以隱藏角色身份加入中洲隊，帶著守護靈把常世裂縫斬開。", effects: [{ type: "recruit-hidden" }, { type: "side-story", amount: 2 }, { type: "run-power", id: "saoirse-returned-route", effect: "openingEnergy", amount: 1 }], rewards: ["隱藏角色：威廉·亞當斯", "支線劇情 +2", "本次遠征第一回合能量 +1"], costs: ["精華戰爭不會立刻停下，戰國仍有更多常世裂縫需要封印。"], storyImpact: "倫敦塔、九州、關原與安土城被串成守護靈救援線，威廉不再只是追著仇敵前進。", worldState: "凱瑞失去最穩定的守護靈樣本，妖怪潮退回常世邊界。" }, "nioh-guardian-talisman-cache": { title: "守護靈護符入手", text: "瑟夏殘響被主神承認為護符，隊伍暫時取得九十九武器的安全啟動方式。", effects: [{ type: "legendary-equipment" }, { type: "scenario-power" }], rewards: ["傳說裝備", "劇本增益：九十九武器共鳴"], costs: ["威廉仍在追凱瑞，隱藏招募延後。"], storyImpact: "守護靈力量被保存，但核心人物還沒有真正脫離孤身追獵。", worldState: "精華流向被短暫干擾，妖怪潮減速。" }, "nioh-amrita-ledger-sealed": { title: "精華帳簿封存", text: "精華帳簿被收進主神記錄，凱瑞的供能鏈少了一截。", effects: [{ type: "side-story", amount: 1 }, { type: "reward-points", amount: 1400 }], rewards: ["支線劇情 +1", "獎勵點 +1400"], costs: ["沒有直接救回瑟夏。"], storyImpact: "精華戰爭變成可追蹤的資源流，不再只是妖怪突然出現。", worldState: "德川暗線取得凱瑞行蹤。" }, "nioh-hanzo-network-secured": { title: "忍者網封裂縫", text: "半藏與阿勝把常世裂縫逐段釘住，隊伍後路變得乾淨。", effects: [{ type: "run-power", id: "iga-yokai-map", effect: "openingBlock", amount: 12 }, { type: "rare-card" }], rewards: ["開場護甲 +12", "稀有牌獎勵"], costs: ["凱瑞本人仍往安土城深處撤退。"], storyImpact: "忍者暗線從輔助變成主戰場情報骨架。", worldState: "東海道妖怪潮被切成可處理的小段。" }, "nioh-raikiri-yokai-break": { title: "雷切破妖", text: "誾千代與宗茂的雷光切開常世結界，立花戰線沒有被妖氣吞掉。", effects: [{ type: "run-power", id: "raikiri-side-line", effect: "attackBonus", amount: 5 }, { type: "heal", amount: 0.12, stressRelief: 10 }], rewards: ["本次遠征攻擊 +5", "全隊恢復與壓力下降"], costs: ["雷切火線吸引了更強妖怪。"], storyImpact: "武家戰線不再只是背景，立花家的雷聲把妖禍壓回正面戰場。", worldState: "關原側翼穩定，德川軍可以撤出傷兵。" }, "nioh-kelley-ritual-broken": { title: "凱瑞咒陣反噬", text: "精華鍊成陣被楚軒逆算後反向崩壞，凱瑞第一次被自己的妖氣拖慢。", effects: [{ type: "scenario-power" }, { type: "reward-points", amount: 1600 }], rewards: ["劇本增益：九十九武器共鳴", "獎勵點 +1600"], costs: ["咒陣反噬會讓安土城提前異變。"], storyImpact: "凱瑞不再掌握完整節奏，威廉追擊線獲得窗口。", worldState: "關原亡魂沒有被完整餵入大蛇核心。" }, "nioh-azuchi-gate-held": { title: "安土城門守住", text: "彌助把城門守到最後一輪，妖怪潮沒有把隊伍後方吞掉。", effects: [{ type: "heal", amount: 0.18, stressRelief: 18 }, { type: "run-power", id: "obsidian-gate-line", effect: "openingBlock", amount: 14 }], rewards: ["全隊恢復與壓力下降", "開場護甲 +14"], costs: ["主力仍要面對安土城核心妖禍。"], storyImpact: "黑武士守住的不只是門，也是威廉能回頭救人的退路。", worldState: "安土城外圍沒有完全陷入常世。" } } };
  scenarioOpenings["nioh-yokai-sengoku"] = {
    title: "守護靈被奪走的戰國夜",
    premise: "白光散開時，倫敦塔的鐵門正被精華光芒照亮。凱瑞奪走瑟夏，把威廉的追獵線一路拖進戰國日本；九州海岸、關原亡魂與安土城常世都在同一條妖氣供能鏈上。",
    dialogue: [
      { speaker: "主神", line: "主線：奪回守護靈瑟夏、追蹤精華流向、破壞凱瑞咒陣，並在安土城封住八岐大蛇與常世核心。隱藏判定：讓威廉帶著瑟夏活著加入隊伍。" },
      { speaker: "威廉·亞當斯", line: "凱瑞帶走了瑟夏。只要她還在那條精華線上，我就會追到日本、追到地獄、追到常世盡頭。" },
      { speaker: "服部半藏", line: "異國武士，你的仇敵已把戰火和妖氣綁在一起。若要追上他，就先學會在影子裡走路。" },
      { speaker: "阿勝", line: "別把所有話都說給敵人聽。常世裡的東西會聽，人心裡的東西也會聽。" },
      { speaker: "立花誾千代", line: "雷切不是裝飾。若妖怪擋路，我便用雷聲替你們開路。" },
      { speaker: "楚軒", line: "精華是能源，守護靈是穩定器，戰國戰場是大規模採集場。凱瑞不是召妖，他在做供能工程。" }
    ],
    panels: [
      { enemyId: "nioh-yoki-brute", title: "倫敦塔精華越獄", text: "地牢石壁滲出精華光，妖鬼從常世裂縫裡爬出，威廉第一次看見仇敵留下的門。" },
      { enemyId: "nioh-onryoki-chains", title: "九州海岸怨靈鬼", text: "鐵球砸碎海岸木橋，怨靈鬼拖著鎖鏈把異國武士推進真正的妖怪戰場。" },
      { enemyId: "nioh-hino-enma", title: "常世溫泉飛緣魔", text: "妖翼切開霧氣，魅惑尖嘯在溫泉廢墟裡回盪，所有退路都像被香氣拖慢。" },
      { enemyId: "nioh-kelley-alchemist", title: "關原凱瑞咒陣", text: "關原亡魂被精華點亮，凱瑞的鍊金咒陣把戰爭、怨念與妖氣壓成同一個祭壇。" },
      { enemyId: "nioh-yamata-no-orochi", title: "安土城八岐大蛇", text: "安土城頂裂開常世，八首災焰吞吐精華，瑟夏的光在妖氣核心裡忽明忽暗。" }
    ]
  };
  niohScenario.opening = scenarioOpenings["nioh-yokai-sengoku"];
  scenarios.push(niohScenario);
  hiddenProtagonistsByScenario["nioh-yokai-sengoku"] = "william-adams-nioh";

  const eventBranchPoolById = Object.fromEntries(eventBranchPool.map((route) => [route.id, route]));
  const eventBranchCycle = eventBranchPool.map((route) => route.id);

  const scenarioEventRoutes = Object.fromEntries(scenarios.filter((scenario) => scenario.id !== "tutorial").map((scenario, index) => {
    const hiddenId = hiddenProtagonistsByScenario[scenario.id] || scenario.recruitmentPool?.[0] || "player-avatar";
    const hidden = characters.find((character) => character.id === hiddenId);
    const themeRouteId = eventBranchCycle[index % eventBranchCycle.length];
    const riskRouteId = eventBranchCycle[(index + 5) % eventBranchCycle.length];
    return [scenario.id, [
      {
        id: `${scenario.id}-fixed-good-route`,
        routeType: "主角命運線",
        priority: "fixed",
        stage1: { id: `${scenario.id}-fixed-signal`, title: `追上${hidden?.name || "核心人物"}的命運線`, text: `${scenario.eventText || scenario.intro} 這一次不讓劇情照原本的犧牲方式前進。` },
        stage2: { id: `${scenario.id}-fixed-commit`, title: `把${scenario.subtitle}推向可控結局`, text: `放棄安全收益，集中所有資源改寫${scenario.name}的核心死亡節點。` },
        final: { id: `${scenario.id}-fixed-good-end`, title: `護住${hidden?.name || "核心人物"}關鍵線`, text: `讓${hidden?.name || "核心人物"}活著跨過最危險的瞬間，並把代表性力量帶回中洲隊。` },
        outcome: {
          title: `${scenario.name}命運線改寫`,
          text: `${hidden?.name || "核心人物"}的關鍵命運被改寫，${scenario.subtitle}不再照原本最壞的方向收束。`,
          effects: [{ type: "recruit-hidden" }, { type: "scenario-power" }, { type: "side-story", amount: 1 }],
          rewards: [`${hidden?.name || "核心人物"}加入或轉為補償獎勵`, scenario.scenarioPowerName ? `${scenario.scenarioPowerName}啟動` : "劇本專屬增益啟動", "支線劇情 +1"],
          costs: ["關鍵命運線會吸引主神注意，之後戰鬥仍需承擔劇本反撲。"],
          storyImpact: `${hidden?.name || "核心人物"}避開原本最壞的節點，主角線獲得明確改善。`,
          worldState: `${scenario.name}的核心事件被中洲隊推向可控方向，隊伍取得正面劇情優勢。`
        }
      },
      {
        id: `${scenario.id}-theme-route`,
        routeType: "劇本核心線",
        branchRouteId: themeRouteId,
        stage1: { id: `${scenario.id}-theme-entry`, title: scenario.eventTitle || "介入劇本核心", text: scenario.eventText || scenario.intro },
        stage2: { id: `${scenario.id}-theme-pressure`, title: `穩住${scenario.subtitle}`, text: scenario.scenarioPowerText || "把場景中最危險的力量壓成隊伍能利用的節奏。" },
        final: { id: `${scenario.id}-theme-payoff`, title: scenario.scenarioPowerName || "取得劇本優勢", text: `不強行招募主角，改為把${scenario.name}的核心優勢變成本次遠征增益。` },
        outcome: {
          title: scenario.scenarioPowerName || `${scenario.name}劇本優勢`,
          text: scenario.scenarioPowerText || "你們把劇本核心力量導向中洲隊，本次遠征戰局被改寫。",
          effects: [{ type: "scenario-power" }, { type: "reward-points", amount: 600 }],
          rewards: [scenario.scenarioPowerName ? `${scenario.scenarioPowerName}啟動` : "劇本專屬增益啟動", "獎勵點 +600"],
          costs: ["沒有直接取得隱藏主角。"],
          storyImpact: `${scenario.name}的核心危機被轉化成戰術優勢，主線推進更穩定。`,
          worldState: `${scenario.subtitle}的危險資源被臨時納入中洲隊控制。`
        }
      },
      {
        id: `${scenario.id}-risk-route`,
        routeType: "風險支線",
        branchRouteId: riskRouteId,
        stage1: { id: `${scenario.id}-risk-entry`, title: `改走${scenario.subtitle}偏門線`, text: "不走最穩的救援線，嘗試從劇情邊角取得額外資源。" },
        stage2: { id: `${scenario.id}-risk-deepen`, title: "讓支線繼續惡化", text: "放任危機多延燒一段，只為等更高價值的獎勵露出來。" },
        final: { id: `${scenario.id}-risk-payoff`, title: "在反噬前收手", text: "趁劇情完全崩壞前撤出，把代價和獎勵一起帶回主神空間。" },
        outcome: eventBranchPoolById[riskRouteId].outcome
      }
    ]];
  }));

  const legendaryRecruitmentPool = ["tanjiro-kamado", "giyu-tomioka", "naruto-uzumaki", "luffy-nika", "son-goku", "xiao-yan", "ichigo-kurosaki", "edward-elric", "eren-yeager", "mikasa-ackerman", "armin-arlert", "levi-ackerman", "gon-freecss", "kirito-kazuto", "david-martinez", "william-adams-nioh"];

  const characterSources = [
    { id: "main", name: "中洲隊", description: "主神空間的核心輪迴隊伍，涵蓋近戰、精神力、狙擊、戰術與支援。", heroFileName: "roster-hero-main.webp", memberIds: ["player-avatar", "zheng-zha", "zhan-lan", "zero", "li-xiaoyi", "mou-gang", "li-shuaixi", "chu-xuan", "zhao-yingkong", "ba-wang", "xiao-honglu", "qi-tengyi", "zhang-heng", "ming-yanwei", "cheng-xiao", "wang-xia", "luo-gandao", "liu-yu", "lin-juntian", "imhotep"] },
    { id: "demon", name: "惡魔隊", description: "黑炎、因果律、空間斬與暴走機甲構成的極端攻擊隊伍。", heroFileName: "roster-hero-demon.webp", memberIds: ["clone-zheng-zha", "clone-chu-xuan", "zhao-zhuikong", "clone-luo-gandao", "tom"] },
    { id: "celestial", name: "天神隊", description: "補全指揮、修真劍仙與斬艦刀線組成的高階輪迴隊伍。", heroFileName: "roster-hero-celestial.webp", memberIds: ["adam", "luo-yinglong", "song-tian", "sarah"] },
    { id: "south", name: "南炎洲隊", description: "概率詐術與蠱毒追獵的靈活破局隊伍。", heroFileName: "roster-hero-south.webp", memberIds: ["nios", "naya"] },
    { id: "north", name: "北冰洲隊", description: "冰霜領域與磁暴改造火線，適合壓制與破甲。", heroFileName: "roster-hero-north.webp", memberIds: ["gangnir", "victor"] },
    { id: "india", name: "印洲隊", description: "業火、蛇瞳與亡靈召喚交織的咒術隊伍。", heroFileName: "roster-hero-india.webp", memberIds: ["shiva-gangtian", "lamia", "arot"] },
    { id: "west", name: "西海隊", description: "聖盾、防線醫療與雙槍處刑組成的穩定隊伍。", heroFileName: "roster-hero-west.webp", memberIds: ["richard", "elena", "kevin"] },
    { id: "forest", name: "森洲隊", description: "冥府死靈法術與不死恢復節奏。", heroFileName: "roster-hero-forest.webp", memberIds: ["amon"] },
    { id: "devil-hunter", name: "惡魔獵人", description: "Devil Breaker、魔獸召喚與魔劍連段的高速獵魔組。", heroFileName: "roster-hero-devil-hunter.webp", memberIds: ["nero-dmc5", "v-dmc5", "dante-dmc5"] },
    { id: "gintama", name: "銀魂", description: "萬事屋、真選組、夜兔與攘夷線的亂戰隊伍。", heroFileName: "roster-hero-gintama.webp", memberIds: ["gintoki-sakata", "shinpachi-shimura", "kagura-yato", "tsukuyo-hyakka", "toshirou-hijikata", "sougo-okita", "kotaro-katsura", "shinsuke-takasugi"] },
    { id: "avengers", name: "復仇者", description: "裝甲火力、星盾防線、雷霆與特工控制的城市戰隊伍。", heroFileName: "roster-hero-avengers.webp", memberIds: ["tony-stark", "steve-rogers", "thor-odinson", "bruce-banner-hulk", "natasha-romanoff", "clint-barton"] },
    { id: "justice-dawn", name: "正義黎明", description: "氪星爆發、蝙蝠戰術與亞馬遜武藝的三人防線。", heroFileName: "roster-hero-justice-dawn.webp", memberIds: ["clark-kent-superman", "bruce-wayne-batman", "diana-prince-wonder-woman"] },
    { id: "pacific-rim", name: "環太平洋", description: "獵人機甲駕駛與神經共感構成的對巨獸火線。", heroFileName: "roster-hero-pacific-rim.webp", memberIds: ["raleigh-becket", "mako-mori", "stacker-pentecost", "herc-hansen"] },
    { id: "fury-road", name: "狂怒公路", description: "荒原求生、戰爭車防線與救贖訊號的追逐隊伍。", heroFileName: "roster-hero-fury-road.webp", memberIds: ["max-rockatansky", "imperator-furiosa", "nux-war-boy", "capable"] },
    { id: "re6", name: "生化危機6", description: "C病毒全球戰線的特勤、BSAA、抗體血脈與合作掩護。", heroFileName: "roster-hero-re6.webp", memberIds: ["leon-kennedy", "helena-harper", "chris-redfield", "piers-nivans", "jake-muller", "sherry-birkin", "ada-wong", "bsaa-agent"] },
    { id: "elden-ring", name: "艾爾登法環", description: "賜福、暗月、黑刀與戰灰組成的地獄頭目戰隊伍。", heroFileName: "roster-hero-elden-ring.webp", memberIds: ["tarnished-elden-lord", "melina-kindling-maiden", "ranni-dark-moon", "blaidd-half-wolf", "millicent-valkyrie", "alexander-warrior-jar", "black-knife-tiche", "nepheli-loux"] },
    { id: "jujutsu-kaisen", name: "咒術回戰", description: "咒胎、黑閃、十種影法術、咒言、死滅回游與新宿決戰線；五條悟為打破獄門疆後取得的隱藏角色。", heroFileName: "roster-hero-jujutsu-kaisen.webp", memberIds: ["yuji-itadori", "megumi-fushiguro", "nobara-kugisaki", "yuta-okkotsu", "maki-zenin", "toge-inumaki", "panda-jjk", "nanami-kento", "aoi-todo", "choso", "hakari-kinji", "higuruma-hiromi", "satoru-gojo"] },
    { id: "demon-slayer", name: "鬼滅之刃", description: "日之呼吸、水之呼吸與赫刀防線。", heroFileName: "roster-hero-demon-slayer.webp", memberIds: ["tanjiro-kamado", "giyu-tomioka"] },
    { id: "naruto", name: "火影忍者", description: "九尾查克拉與終末谷級別的忍者爆發。", heroFileName: "roster-hero-naruto.webp", memberIds: ["naruto-uzumaki"] },
    { id: "one-piece", name: "海賊王", description: "太陽神尼卡的自由破局與不屈續戰。", heroFileName: "roster-hero-one-piece.webp", memberIds: ["luffy-nika"] },
    { id: "dragon-ball", name: "龍珠", description: "賽亞戰鬥民族的界限突破與氣功爆發。", heroFileName: "roster-hero-dragon-ball.webp", memberIds: ["son-goku"] },
    { id: "battle-through-heavens", name: "鬥破蒼穹", description: "異火煉藥與佛怒火蓮的玄幻爆發。", heroFileName: "roster-hero-battle-through-heavens.webp", memberIds: ["xiao-yan"] },
    { id: "bleach", name: "死神", description: "斬魄刀、無月與靈壓斬線。", heroFileName: "roster-hero-bleach.webp", memberIds: ["ichigo-kurosaki"] },
    { id: "fullmetal-alchemist", name: "鋼之鍊金術師", description: "等價交換、焰之鍊成、反國土鍊成陣與真理之門最後代價。", heroFileName: "roster-hero-fullmetal-alchemist.webp", memberIds: ["edward-elric", "alphonse-elric", "roy-mustang", "riza-hawkeye", "scar-ishvalan", "izumi-curtis", "van-hohenheim"] },
    { id: "attack-on-titan", name: "進擊的巨人", description: "始祖巨人、阿克曼斬擊、超大型戰術與調查兵團決戰線。", heroFileName: "roster-hero-attack-on-titan.webp", memberIds: ["eren-yeager", "mikasa-ackerman", "armin-arlert", "levi-ackerman"] },
    { id: "hunter", name: "獵人", description: "制約誓約與強化系爆發。", heroFileName: "roster-hero-hunter.webp", memberIds: ["gon-freecss"] },
    { id: "sword-art-online", name: "刀劍神域", description: "二刀流與星爆氣流斬的連段節奏。", heroFileName: "roster-hero-sword-art-online.webp", memberIds: ["kirito-kazuto"] }
  ];

  const cardSources = [
    { id: "main-god", name: "主神基礎", description: "原本的通用戰鬥卡，穩定、便宜，適合補足牌組骨架。" },
    { id: "demon-slayer", name: "鬼滅之刃", description: "呼吸法系攻擊牌，重視爆發、燃燒與單點突破。" },
    { id: "attack-on-titan", name: "進擊的巨人", description: "調查兵團與巨人化戰術，重視穿甲、機動與群體壓制。" },
    { id: "ff7", name: "Final Fantasy VII", description: "極限技與劍技，偏高傷害、封鎖與群體斬擊。" },
    { id: "yanyun", name: "燕雲十六聲", description: "開放世界武俠武學，提供穿甲、閃避與連動抽牌。" },
    { id: "jinyong", name: "金庸武俠", description: "經典武俠招式，涵蓋掌法、劍法、指法與控制。" },
    { id: "dmc5", name: "Devil May Cry 5", description: "惡魔獵人的高速連段、魔人爆發與召喚牽制。" },
    { id: "gintama", name: "銀魂", description: "萬事屋、真選組、夜兔與攘夷線的亂戰技能，重視穿甲、抽牌、護甲與壓力控制。" },
    { id: "avengers", name: "復仇者聯盟", description: "紐約之戰英雄技能，結合裝甲火力、盾牌防線、雷霆、浩克重擊與特工控制。" },
    { id: "dc-movie", name: "超人大戰蝙蝠俠", description: "正義黎明電影線技能，混合氪星爆發、蝙蝠戰術、亞馬遜武藝與停戰支援。" },
    { id: "pacific-rim", name: "環太平洋", description: "獵人機甲技能，重視穿甲、燃燒、護甲與神經共感節奏。" },
    { id: "fury-road", name: "瘋狂麥斯", description: "狂怒公路車隊技能，偏移動防線、燃燒、閃避與壓力控制。" },
    { id: "re6", name: "生化危機6", description: "C病毒全球戰線技能，重視槍械穿甲、群體火線、抗體支援與合作快射。" },
    { id: "elden-ring", name: "艾爾登法環", description: "交界地戰灰、魔法與祈禱，偏穿甲、燃燒、腐敗、中毒、閃避與地獄級爆發。" },
    { id: "jujutsu-kaisen", name: "咒術回戰", description: "咒力、黑閃、式神、咒言、反轉術式與領域對抗，偏穿甲、抽牌、控場與高壓爆發。" },
    { id: "fullmetal-alchemist", name: "鋼之鍊金術師", description: "等價交換、焰之鍊成、分解與重構防線，兼具破甲、燃燒、護甲與續戰。" }
  ];

  const equipmentSources = [
    { id: "main-god-equipment", name: "主神裝備", description: "主神空間原有的槍械、護符與戰術道具。" },
    { id: "anime-artifacts", name: "動漫神器", description: "高階動漫武裝，偏爆發、開場節奏與全隊壓力控制。" },
    { id: "final-battle-weapons", name: "原作決戰武器", description: "地鳴與無限城決戰武器，提供穿甲、閃避、赫刀與戰術起手。" },
    { id: "novel-artifacts", name: "小說神器", description: "玄幻、修真與神話系神器，價格高但能改變戰鬥節奏。" },
    { id: "wuxia-artifacts", name: "武俠神兵", description: "武俠世界的名劍名刀與防具，重視首攻穿甲和穩定增傷。" },
    { id: "dmc5-equipment", name: "Devil May Cry 5", description: "尼祿、V與但丁的獵魔武器，強化開場、連段與爆發。" },
    { id: "gintama-equipment", name: "銀魂道具", description: "洞爺湖、夜兔戰傘、百華苦無與真選組裝備，偏開場節奏、穿甲與抗壓。" },
    { id: "avengers-equipment", name: "復仇者裝備", description: "方舟反應爐、星盾、雷霆碎片與特工裝備，強化開場能量、防線與首攻穿透。" },
    { id: "dc-equipment", name: "正義黎明裝備", description: "氪石長矛、重裝蝙蝠戰甲、亞馬遜神盾與蝙蝠翼火控，偏穿甲、防線與開場節奏。" },
    { id: "pacific-rim-equipment", name: "環太平洋武裝", description: "神經共感駕駛艙、機甲電漿炮與鏈劍，強化開局與反巨獸爆發。" },
    { id: "fury-road-equipment", name: "狂怒公路武裝", description: "戰爭車、雷矛與荒原補給，讓隊伍在追逐戰裡撐住壓力。" },
    { id: "re6-equipment", name: "C病毒武裝", description: "Wing Shooter、Hydra、BSAA套件、反器材步槍與抗體血清，強化槍線與續戰。" },
    { id: "elden-ring-equipment", name: "交界地神兵", description: "屍山血海、名刀月隱、黑劍、義手刀、仿身淚滴與靈藥，支援地獄頭目戰的爆發與續戰。" },
    { id: "jujutsu-tools", name: "咒術咒具", description: "屠坐魔、游雲、天逆鉾碎片與獄門疆殘片，支援破甲、開場情報與獄門疆奇遇。" },
    { id: "fma-equipment", name: "鍊金術裝備", description: "機械鎧、火布手套、賢者石碎片與反制陣筆記，支援首攻穿透、燃燒、開場能量與團隊防線。" }
  ];

  const shop = [
    { id: "shop-focus-fire", kind: "card", itemId: "focus-fire", rewardPointCost: 650, stock: 3 },
    { id: "shop-psychic-barrier", kind: "card", itemId: "psychic-barrier", rewardPointCost: 600, stock: 3 },
    { id: "shop-field-medicine", kind: "card", itemId: "field-medicine", rewardPointCost: 500, stock: 3 },
    { id: "shop-water-breathing-surface-slash", kind: "card", itemId: "water-breathing-surface-slash", rewardPointCost: 700, stock: 2 },
    { id: "shop-water-breathing-waterfall", kind: "card", itemId: "water-breathing-waterfall", rewardPointCost: 1100, stock: 2 },
    { id: "shop-flame-breathing-unknown-fire", kind: "card", itemId: "flame-breathing-unknown-fire", rewardPointCost: 1250, stock: 2 },
    { id: "shop-thunder-breathing-thunderclap", kind: "card", itemId: "thunder-breathing-thunderclap", rewardPointCost: 1900, sideStoryCost: 1, stock: 1 },
    { id: "shop-water-breathing-dead-calm", kind: "card", itemId: "water-breathing-dead-calm", rewardPointCost: 2200, sideStoryCost: 1, stock: 1 },
    { id: "shop-hinokami-clear-blue-sky", kind: "card", itemId: "hinokami-clear-blue-sky", rewardPointCost: 2400, sideStoryCost: 1, stock: 1 },
    { id: "shop-red-blade-coordination", kind: "card", itemId: "red-blade-coordination", rewardPointCost: 3200, sideStoryCost: 2, stock: 1 },
    { id: "shop-odm-dual-blade-slash", kind: "card", itemId: "odm-dual-blade-slash", rewardPointCost: 900, stock: 2 },
    { id: "shop-thunder-spear-salvo", kind: "card", itemId: "thunder-spear-salvo", rewardPointCost: 1700, stock: 2 },
    { id: "shop-survey-smoke-signal", kind: "card", itemId: "survey-smoke-signal", rewardPointCost: 1500, stock: 2 },
    { id: "shop-colossal-transformation-blast", kind: "card", itemId: "colossal-transformation-blast", rewardPointCost: 3300, sideStoryCost: 2, stock: 1 },
    { id: "shop-ff7-braver", kind: "card", itemId: "ff7-braver", rewardPointCost: 750, stock: 2 },
    { id: "shop-ff7-cross-slash", kind: "card", itemId: "ff7-cross-slash", rewardPointCost: 1350, stock: 2 },
    { id: "shop-ff7-blade-beam", kind: "card", itemId: "ff7-blade-beam", rewardPointCost: 1450, stock: 2 },
    { id: "shop-ff7-omnislash", kind: "card", itemId: "ff7-omnislash", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-yanyun-nameless-spear", kind: "card", itemId: "yanyun-nameless-spear", rewardPointCost: 800, stock: 2 },
    { id: "shop-yanyun-jiefu-blade", kind: "card", itemId: "yanyun-jiefu-blade", rewardPointCost: 1300, stock: 2 },
    { id: "shop-yanyun-drunken-spring", kind: "card", itemId: "yanyun-drunken-spring", rewardPointCost: 2200, sideStoryCost: 1, stock: 1 },
    { id: "shop-yanyun-millet-cloud", kind: "card", itemId: "yanyun-millet-cloud", rewardPointCost: 1000, stock: 2 },
    { id: "shop-jy-dragon-palms", kind: "card", itemId: "jy-dragon-palms", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-jy-dugu-nine-swords", kind: "card", itemId: "jy-dugu-nine-swords", rewardPointCost: 2500, sideStoryCost: 1, stock: 1 },
    { id: "shop-jy-six-meridian-sword", kind: "card", itemId: "jy-six-meridian-sword", rewardPointCost: 1700, stock: 2 },
    { id: "shop-jy-ecstasy-palms", kind: "card", itemId: "jy-ecstasy-palms", rewardPointCost: 2200, sideStoryCost: 1, stock: 1 },
    { id: "shop-jy-dog-beating-staff", kind: "card", itemId: "jy-dog-beating-staff", rewardPointCost: 1200, stock: 2 },
    { id: "shop-jy-nine-yin-claw", kind: "card", itemId: "jy-nine-yin-claw", rewardPointCost: 1500, stock: 2 },
    { id: "shop-jy-yiyang-finger", kind: "card", itemId: "jy-yiyang-finger", rewardPointCost: 900, stock: 2 },
    { id: "shop-jy-taiji-sword", kind: "card", itemId: "jy-taiji-sword", rewardPointCost: 1600, stock: 2 },
    { id: "shop-gintama-wooden-sword-swing", kind: "card", itemId: "gintama-wooden-sword-swing", rewardPointCost: 950, stock: 2 },
    { id: "shop-gintama-yato-umbrella-shot", kind: "card", itemId: "gintama-yato-umbrella-shot", rewardPointCost: 1800, stock: 2 },
    { id: "shop-gintama-hyakka-kunai-net", kind: "card", itemId: "gintama-hyakka-kunai-net", rewardPointCost: 1300, stock: 2 },
    { id: "shop-gintama-shinsengumi-breach", kind: "card", itemId: "gintama-shinsengumi-breach", rewardPointCost: 1700, stock: 2 },
    { id: "shop-gintama-odd-jobs-retort", kind: "card", itemId: "gintama-odd-jobs-retort", rewardPointCost: 1500, stock: 2 },
    { id: "shop-gintama-joy4-rally", kind: "card", itemId: "gintama-joy4-rally", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-gintama-altana-final-cut", kind: "card", itemId: "gintama-altana-final-cut", rewardPointCost: 3400, sideStoryCost: 2, stock: 1 },
    { id: "shop-avengers-repulsor-burst", kind: "card", itemId: "avengers-repulsor-burst", rewardPointCost: 950, stock: 2 },
    { id: "shop-avengers-shield-throw", kind: "card", itemId: "avengers-shield-throw", rewardPointCost: 1650, stock: 2 },
    { id: "shop-avengers-mjolnir-lightning", kind: "card", itemId: "avengers-mjolnir-lightning", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-avengers-hulk-ground-slam", kind: "card", itemId: "avengers-hulk-ground-slam", rewardPointCost: 1850, stock: 2 },
    { id: "shop-avengers-hawkeye-trick-arrow", kind: "card", itemId: "avengers-hawkeye-trick-arrow", rewardPointCost: 1300, stock: 2 },
    { id: "shop-avengers-widow-bite", kind: "card", itemId: "avengers-widow-bite", rewardPointCost: 1450, stock: 2 },
    { id: "shop-avengers-assemble", kind: "card", itemId: "avengers-assemble", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-bvs-batarang-flurry", kind: "card", itemId: "bvs-batarang-flurry", rewardPointCost: 1000, stock: 2 },
    { id: "shop-bvs-heat-vision-sweep", kind: "card", itemId: "bvs-heat-vision-sweep", rewardPointCost: 2700, sideStoryCost: 1, stock: 1 },
    { id: "shop-bvs-amazon-sword-break", kind: "card", itemId: "bvs-amazon-sword-break", rewardPointCost: 1750, stock: 2 },
    { id: "shop-bvs-batmobile-ram", kind: "card", itemId: "bvs-batmobile-ram", rewardPointCost: 1900, stock: 2 },
    { id: "shop-bvs-kryptonite-gas-grenade", kind: "card", itemId: "bvs-kryptonite-gas-grenade", rewardPointCost: 1500, stock: 2 },
    { id: "shop-bvs-justice-dawn-stand", kind: "card", itemId: "bvs-justice-dawn-stand", rewardPointCost: 3100, sideStoryCost: 1, stock: 1 },
    { id: "shop-pacrim-rocket-elbow", kind: "card", itemId: "pacrim-rocket-elbow", rewardPointCost: 1050, stock: 2 },
    { id: "shop-pacrim-plasma-caster", kind: "card", itemId: "pacrim-plasma-caster", rewardPointCost: 1800, stock: 2 },
    { id: "shop-pacrim-chain-sword", kind: "card", itemId: "pacrim-chain-sword", rewardPointCost: 2800, sideStoryCost: 1, stock: 1 },
    { id: "shop-pacrim-drift-protocol", kind: "card", itemId: "pacrim-drift-protocol", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-fury-war-rig-ram", kind: "card", itemId: "fury-war-rig-ram", rewardPointCost: 1000, stock: 2 },
    { id: "shop-fury-thunderpoon-salvo", kind: "card", itemId: "fury-thunderpoon-salvo", rewardPointCost: 1850, stock: 2 },
    { id: "shop-fury-polecat-boarding", kind: "card", itemId: "fury-polecat-boarding", rewardPointCost: 1700, stock: 2 },
    { id: "shop-fury-green-place-oath", kind: "card", itemId: "fury-green-place-oath", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-re6-wing-shooter-burst", kind: "card", itemId: "re6-wing-shooter-burst", rewardPointCost: 1100, stock: 2 },
    { id: "shop-re6-hydra-shotgun-sweep", kind: "card", itemId: "re6-hydra-shotgun-sweep", rewardPointCost: 1900, stock: 2 },
    { id: "shop-re6-bsaa-assault-fireline", kind: "card", itemId: "re6-bsaa-assault-fireline", rewardPointCost: 1850, stock: 2 },
    { id: "shop-re6-anti-materiel-shot", kind: "card", itemId: "re6-anti-materiel-shot", rewardPointCost: 2850, sideStoryCost: 1, stock: 1 },
    { id: "shop-re6-elephant-killer", kind: "card", itemId: "re6-elephant-killer", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-re6-remote-bomb-breach", kind: "card", itemId: "re6-remote-bomb-breach", rewardPointCost: 1600, stock: 2 },
    { id: "shop-re6-antiviral-serum", kind: "card", itemId: "re6-antiviral-serum", rewardPointCost: 2700, sideStoryCost: 1, stock: 1 },
    { id: "shop-re6-coop-quick-shot", kind: "card", itemId: "re6-coop-quick-shot", rewardPointCost: 2550, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-transient-moonlight", kind: "card", itemId: "er-transient-moonlight", rewardPointCost: 1500, stock: 2 },
    { id: "shop-er-corpse-piler-bloodflame", kind: "card", itemId: "er-corpse-piler-bloodflame", rewardPointCost: 3200, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-blasphemous-flame", kind: "card", itemId: "er-blasphemous-flame", rewardPointCost: 3300, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-lion-claw-crush", kind: "card", itemId: "er-lion-claw-crush", rewardPointCost: 2100, stock: 2 },
    { id: "shop-er-black-knife-wave", kind: "card", itemId: "er-black-knife-wave", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-ancient-dragon-lightning", kind: "card", itemId: "er-ancient-dragon-lightning", rewardPointCost: 3400, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-scarlet-aeonia", kind: "card", itemId: "er-scarlet-aeonia", rewardPointCost: 4200, sideStoryCost: 2, stock: 1 },
    { id: "shop-er-starscourge-arrow-rain", kind: "card", itemId: "er-starscourge-arrow-rain", rewardPointCost: 2200, stock: 2 },
    { id: "shop-er-flame-redmanes", kind: "card", itemId: "er-flame-redmanes", rewardPointCost: 1900, stock: 2 },
    { id: "shop-er-godslayer-blackflame", kind: "card", itemId: "er-godslayer-blackflame", rewardPointCost: 3500, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-golden-vow", kind: "card", itemId: "er-golden-vow", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-er-bloodhound-step", kind: "card", itemId: "er-bloodhound-step", rewardPointCost: 2800, sideStoryCost: 1, stock: 1 },
    { id: "shop-jjk-divergent-fist", kind: "card", itemId: "jjk-divergent-fist", rewardPointCost: 1100, stock: 2 },
    { id: "shop-jjk-black-flash-chain", kind: "card", itemId: "jjk-black-flash-chain", rewardPointCost: 2800, sideStoryCost: 1, stock: 1 },
    { id: "shop-jjk-ten-shadows-nue", kind: "card", itemId: "jjk-ten-shadows-nue", rewardPointCost: 1900, stock: 2 },
    { id: "shop-jjk-straw-doll-resonance", kind: "card", itemId: "jjk-straw-doll-resonance", rewardPointCost: 1600, stock: 2 },
    { id: "shop-jjk-cursed-speech-stop", kind: "card", itemId: "jjk-cursed-speech-stop", rewardPointCost: 1700, stock: 2 },
    { id: "shop-jjk-ratio-collapse", kind: "card", itemId: "jjk-ratio-collapse", rewardPointCost: 2100, stock: 2 },
    { id: "shop-jjk-simple-domain-guard", kind: "card", itemId: "jjk-simple-domain-guard", rewardPointCost: 2900, sideStoryCost: 1, stock: 1 },
    { id: "shop-jjk-reverse-cursed-technique", kind: "card", itemId: "jjk-reverse-cursed-technique", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-jjk-domain-clash", kind: "card", itemId: "jjk-domain-clash", rewardPointCost: 3600, sideStoryCost: 2, stock: 1 },
    { id: "shop-fma-ground-spike", kind: "card", itemId: "fma-ground-spike", rewardPointCost: 1250, stock: 2 },
    { id: "shop-fma-flame-burst", kind: "card", itemId: "fma-flame-burst", rewardPointCost: 1900, stock: 2 },
    { id: "shop-fma-deconstruction-touch", kind: "card", itemId: "fma-deconstruction-touch", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-fma-transmutation-wall", kind: "card", itemId: "fma-transmutation-wall", rewardPointCost: 1700, stock: 2 },
    { id: "shop-fma-alkahestry-rebuild", kind: "card", itemId: "fma-alkahestry-rebuild", rewardPointCost: 2850, sideStoryCost: 1, stock: 1 },
    { id: "shop-desert-eagle", kind: "equipment", itemId: "infinite-desert-eagle", rewardPointCost: 1200, sideStoryCost: 1, stock: 1 },
    { id: "shop-jade-amulet", kind: "equipment", itemId: "jade-amulet", rewardPointCost: 1800, sideStoryCost: 1, stock: 1 },
    { id: "shop-book-dead", kind: "equipment", itemId: "book-of-the-dead", rewardPointCost: 4200, sideStoryCost: 2, stock: 1 },
    { id: "shop-incendiary-magazine", kind: "equipment", itemId: "incendiary-magazine", rewardPointCost: 1600, sideStoryCost: 1, stock: 1 },
    { id: "shop-medical-nanites", kind: "equipment", itemId: "medical-nanites", rewardPointCost: 1700, sideStoryCost: 1, stock: 1 },
    { id: "shop-phase-cloak", kind: "equipment", itemId: "phase-cloak", rewardPointCost: 3600, sideStoryCost: 2, stock: 1 },
    { id: "shop-armor-piercing-core", kind: "equipment", itemId: "armor-piercing-core", rewardPointCost: 3200, sideStoryCost: 2, stock: 1 },
    { id: "shop-tactical-battery", kind: "equipment", itemId: "tactical-battery", rewardPointCost: 2000, sideStoryCost: 1, stock: 1 },
    { id: "shop-avalon-sheath", kind: "equipment", itemId: "avalon-sheath", rewardPointCost: 5200, sideStoryCost: 3, stock: 1 },
    { id: "shop-ea-sword-rupture", kind: "equipment", itemId: "ea-sword-rupture", rewardPointCost: 6500, sideStoryCost: 3, stock: 1 },
    { id: "shop-gates-of-babylon-key", kind: "equipment", itemId: "gates-of-babylon-key", rewardPointCost: 4600, sideStoryCost: 2, stock: 1 },
    { id: "shop-zangetsu-blade", kind: "equipment", itemId: "zangetsu-blade", rewardPointCost: 2800, sideStoryCost: 1, stock: 1 },
    { id: "shop-enma-blade", kind: "equipment", itemId: "enma-blade", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-odm-gear", kind: "equipment", itemId: "odm-gear", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-thunder-spear-pack", kind: "equipment", itemId: "thunder-spear-pack", rewardPointCost: 4600, sideStoryCost: 2, stock: 1 },
    { id: "shop-survey-blades", kind: "equipment", itemId: "survey-blades", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-mikasa-red-scarf", kind: "equipment", itemId: "mikasa-red-scarf", rewardPointCost: 4200, sideStoryCost: 2, stock: 1 },
    { id: "shop-armin-seashell", kind: "equipment", itemId: "armin-seashell", rewardPointCost: 3200, sideStoryCost: 1, stock: 1 },
    { id: "shop-tanjiro-nichirin-blade", kind: "equipment", itemId: "tanjiro-nichirin-blade", rewardPointCost: 3400, sideStoryCost: 1, stock: 1 },
    { id: "shop-water-hashira-nichirin", kind: "equipment", itemId: "water-hashira-nichirin", rewardPointCost: 4400, sideStoryCost: 2, stock: 1 },
    { id: "shop-pan-gu-axe", kind: "equipment", itemId: "pan-gu-axe", rewardPointCost: 7000, sideStoryCost: 3, stock: 1 },
    { id: "shop-xuan-yuan-sword", kind: "equipment", itemId: "xuan-yuan-sword", rewardPointCost: 6400, sideStoryCost: 3, stock: 1 },
    { id: "shop-donghuang-bell", kind: "equipment", itemId: "donghuang-bell", rewardPointCost: 5600, sideStoryCost: 3, stock: 1 },
    { id: "shop-haotian-tower", kind: "equipment", itemId: "haotian-tower", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-zhuxian-sword", kind: "equipment", itemId: "zhuxian-sword", rewardPointCost: 6000, sideStoryCost: 3, stock: 1 },
    { id: "shop-heaven-sword", kind: "equipment", itemId: "heaven-sword", rewardPointCost: 2600, sideStoryCost: 1, stock: 1 },
    { id: "shop-dragon-saber", kind: "equipment", itemId: "dragon-saber", rewardPointCost: 2700, sideStoryCost: 1, stock: 1 },
    { id: "shop-soft-hedgehog-armor", kind: "equipment", itemId: "soft-hedgehog-armor", rewardPointCost: 2400, sideStoryCost: 1, stock: 1 },
    { id: "shop-black-iron-heavy-sword", kind: "equipment", itemId: "black-iron-heavy-sword", rewardPointCost: 3300, sideStoryCost: 1, stock: 1 },
    { id: "shop-red-queen-blue-rose", kind: "equipment", itemId: "red-queen-blue-rose", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-v-cane-book", kind: "equipment", itemId: "v-cane-book", rewardPointCost: 5000, sideStoryCost: 2, stock: 1 },
    { id: "shop-devil-sword-dante", kind: "equipment", itemId: "devil-sword-dante", rewardPointCost: 6800, sideStoryCost: 3, stock: 1 },
    { id: "shop-toya-lake-bokuto", kind: "equipment", itemId: "toya-lake-bokuto", rewardPointCost: 4800, sideStoryCost: 2, stock: 1 },
    { id: "shop-yato-umbrella", kind: "equipment", itemId: "yato-umbrella", rewardPointCost: 5000, sideStoryCost: 2, stock: 1 },
    { id: "shop-hyakka-kunai-belt", kind: "equipment", itemId: "hyakka-kunai-belt", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-shinsengumi-uniform", kind: "equipment", itemId: "shinsengumi-uniform", rewardPointCost: 3400, sideStoryCost: 1, stock: 1 },
    { id: "shop-shoyo-wooden-tag", kind: "equipment", itemId: "shoyo-wooden-tag", rewardPointCost: 5400, sideStoryCost: 2, stock: 1 },
    { id: "shop-arc-reactor-core", kind: "equipment", itemId: "arc-reactor-core", rewardPointCost: 5400, sideStoryCost: 2, stock: 1 },
    { id: "shop-vibranium-shield", kind: "equipment", itemId: "vibranium-shield", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-mjolnir-fragment", kind: "equipment", itemId: "mjolnir-fragment", rewardPointCost: 6200, sideStoryCost: 3, stock: 1 },
    { id: "shop-hawkeye-quiver", kind: "equipment", itemId: "hawkeye-quiver", rewardPointCost: 3200, sideStoryCost: 1, stock: 1 },
    { id: "shop-widow-bite-gauntlets", kind: "equipment", itemId: "widow-bite-gauntlets", rewardPointCost: 3400, sideStoryCost: 1, stock: 1 },
    { id: "shop-kryptonite-spear", kind: "equipment", itemId: "kryptonite-spear", rewardPointCost: 6200, sideStoryCost: 3, stock: 1 },
    { id: "shop-armored-batsuit", kind: "equipment", itemId: "armored-batsuit", rewardPointCost: 5600, sideStoryCost: 2, stock: 1 },
    { id: "shop-amazonian-shield", kind: "equipment", itemId: "amazonian-shield", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-batwing-remote", kind: "equipment", itemId: "batwing-remote", rewardPointCost: 3300, sideStoryCost: 1, stock: 1 },
    { id: "shop-neural-drift-rig", kind: "equipment", itemId: "neural-drift-rig", rewardPointCost: 5600, sideStoryCost: 2, stock: 1 },
    { id: "shop-jaeger-plasma-cannon", kind: "equipment", itemId: "jaeger-plasma-cannon", rewardPointCost: 5800, sideStoryCost: 2, stock: 1 },
    { id: "shop-jaeger-chain-sword", kind: "equipment", itemId: "jaeger-chain-sword", rewardPointCost: 6200, sideStoryCost: 3, stock: 1 },
    { id: "shop-striker-reactor-core", kind: "equipment", itemId: "striker-reactor-core", rewardPointCost: 5400, sideStoryCost: 2, stock: 1 },
    { id: "shop-max-double-barrel", kind: "equipment", itemId: "max-double-barrel", rewardPointCost: 3400, sideStoryCost: 1, stock: 1 },
    { id: "shop-war-rig-armored-cab", kind: "equipment", itemId: "war-rig-armored-cab", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-thunderpoon-rack", kind: "equipment", itemId: "thunderpoon-rack", rewardPointCost: 3600, sideStoryCost: 1, stock: 1 },
    { id: "shop-green-place-seed-bag", kind: "equipment", itemId: "green-place-seed-bag", rewardPointCost: 5000, sideStoryCost: 2, stock: 1 },
    { id: "shop-wing-shooter-pistols", kind: "equipment", itemId: "wing-shooter-pistols", rewardPointCost: 3600, sideStoryCost: 1, stock: 1 },
    { id: "shop-hydra-shotgun", kind: "equipment", itemId: "hydra-shotgun", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-bsaa-assault-kit", kind: "equipment", itemId: "bsaa-assault-kit", rewardPointCost: 3800, sideStoryCost: 1, stock: 1 },
    { id: "shop-anti-materiel-rifle", kind: "equipment", itemId: "anti-materiel-rifle", rewardPointCost: 6400, sideStoryCost: 3, stock: 1 },
    { id: "shop-elephant-killer-magnum", kind: "equipment", itemId: "elephant-killer-magnum", rewardPointCost: 6200, sideStoryCost: 3, stock: 1 },
    { id: "shop-ada-tactical-crossbow", kind: "equipment", itemId: "ada-tactical-crossbow", rewardPointCost: 4400, sideStoryCost: 2, stock: 1 },
    { id: "shop-c-virus-antibody-serum", kind: "equipment", itemId: "c-virus-antibody-serum", rewardPointCost: 5600, sideStoryCost: 2, stock: 1 },
    { id: "shop-quad-tower-command-key", kind: "equipment", itemId: "quad-tower-command-key", rewardPointCost: 5400, sideStoryCost: 2, stock: 1 },
    { id: "shop-rivers-of-blood-katana", kind: "equipment", itemId: "rivers-of-blood-katana", rewardPointCost: 6800, sideStoryCost: 3, stock: 1 },
    { id: "shop-moonveil-katana", kind: "equipment", itemId: "moonveil-katana", rewardPointCost: 6600, sideStoryCost: 3, stock: 1 },
    { id: "shop-blasphemous-blade", kind: "equipment", itemId: "blasphemous-blade", rewardPointCost: 7200, sideStoryCost: 3, stock: 1 },
    { id: "shop-dark-moon-greatsword", kind: "equipment", itemId: "dark-moon-greatsword", rewardPointCost: 7000, sideStoryCost: 3, stock: 1 },
    { id: "shop-maliketh-black-blade", kind: "equipment", itemId: "maliketh-black-blade", rewardPointCost: 8200, sideStoryCost: 4, stock: 1 },
    { id: "shop-hand-of-malenia", kind: "equipment", itemId: "hand-of-malenia", rewardPointCost: 7800, sideStoryCost: 4, stock: 1 },
    { id: "shop-starscourge-greatbow", kind: "equipment", itemId: "starscourge-greatbow", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-grafted-blade-greatsword", kind: "equipment", itemId: "grafted-blade-greatsword", rewardPointCost: 6200, sideStoryCost: 3, stock: 1 },
    { id: "shop-azur-glintstone-staff", kind: "equipment", itemId: "azur-glintstone-staff", rewardPointCost: 6500, sideStoryCost: 3, stock: 1 },
    { id: "shop-dragon-communion-seal", kind: "equipment", itemId: "dragon-communion-seal", rewardPointCost: 5600, sideStoryCost: 2, stock: 1 },
    { id: "shop-mimic-tear-ashes", kind: "equipment", itemId: "mimic-tear-ashes", rewardPointCost: 7600, sideStoryCost: 4, stock: 1 },
    { id: "shop-flask-wondrous-physick", kind: "equipment", itemId: "flask-wondrous-physick", rewardPointCost: 5000, sideStoryCost: 2, stock: 1 },
    { id: "shop-slaughter-demon-dagger", kind: "equipment", itemId: "slaughter-demon-dagger", rewardPointCost: 4200, sideStoryCost: 1, stock: 1 },
    { id: "shop-playful-cloud-staff", kind: "equipment", itemId: "playful-cloud-staff", rewardPointCost: 6800, sideStoryCost: 3, stock: 1 },
    { id: "shop-inverted-spear-fragment", kind: "equipment", itemId: "inverted-spear-fragment", rewardPointCost: 7600, sideStoryCost: 4, stock: 1 },
    { id: "shop-prison-realm-shard", kind: "equipment", itemId: "prison-realm-shard", rewardPointCost: 7200, sideStoryCost: 4, stock: 1 },
    { id: "shop-automail-right-arm", kind: "equipment", itemId: "automail-right-arm", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-flame-alchemy-gloves", kind: "equipment", itemId: "flame-alchemy-gloves", rewardPointCost: 5400, sideStoryCost: 2, stock: 1 },
    { id: "shop-philosopher-stone-shard", kind: "equipment", itemId: "philosopher-stone-shard", rewardPointCost: 6500, sideStoryCost: 3, stock: 1 },
    { id: "shop-scar-brother-notes", kind: "equipment", itemId: "scar-brother-notes", rewardPointCost: 4200, sideStoryCost: 1, stock: 1 }
  ];

  const permanentUpgrades = [
    { id: "team-opening-block", name: "協同防護", text: "每場戰鬥開始時全隊獲得 4 護甲。", rewardPointCost: 700, sideStoryCost: 1 },
    { id: "team-opening-draw", name: "預先部署", text: "每場戰鬥第一回合額外抽 1 張牌。", rewardPointCost: 1800, sideStoryCost: 2 }
  ];

  const economy = {
    defaultSideStoryPointCost: 1400,
    tutorialClearReward: 1000,
    tutorialRushReward: 300,
    skipCardReward: 150,
    treasureSalvageReward: 700,
    qiSecretReward: 500,
    curseStoryReward: 900,
    duplicateEquipmentReward: 600,
    duplicateLegacySignatureRefund: 300,
    deckCardRemovalCost: 300,
    minimumDeckSize: 6,
    curseRemovalCost: 400,
    characterUpgradeCost: { rewardPointCost: 500, sideStoryCost: 1 },
    signatureUpgradeCost: { rewardPointCost: 1000, sideStoryCost: 1 },
    customStatPointCost: 1000,
    customTagOfferCount: 6,
    customTagRefreshCost: 300,
    customTagTierSideStoryCosts: { B: 0, A: 1, S: 3 },
    legendaryRecruitmentMinInfiniteTier: 3,
    scenarioSideStoryRewards: { alien: 1, juon: 1, "mummy-curse": 1, "jurassic-island": 1, "abyssal-ark": 2, "evernight-castle": 2, "demon-frontier": 3, "main-god-trial": 3, "starship-troopers": 4, "avp-pyramid": 4, "nightmare-elm": 5, "lotr-war": 5, "rumbling-finale": 4, "infinity-castle": 5, "naruto-final-valley": 6, "bleach-false-karakura": 6, "gintama-yoshiwara": 6, "gintama-final-war": 7, "avengers-new-york": 7, "batman-v-superman": 7, "devil-may-cry-5": 6, "final-destination": 7, "jinyong-heroic-peak": 7, "pacific-rim-breach": 8, "fury-road-war-rig": 8, "resident-evil-6-c-virus": 9, "elden-ring-hell-run": 10, "jujutsu-kaisen-shibuya": 11, "fullmetal-alchemist-finale": 12 }
  };

  const bonds = [
    { id: "zhongzhou-frontline", name: "中洲火線", members: ["zheng-zha", "zero", "ba-wang"], text: "鄭吒、零點與霸王同時上陣。開場抽 1 張牌；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, turnBlockAll: 2 } },
    { id: "field-medic-link", name: "戰地生命線", members: ["zhan-lan", "cheng-xiao", "liu-yu"], text: "詹嵐、程嘯與劉鬱同時上陣。回合開始全隊壓力 -2；每回合第 5 張牌會為全隊恢復 5 生命。", effects: { turnReduceStressAll: 2, fifthCardHealAll: 5 } },
    { id: "demolition-shield-line", name: "爆破盾線", members: ["mou-gang", "ba-wang", "wang-xia"], text: "牟剛、霸王與王俠同時上陣。回合開始全隊獲得 4 護甲；群體傷害牌額外 +2 傷害。", effects: { turnBlockAll: 4, damageAllBonus: 2 } },
    { id: "rookie-survival-loop", name: "新人求生迴路", members: ["li-xiaoyi", "li-shuaixi", "lin-juntian"], text: "李蕭毅、李帥西與林俊天同時上陣。首回合能量 +1；每回合第 5 張牌額外抽 1 張。", effects: { openingEnergy: 1, fifthCardDraw: 1 } },
    { id: "artifact-reasoning", name: "道具解析班", members: ["qi-tengyi", "xiao-honglu", "edward-elric"], text: "齊藤一、蕭宏律與愛德華同時上陣。開場抽 1 張牌；每回合第一張戰術牌再抽 1 張。", effects: { openingDraw: 1, firstTacticDraw: 1 } },
    { id: "devil-hunter-trinity", name: "Devil May Cry", members: ["nero-dmc5", "v-dmc5", "dante-dmc5"], text: "尼祿、V與但丁同時上陣。開場抽 1 張牌；全隊攻擊 +5；每回合第二張牌追加 8 點穿甲傷害。", effects: { openingDraw: 1, attackBonus: 5, secondCardDamage: 8 } },
    { id: "demon-assault-cell", name: "惡魔突擊組", members: ["clone-zheng-zha", "zhao-zhuikong", "tom"], text: "複製體鄭吒、趙綴空與湯姆同時上陣。全隊攻擊 +4；攻擊帶有狀態的敵人時傷害 +3；回合開始全隊壓力 +1。", effects: { attackBonus: 4, statusExploitBonus: 3, turnStressAll: 1 } },
    { id: "abyss-mecha-command", name: "深淵機戰指令", members: ["clone-chu-xuan", "clone-luo-gandao", "victor"], text: "複製體楚軒、複製體羅甘道與維克多同時上陣。首回合能量 +1；槍械類裝備傷害提高 25%。", effects: { openingEnergy: 1, firearmMultiplier: 1.25 } },
    { id: "west-sanctuary-line", name: "西海庇護線", members: ["richard", "elena", "kevin"], text: "理查德、艾蓮娜與凱文同時上陣。回合開始全隊獲得 3 護甲並恢復 2 生命。", effects: { turnBlockAll: 3, turnHealAll: 2 } },
    { id: "india-curse-wheel", name: "印洲咒火輪", members: ["shiva-gangtian", "lamia", "arot"], text: "濕婆甘天、拉米亞與阿羅特同時上陣。回合開始敵人獲得 1 虛弱；攻擊帶有狀態的敵人時傷害 +4。", effects: { turnWeakAll: 1, statusExploitBonus: 4 } },
    { id: "south-venom-odds", name: "南炎毒局", members: ["nios", "naya", "amon"], text: "尼奧斯、娜亞與阿蒙同時上陣。開場抽 1 張牌；攻擊帶有狀態的敵人時傷害 +5。", effects: { openingDraw: 1, statusExploitBonus: 5 } },
    { id: "legendary-sun-flame", name: "日輪焰心", members: ["tanjiro-kamado", "son-goku", "xiao-yan"], text: "炭治郎、孫悟空與蕭炎同時上陣。全隊攻擊 +4；回合開始全隊壓力 +2。", effects: { attackBonus: 4, turnStressAll: 2 } },
    { id: "unbreakable-will", name: "不屈意志", members: ["eren-yeager", "luffy-nika", "gon-freecss"], text: "艾連、魯夫與小傑同時上陣。全隊攻擊 +5；每回合第 5 張牌會為全隊恢復 4 生命。", effects: { attackBonus: 5, fifthCardHealAll: 4 } },
    { id: "scout-final-flight", name: "調查兵團最後飛行", members: ["mikasa-ackerman", "armin-arlert", "levi-ackerman"], text: "米卡莎、阿爾敏與兵長同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +3；每回合第一張攻擊牌穿透護甲。", effects: { openingDraw: 1, attackBonus: 3, firstAttackPierce: 1 } },
    { id: "scarf-and-founder", name: "圍巾與始祖", members: ["mikasa-ackerman", "eren-yeager"], text: "米卡莎與艾連同時上陣。所有攻擊牌傷害 +4；回合開始全隊壓力 -2。", effects: { attackBonus: 4, turnReduceStressAll: 2 } },
    { id: "arlert-last-plan", name: "阿爾敏的最後方案", members: ["armin-arlert", "eren-yeager"], text: "阿爾敏與艾連同時上陣。首回合能量 +1；群體傷害牌額外 +4 傷害。", effects: { openingEnergy: 1, damageAllBonus: 4 } },
    { id: "water-hashira-line", name: "日水雙刃", members: ["tanjiro-kamado", "giyu-tomioka"], text: "炭治郎與富岡義勇同時上陣。所有攻擊牌傷害 +3；回合開始全隊獲得 2 護甲；每回合第一張攻擊牌穿透護甲。", effects: { attackBonus: 3, turnBlockAll: 2, firstAttackPierce: 1 } },
    { id: "wise-men-layout", name: "智者們的佈局", members: ["chu-xuan", "xiao-honglu"], text: "楚軒與蕭宏律同時上陣。每回合打出第 10 張牌且該牌為楚軒專屬牌時，直接判定戰鬥勝利。", effects: { chainWin: { cardsPlayed: 10, ownerId: "chu-xuan" } } },
    { id: "force-breaks-scheme", name: "以力破巧", members: ["clone-zheng-zha", "clone-chu-xuan"], text: "複製體鄭吒與複製體楚軒同時上陣。所有攻擊牌傷害 +5，複製體鄭吒的攻擊額外 +8；開場複製體鄭吒壓力 +6。", effects: { attackBonus: 5, ownerAttackBonus: { "clone-zheng-zha": 8 }, openingStress: { "clone-zheng-zha": 6 } } },
    { id: "force-and-guile", name: "中洲隊的力與巧", members: ["zheng-zha", "chu-xuan"], text: "鄭吒與楚軒同時上陣。所有攻擊牌傷害 +2；每回合第一張戰術牌費用 -1、抽 1 張牌並獲得 1 能量。", effects: { attackBonus: 2, firstTacticCostReduction: 1, firstTacticDraw: 1, firstTacticEnergy: 1 } },
    { id: "fire-control-network", name: "火控統御", members: ["chu-xuan"], anyMembers: ["zero", "ba-wang", "wang-xia"], text: "楚軒與零點、霸王或王俠之一同時上陣。槍械類裝備效果提升 50%。", effects: { firearmMultiplier: 1.5 } },
    { id: "why-another-genius", name: "既生瑜何生亮", members: ["chu-xuan", "adam"], text: "楚軒與亞當同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌，並使所有敵人虛弱 4 點；回合開始全隊壓力 +2。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, firstTacticWeakAll: 4, turnStressAll: 2 } },
    { id: "two-zhengs", name: "雙鄭終局", members: ["zheng-zha", "clone-zheng-zha"], text: "鄭吒與複製體鄭吒同時上陣。所有攻擊牌傷害 +6，但回合開始全隊壓力 +4。", effects: { attackBonus: 6, turnStressAll: 4 } },
    { id: "mirror-chu", name: "雙楚鏡像", members: ["chu-xuan", "clone-chu-xuan"], text: "楚軒與複製體楚軒同時上陣。開場抽 2 張牌；每回合第一張戰術牌獲得 1 能量。", effects: { openingDraw: 2, firstTacticEnergy: 1 } },
    { id: "assassin-bloodline", name: "刺客世家", members: ["zhao-yingkong", "zhao-zhuikong"], text: "趙櫻空與趙綴空同時上陣。每回合第二張牌追加 6 穿甲傷害，趙櫻空與趙綴空各獲得 1 次閃避。", effects: { secondCardDamage: 6, secondCardEvade: ["zhao-yingkong", "zhao-zhuikong"] } },
    { id: "sniper-triangle", name: "遠程三角", members: ["zero", "zhang-heng", "ming-yanwei"], text: "零點、張恆與銘煙薇同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲。", effects: { openingDraw: 1, firstAttackPierce: 1 } },
    { id: "heavy-fire-team", name: "重火力小隊", members: ["zero", "ba-wang", "wang-xia"], text: "零點、霸王與王俠同時上陣。所有攻擊牌傷害 +3，群體攻擊額外 +3。", effects: { attackBonus: 3, damageAllBonus: 3 } },
    { id: "mecha-echo", name: "機甲雙重同步", members: ["luo-gandao", "clone-luo-gandao"], text: "羅甘道與複製體羅甘道同時上陣。開場獲得 1 能量；回合開始全隊獲得 3 護甲但壓力 +2。", effects: { openingEnergy: 1, turnBlockAll: 3, turnStressAll: 2 } },
    { id: "psychic-link-net", name: "精神鏈路網", members: ["zhan-lan", "xiao-honglu", "liu-yu"], text: "詹嵐、蕭宏律與劉鬱同時上陣。開場抽 1 張牌；回合開始全隊壓力 -3。", effects: { openingDraw: 1, turnReduceStressAll: 3 } },
    { id: "probability-preview", name: "概率預演", members: ["nios", "xiao-honglu"], text: "尼奧斯與蕭宏律同時上陣。開場抽 1 張牌；每回合第一張戰術牌額外抽 1 張牌並使所有敵人虛弱 2 點。", effects: { openingDraw: 1, firstTacticDraw: 1, firstTacticWeakAll: 2 } },
    { id: "cultivation-clue", name: "修真線索", members: ["qi-tengyi", "luo-yinglong"], text: "齊騰一與羅應龍同時上陣。開場獲得 1 能量；每回合第一張戰術牌抽 1 張牌。", effects: { openingEnergy: 1, firstTacticDraw: 1 } },
    { id: "ancient-covenant", name: "古文明盟約", members: ["qi-tengyi", "imhotep"], text: "齊騰一與伊莫頓同時上陣。回合開始全隊恢復 2 生命並獲得 2 護甲。", effects: { turnHealAll: 2, turnBlockAll: 2 } },
    { id: "ice-fire-domain", name: "冰火雙域", members: ["gangnir", "luo-yinglong"], text: "崗尼爾與羅應龍同時上陣。回合開始所有敵人虛弱 2 點；攻擊帶狀態的敵人時額外 +4 傷害。", effects: { turnWeakAll: 2, statusExploitBonus: 4 } },
    { id: "devil-law", name: "惡魔隊叢林法則", faction: "demon", count: 3, text: "三名以上惡魔隊角色同時上陣。所有攻擊牌傷害 +3，攻擊帶狀態的敵人額外 +3；回合開始全隊壓力 +2。", effects: { attackBonus: 3, statusExploitBonus: 3, turnStressAll: 2 } },
    { id: "celestial-completion", name: "天神隊補全式", faction: "celestial", count: 3, text: "三名以上天神隊角色同時上陣。開場抽 1 張牌；每回合打出第五張牌時，全隊額外獲得 6 護甲並恢復 4 生命。", effects: { openingDraw: 1, fifthCardBlockAll: 6, fifthCardHealAll: 4 } },
    { id: "protagonist-aura", name: "異界主角光環", faction: "protagonist", count: 3, text: "三名以上傳說主角同時上陣。開場抽 2 張牌；所有攻擊牌傷害 +4；每回合打出第五張牌時，全隊恢復 6 生命。", effects: { openingDraw: 2, attackBonus: 4, fifthCardHealAll: 6 } },
    { id: "yorozuya-three", name: "萬事屋三人組", members: ["gintoki-sakata", "shinpachi-shimura", "kagura-yato"], text: "銀時、新八與神樂同時上陣。開場抽 1 張牌；每回合第二張牌追加 6 點穿甲傷害；回合開始全隊壓力 -1。", effects: { openingDraw: 1, secondCardDamage: 6, turnReduceStressAll: 1 } },
    { id: "yoshiwara-sunrise-line", name: "吉原日輪線", members: ["gintoki-sakata", "kagura-yato", "tsukuyo-hyakka"], text: "銀時、神樂與月詠同時上陣。每回合第一張攻擊牌穿透護甲；回合開始全隊獲得 3 護甲。", effects: { firstAttackPierce: 1, turnBlockAll: 3 } },
    { id: "shinsengumi-breach-team", name: "真選組破門隊", members: ["toshirou-hijikata", "sougo-okita"], anyMembers: ["gintoki-sakata", "kagura-yato"], text: "土方、沖田與銀時或神樂同時上陣。所有攻擊牌傷害 +3；回合開始全隊獲得 3 護甲。", effects: { attackBonus: 3, turnBlockAll: 3 } },
    { id: "joy4-last-stand", name: "攘夷終局線", members: ["gintoki-sakata", "kotaro-katsura", "shinsuke-takasugi"], text: "銀時、桂與高杉同時上陣。首回合能量 +1；所有攻擊牌傷害 +4；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, attackBonus: 4, turnStressAll: 1 } },
    { id: "gintama-faction-chaos", name: "銀魂亂戰同盟", faction: "gintama", count: 3, text: "三名以上銀魂角色同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +3；回合開始全隊壓力 -1。", effects: { openingDraw: 1, attackBonus: 3, turnReduceStressAll: 1 } },
    { id: "devil-hunter-contract", name: "惡魔獵人契約", faction: "devil-hunter", count: 3, text: "三名以上惡魔獵人同時上陣。首回合能量 +1；所有攻擊牌傷害 +3；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, attackBonus: 3, turnStressAll: 1 } },
    { id: "avengers-assemble-core", name: "復仇者集結核心", members: ["tony-stark", "steve-rogers", "thor-odinson", "bruce-banner-hulk", "natasha-romanoff", "clint-barton"], text: "六名復仇者同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +4；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, attackBonus: 4, turnBlockAll: 2 } },
    { id: "science-bros", name: "裝甲與伽瑪演算", members: ["tony-stark", "bruce-banner-hulk"], text: "托尼與班納同時上陣。首回合能量 +1；每回合第一張戰術牌額外抽 1 張。", effects: { openingEnergy: 1, firstTacticDraw: 1 } },
    { id: "shield-and-spy", name: "盾牌與特工線", members: ["steve-rogers", "natasha-romanoff", "clint-barton"], text: "史蒂夫、娜塔莎與克林特同時上陣。每回合第一張攻擊牌穿透護甲；回合開始全隊壓力 -2。", effects: { firstAttackPierce: 1, turnReduceStressAll: 2 } },
    { id: "thunder-and-hulk", name: "雷霆與浩克", members: ["thor-odinson", "bruce-banner-hulk"], text: "索爾與浩克同時上陣。所有攻擊牌傷害 +4；回合開始全隊壓力 +1。", effects: { attackBonus: 4, turnStressAll: 1 } },
    { id: "worlds-finest-truce", name: "世界最佳停戰線", members: ["clark-kent-superman", "bruce-wayne-batman"], text: "超人與蝙蝠俠同時上陣。首回合能量 +1；所有攻擊牌傷害 +4；回合開始全隊壓力 -1。", effects: { openingEnergy: 1, attackBonus: 4, turnReduceStressAll: 1 } },
    { id: "trinity-dawn", name: "正義三巨頭", members: ["clark-kent-superman", "bruce-wayne-batman", "diana-prince-wonder-woman"], text: "超人、蝙蝠俠與神力女超人同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +5；回合開始全隊獲得 3 護甲。", effects: { openingDraw: 1, attackBonus: 5, turnBlockAll: 3 } },
    { id: "jaeger-drift-team", name: "獵人機甲漂移組", faction: "pacific-rim", count: 3, text: "三名以上環太平洋角色同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, firstAttackPierce: 1, turnBlockAll: 2 } },
    { id: "war-rig-convoy", name: "戰爭車逃亡隊", faction: "fury-road", count: 3, text: "三名以上狂怒公路角色同時上陣。首回合能量 +1；回合開始全隊壓力 -2；每回合第 5 張牌為全隊恢復 4 生命。", effects: { openingEnergy: 1, turnReduceStressAll: 2, fifthCardHealAll: 4 } },
    { id: "bsaa-c-virus-taskforce", name: "C病毒全球特遣隊", faction: "re6", count: 3, text: "三名以上生化危機6角色同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲；回合開始全隊恢復 2 生命。", effects: { openingDraw: 1, firstAttackPierce: 1, turnHealAll: 2 } },
    { id: "cross-blood-sun-frontline", name: "血炎與星盾", crossWorld: true, members: ["zheng-zha", "tanjiro-kamado", "steve-rogers"], text: "鄭吒、炭治郎與史蒂夫同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +2；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, attackBonus: 2, turnBlockAll: 2 } },
    { id: "cross-mind-map", name: "精神戰圖", crossWorld: true, members: ["zhan-lan", "armin-arlert", "v-dmc5"], text: "詹嵐、阿爾敏與 V 同時上陣。開場抽 1 張牌；每回合第一張戰術牌額外抽 1 張。", effects: { openingDraw: 1, firstTacticDraw: 1 } },
    { id: "cross-silent-shot", name: "無聲命中線", crossWorld: true, members: ["zero", "clint-barton", "levi-ackerman"], text: "零點、克林特與兵長同時上陣。每回合第一張攻擊牌穿透護甲；群體傷害牌額外 +2 傷害。", effects: { firstAttackPierce: 1, damageAllBonus: 2 } },
    { id: "cross-reckless-breakthrough", name: "莽撞突破口", crossWorld: true, members: ["li-xiaoyi", "naruto-uzumaki", "nero-dmc5"], text: "李蕭毅、鳴人與尼祿同時上陣。首回合能量 +1；每回合第二張牌追加 5 點穿甲傷害。", effects: { openingEnergy: 1, secondCardDamage: 5 } },
    { id: "cross-shield-wall-oath", name: "盾牆誓約", crossWorld: true, members: ["mou-gang", "richard", "diana-prince-wonder-woman"], text: "牟剛、理查德與黛安娜同時上陣。回合開始全隊獲得 4 護甲並恢復 2 生命。", effects: { turnBlockAll: 4, turnHealAll: 2 } },
    { id: "cross-survivor-comedy", name: "活下去的吐槽", crossWorld: true, members: ["li-shuaixi", "gon-freecss", "shinpachi-shimura"], text: "李帥西、小傑與新八同時上陣。開場抽 1 張牌；每回合第 5 張牌額外抽 1 張。", effects: { openingDraw: 1, fifthCardDraw: 1 } },
    { id: "cross-genius-forge", name: "天才鍛造桌", crossWorld: true, members: ["chu-xuan", "tony-stark", "edward-elric"], text: "楚軒、托尼與愛德華同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌並獲得 1 能量。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, firstTacticEnergy: 1 } },
    { id: "cross-shadow-red-scarf", name: "紅影暗殺線", crossWorld: true, members: ["zhao-yingkong", "natasha-romanoff", "mikasa-ackerman"], text: "趙櫻空、娜塔莎與米卡莎同時上陣。每回合第二張牌追加 6 點穿甲傷害；回合開始全隊壓力 -1。", effects: { secondCardDamage: 6, turnReduceStressAll: 1 } },
    { id: "cross-heavy-smash-chaos", name: "重拳亂入", crossWorld: true, members: ["ba-wang", "bruce-banner-hulk", "kagura-yato"], text: "霸王、浩克與神樂同時上陣。所有攻擊牌傷害 +4；回合開始全隊壓力 +1。", effects: { attackBonus: 4, turnStressAll: 1 } },
    { id: "cross-probability-oracle", name: "概率預判室", crossWorld: true, members: ["xiao-honglu", "nios", "bruce-wayne-batman"], text: "蕭宏律、尼奧斯與布魯斯同時上陣。開場抽 1 張牌；每回合第一張戰術牌使所有敵人虛弱 3 點。", effects: { openingDraw: 1, firstTacticWeakAll: 3 } },
    { id: "cross-artifact-truth-lasso", name: "神器真理線", crossWorld: true, members: ["qi-tengyi", "edward-elric", "diana-prince-wonder-woman"], text: "齊騰一、愛德華與黛安娜同時上陣。首回合能量 +1；每回合第一張戰術牌額外抽 1 張。", effects: { openingEnergy: 1, firstTacticDraw: 1 } },
    { id: "cross-long-range-waterline", name: "遠程水線", crossWorld: true, members: ["zhang-heng", "giyu-tomioka", "clint-barton"], text: "張恆、富岡義勇與克林特同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲。", effects: { openingDraw: 1, firstAttackPierce: 1 } },
    { id: "cross-soul-reaper-curse", name: "靈魂與斬魄", crossWorld: true, members: ["ming-yanwei", "ichigo-kurosaki", "lamia"], text: "銘煙薇、黑崎一護與拉米亞同時上陣。所有攻擊牌傷害 +3；攻擊帶有狀態的敵人時傷害 +4。", effects: { attackBonus: 3, statusExploitBonus: 4 } },
    { id: "cross-field-medic-flame", name: "戰地火光", crossWorld: true, members: ["cheng-xiao", "elena", "tanjiro-kamado"], text: "程嘯、艾蓮娜與炭治郎同時上陣。回合開始全隊恢復 3 生命並降低 2 壓力。", effects: { turnHealAll: 3, turnReduceStressAll: 2 } },
    { id: "cross-demolition-style", name: "爆破連段委託", crossWorld: true, members: ["wang-xia", "dante-dmc5", "tony-stark"], text: "王俠、但丁與托尼同時上陣。所有攻擊牌傷害 +3；群體傷害牌額外 +4 傷害。", effects: { attackBonus: 3, damageAllBonus: 4 } },
    { id: "cross-mecha-bat-breaker", name: "機甲夜襲", crossWorld: true, members: ["luo-gandao", "nero-dmc5", "bruce-wayne-batman"], text: "羅甘道、尼祿與布魯斯同時上陣。首回合能量 +1；槍械類裝備傷害提高 25%。", effects: { openingEnergy: 1, firearmMultiplier: 1.25 } },
    { id: "cross-clear-mind-courage", name: "清醒的普通人", crossWorld: true, members: ["liu-yu", "shinpachi-shimura", "armin-arlert"], text: "劉鬱、新八與阿爾敏同時上陣。開場抽 1 張牌；回合開始全隊壓力 -3。", effects: { openingDraw: 1, turnReduceStressAll: 3 } },
    { id: "cross-adaptive-dual-fold", name: "適應與二刀流", crossWorld: true, members: ["lin-juntian", "kirito-kazuto", "sarah"], text: "林俊天、桐人與莎拉同時上陣。首回合能量 +1；每回合第二張牌追加 5 點穿甲傷害。", effects: { openingEnergy: 1, secondCardDamage: 5 } },
    { id: "cross-undead-flame-pact", name: "不死異火契約", crossWorld: true, members: ["imhotep", "xiao-yan", "arot"], text: "伊莫頓、蕭炎與阿羅特同時上陣。所有攻擊牌傷害 +3；回合開始全隊恢復 2 生命。", effects: { attackBonus: 3, turnHealAll: 2 } },
    { id: "cross-dark-mirror-sun", name: "暗鏡太陽拳", crossWorld: true, members: ["clone-zheng-zha", "son-goku", "clark-kent-superman"], text: "複製體鄭吒、孫悟空與克拉克同時上陣。所有攻擊牌傷害 +5；回合開始全隊壓力 +2。", effects: { attackBonus: 5, turnStressAll: 2 } },
    { id: "cross-cold-equation-cave", name: "冷式推演洞窟", crossWorld: true, members: ["clone-chu-xuan", "adam", "bruce-wayne-batman"], text: "複製體楚軒、亞當與布魯斯同時上陣。開場抽 2 張牌；每回合第一張戰術牌費用 -1。", effects: { openingDraw: 2, firstTacticCostReduction: 1 } },
    { id: "cross-execution-speed", name: "處刑速度線", crossWorld: true, members: ["zhao-zhuikong", "sougo-okita", "dante-dmc5"], text: "趙綴空、沖田與但丁同時上陣。所有攻擊牌傷害 +4；每回合第二張牌追加 6 點穿甲傷害。", effects: { attackBonus: 4, secondCardDamage: 6 } },
    { id: "cross-overdrive-rail-armor", name: "暴走磁軌裝甲", crossWorld: true, members: ["clone-luo-gandao", "victor", "tony-stark"], text: "複製體羅甘道、維克多與托尼同時上陣。首回合能量 +1；槍械類裝備傷害提高 25%。", effects: { openingEnergy: 1, firearmMultiplier: 1.25 } },
    { id: "cross-psychic-venom-nine-tails", name: "念毒九尾局", crossWorld: true, members: ["tom", "naya", "naruto-uzumaki"], text: "湯姆、娜雅與鳴人同時上陣。攻擊帶有狀態的敵人時傷害 +6；回合開始所有敵人虛弱 1 點。", effects: { statusExploitBonus: 6, turnWeakAll: 1 } },
    { id: "cross-heaven-thunder-fire", name: "天雷業火劍", crossWorld: true, members: ["luo-yinglong", "thor-odinson", "shiva-gangtian"], text: "羅應龍、索爾與濕婆同時上陣。所有攻擊牌傷害 +4；每回合第一張攻擊牌穿透護甲。", effects: { attackBonus: 4, firstAttackPierce: 1 } },
    { id: "cross-blade-saint-cleanup", name: "斬艦白夜叉", crossWorld: true, members: ["song-tian", "levi-ackerman", "gintoki-sakata"], text: "宋天、兵長與銀時同時上陣。所有攻擊牌傷害 +4；回合開始全隊壓力 -1。", effects: { attackBonus: 4, turnReduceStressAll: 1 } },
    { id: "cross-ice-water-domain", name: "冰水領域", crossWorld: true, members: ["gangnir", "giyu-tomioka", "thor-odinson"], text: "崗尼爾、富岡義勇與索爾同時上陣。回合開始所有敵人虛弱 2 點；全隊獲得 2 護甲。", effects: { turnWeakAll: 2, turnBlockAll: 2 } },
    { id: "cross-gun-duel-spy", name: "雙槍特工線", crossWorld: true, members: ["kevin", "natasha-romanoff", "clint-barton"], text: "凱文、娜塔莎與克林特同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲。", effects: { openingDraw: 1, firstAttackPierce: 1 } },
    { id: "cross-necromancer-moonless", name: "冥府無月", crossWorld: true, members: ["amon", "ichigo-kurosaki", "imhotep"], text: "阿蒙、黑崎一護與伊莫頓同時上陣。攻擊帶有狀態的敵人時傷害 +5；回合開始全隊恢復 2 生命。", effects: { statusExploitBonus: 5, turnHealAll: 2 } },
    { id: "cross-yoshiwara-huntress", name: "吉原獵影", crossWorld: true, members: ["tsukuyo-hyakka", "zhao-yingkong", "mikasa-ackerman"], text: "月詠、趙櫻空與米卡莎同時上陣。每回合第二張牌追加 6 點穿甲傷害；回合開始全隊獲得 2 護甲。", effects: { secondCardDamage: 6, turnBlockAll: 2 } },
    { id: "cross-law-and-mayo", name: "紀律盾線", crossWorld: true, members: ["toshirou-hijikata", "steve-rogers", "richard"], text: "土方、史蒂夫與理查德同時上陣。回合開始全隊獲得 4 護甲；每回合第一張攻擊牌穿透護甲。", effects: { turnBlockAll: 4, firstAttackPierce: 1 } },
    { id: "cross-escape-bomb-plan", name: "逃走爆破案", crossWorld: true, members: ["kotaro-katsura", "wang-xia", "bruce-wayne-batman"], text: "桂、王俠與布魯斯同時上陣。首回合能量 +1；群體傷害牌額外 +4 傷害。", effects: { openingEnergy: 1, damageAllBonus: 4 } },
    { id: "cross-broken-rebel-blade", name: "破局叛逆刃", crossWorld: true, members: ["shinsuke-takasugi", "clone-zheng-zha", "eren-yeager"], text: "高杉、複製體鄭吒與艾連同時上陣。所有攻擊牌傷害 +5；回合開始全隊壓力 +2。", effects: { attackBonus: 5, turnStressAll: 2 } },
    { id: "cross-freedom-breakers", name: "自由破局者", crossWorld: true, members: ["luffy-nika", "gintoki-sakata", "zheng-zha"], text: "路飛、銀時與鄭吒同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +4；每回合第 5 張牌會為全隊恢復 4 生命。", effects: { openingDraw: 1, attackBonus: 4, fifthCardHealAll: 4 } },
    { id: "cross-jaeger-mecha-line", name: "獵人機甲同步線", crossWorld: true, members: ["raleigh-becket", "mako-mori", "luo-gandao"], text: "羅利、真子與羅甘道同時上陣。開場抽 1 張牌；首回合能量 +1；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, openingEnergy: 1, turnBlockAll: 2 } },
    { id: "cross-shatterdome-command", name: "破碎穹頂指揮室", crossWorld: true, members: ["stacker-pentecost", "chu-xuan", "steve-rogers"], text: "潘特考斯特、楚軒與史蒂夫同時上陣。開場抽 1 張牌；每回合第一張戰術牌費用 -1；回合開始全隊壓力 -1。", effects: { openingDraw: 1, firstTacticCostReduction: 1, turnReduceStressAll: 1 } },
    { id: "cross-missile-heavy-frame", name: "導彈重甲火線", crossWorld: true, members: ["herc-hansen", "ba-wang", "tony-stark"], text: "赫克、霸王與托尼同時上陣。所有攻擊牌傷害 +3；群體傷害牌額外 +4 傷害。", effects: { attackBonus: 3, damageAllBonus: 4 } },
    { id: "cross-wasteland-survivors", name: "荒原活命隊", crossWorld: true, members: ["max-rockatansky", "li-shuaixi", "gintoki-sakata"], text: "麥斯、李帥西與銀時同時上陣。開場抽 1 張牌；回合開始全隊壓力 -2；每回合第 5 張牌額外抽 1 張。", effects: { openingDraw: 1, turnReduceStressAll: 2, fifthCardDraw: 1 } },
    { id: "cross-war-rig-shield-wall", name: "戰爭車盾牆", crossWorld: true, members: ["imperator-furiosa", "mou-gang", "diana-prince-wonder-woman"], text: "芙莉歐莎、牟剛與黛安娜同時上陣。回合開始全隊獲得 5 護甲並恢復 2 生命。", effects: { turnBlockAll: 5, turnHealAll: 2 } },
    { id: "cross-witness-overdrive", name: "見證衝鋒線", crossWorld: true, members: ["nux-war-boy", "li-xiaoyi", "nero-dmc5"], text: "納克斯、李蕭毅與尼祿同時上陣。首回合能量 +1；每回合第二張牌追加 6 點穿甲傷害；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, secondCardDamage: 6, turnStressAll: 1 } },
    { id: "cross-redemption-signal", name: "救贖訊號", crossWorld: true, members: ["capable", "elena", "shinpachi-shimura"], text: "卡帕布、艾蓮娜與新八同時上陣。回合開始全隊恢復 3 生命並降低 3 壓力。", effects: { turnHealAll: 3, turnReduceStressAll: 3 } },
    { id: "cross-kennedy-protocol", name: "特勤推演協議", crossWorld: true, members: ["leon-kennedy", "chu-xuan", "bruce-wayne-batman"], text: "里昂、楚軒與布魯斯同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌；每回合第一張攻擊牌穿透護甲。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, firstAttackPierce: 1 } },
    { id: "cross-cathedral-survivors", name: "教堂倖存線", crossWorld: true, members: ["helena-harper", "zhan-lan", "capable"], text: "海蓮娜、詹嵐與卡帕布同時上陣。回合開始全隊恢復 3 生命並降低 3 壓力。", effects: { turnHealAll: 3, turnReduceStressAll: 3 } },
    { id: "cross-bsaa-heavy-fireline", name: "BSAA重火線", crossWorld: true, members: ["chris-redfield", "ba-wang", "tony-stark"], text: "克里斯、霸王與托尼同時上陣。所有攻擊牌傷害 +4；群體傷害牌額外 +4 傷害。", effects: { attackBonus: 4, damageAllBonus: 4 } },
    { id: "cross-sniper-sacrifice", name: "最後狙擊線", crossWorld: true, members: ["piers-nivans", "zero", "clint-barton"], text: "皮爾斯、零點與克林特同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲。", effects: { openingDraw: 1, firstAttackPierce: 1 } },
    { id: "cross-c-virus-bloodline", name: "C病毒血脈破局", crossWorld: true, members: ["jake-muller", "zheng-zha", "clone-zheng-zha"], text: "傑克、鄭吒與複製體鄭吒同時上陣。所有攻擊牌傷害 +5；攻擊帶有狀態的敵人時傷害 +4；回合開始全隊壓力 +2。", effects: { attackBonus: 5, statusExploitBonus: 4, turnStressAll: 2 } },
    { id: "cross-antibody-rescue", name: "抗體救援鏈", crossWorld: true, members: ["sherry-birkin", "cheng-xiao", "elena"], text: "雪莉、程嘯與艾蓮娜同時上陣。回合開始全隊恢復 4 生命並降低 2 壓力。", effects: { turnHealAll: 4, turnReduceStressAll: 2 } },
    { id: "cross-shadow-agent-network", name: "暗線特工網", crossWorld: true, members: ["ada-wong", "zhao-yingkong", "natasha-romanoff"], text: "艾達、趙櫻空與娜塔莎同時上陣。每回合第二張牌追加 7 點穿甲傷害；回合開始全隊壓力 -1。", effects: { secondCardDamage: 7, turnReduceStressAll: 1 } },
    { id: "cross-coop-cover-survivors", name: "合作掩護倖存者", crossWorld: true, members: ["bsaa-agent", "li-shuaixi", "max-rockatansky"], text: "BSAA特工、李帥西與麥斯同時上陣。開場抽 1 張牌；回合開始全隊獲得 3 護甲；每回合第 5 張牌額外抽 1 張。", effects: { openingDraw: 1, turnBlockAll: 3, fifthCardDraw: 1 } },
    { id: "elden-ring-tarnished-oath", name: "交界地賜福誓約", faction: "elden-ring", count: 3, text: "三名以上艾爾登法環角色同時上陣。首回合能量 +1；所有攻擊牌傷害 +5；回合開始全隊壓力 -1。", effects: { openingEnergy: 1, attackBonus: 5, turnReduceStressAll: 1 } },
    { id: "cross-great-rune-calculation", name: "大盧恩演算桌", crossWorld: true, members: ["tarnished-elden-lord", "chu-xuan", "edward-elric"], text: "褪色者、楚軒與愛德華同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌；所有攻擊牌傷害 +2。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, attackBonus: 2 } },
    { id: "cross-kindling-redemption", name: "火種救援線", crossWorld: true, members: ["melina-kindling-maiden", "zhan-lan", "capable"], text: "梅琳娜、詹嵐與卡帕布同時上陣。回合開始全隊恢復 3 生命並降低 4 壓力。", effects: { turnHealAll: 3, turnReduceStressAll: 4 } },
    { id: "cross-dark-moon-oracle", name: "暗月預案", crossWorld: true, members: ["ranni-dark-moon", "xiao-honglu", "bruce-wayne-batman"], text: "菈妮、蕭宏律與布魯斯同時上陣。開場抽 1 張牌；每回合第一張戰術牌使所有敵人虛弱 4 點。", effects: { openingDraw: 1, firstTacticWeakAll: 4 } },
    { id: "cross-half-wolf-cleaver", name: "半狼斬艦線", crossWorld: true, members: ["blaidd-half-wolf", "song-tian", "giyu-tomioka"], text: "布萊澤、宋天與富岡義勇同時上陣。每回合第一張攻擊牌穿透護甲；所有攻擊牌傷害 +3。", effects: { firstAttackPierce: 1, attackBonus: 3 } },
    { id: "cross-scarlet-status-bloom", name: "猩紅狀態花", crossWorld: true, members: ["millicent-valkyrie", "naya", "tanjiro-kamado"], text: "米莉森、娜雅與炭治郎同時上陣。攻擊帶有狀態的敵人時傷害 +7；回合開始所有敵人虛弱 1 點。", effects: { statusExploitBonus: 7, turnWeakAll: 1 } },
    { id: "cross-warrior-jar-shield", name: "戰士壺盾牆", crossWorld: true, members: ["alexander-warrior-jar", "mou-gang", "steve-rogers"], text: "亞歷山大、牟剛與史蒂夫同時上陣。回合開始全隊獲得 5 護甲並恢復 2 生命。", effects: { turnBlockAll: 5, turnHealAll: 2 } },
    { id: "cross-black-knife-shadow", name: "黑刀暗殺線", crossWorld: true, members: ["black-knife-tiche", "zhao-yingkong", "natasha-romanoff"], text: "黑刀狄希、趙櫻空與娜塔莎同時上陣。每回合第二張牌追加 8 點穿甲傷害；回合開始全隊壓力 -1。", effects: { secondCardDamage: 8, turnReduceStressAll: 1 } },
    { id: "cross-stormhawk-thunderfront", name: "風暴鷹雷線", crossWorld: true, members: ["nepheli-loux", "zheng-zha", "thor-odinson"], text: "涅斐麗、鄭吒與索爾同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +4；群體傷害牌額外 +3。", effects: { openingDraw: 1, attackBonus: 4, damageAllBonus: 3 } },
    { id: "jjk-first-years", name: "咒術高專一年級", members: ["yuji-itadori", "megumi-fushiguro", "nobara-kugisaki"], text: "虎杖、伏黑與釘崎同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +3；回合開始全隊獲得 2 護甲。", effects: { openingDraw: 1, attackBonus: 3, turnBlockAll: 2 } },
    { id: "jjk-second-years", name: "咒術高專二年級", members: ["yuta-okkotsu", "maki-zenin", "toge-inumaki", "panda-jjk"], text: "乙骨、真希、狗卷與熊貓同時上陣。開場抽 2 張牌；群體傷害牌額外 +4；回合開始全隊壓力 -2。", effects: { openingDraw: 2, damageAllBonus: 4, turnReduceStressAll: 2 } },
    { id: "jjk-shibuya-overtime", name: "澀谷加班黑閃線", members: ["nanami-kento", "yuji-itadori", "aoi-todo"], text: "七海、虎杖與東堂同時上陣。每回合第二張牌追加 8 點穿甲傷害；所有攻擊牌傷害 +3；回合開始全隊壓力 -1。", effects: { secondCardDamage: 8, attackBonus: 3, turnReduceStressAll: 1 } },
    { id: "jjk-culling-game-court", name: "死滅回游裁決桌", members: ["hakari-kinji", "higuruma-hiromi", "choso"], text: "秤、日車與脹相同時上陣。首回合能量 +1；回合開始全隊恢復 3 生命；攻擊帶有狀態的敵人時傷害 +6。", effects: { openingEnergy: 1, turnHealAll: 3, statusExploitBonus: 6 } },
    { id: "jjk-prison-realm-break", name: "獄門疆破封組", members: ["satoru-gojo", "yuji-itadori", "yuta-okkotsu"], text: "五條悟、虎杖與乙骨同時上陣。開場抽 2 張牌；所有攻擊牌傷害 +8；每回合第一張攻擊牌穿透護甲；回合開始全隊壓力 +2。", effects: { openingDraw: 2, attackBonus: 8, firstAttackPierce: 1, turnStressAll: 2 } },
    { id: "jujutsu-faction-domain", name: "咒術領域連攜", faction: "jujutsu-kaisen", count: 3, text: "三名以上咒術回戰角色同時上陣。開場抽 1 張牌；所有攻擊牌傷害 +4；每回合第一張戰術牌使所有敵人虛弱 3 點。", effects: { openingDraw: 1, attackBonus: 4, firstTacticWeakAll: 3 } },
    { id: "cross-black-flash-frontline", name: "黑閃中洲火線", crossWorld: true, members: ["yuji-itadori", "zheng-zha", "tanjiro-kamado"], text: "虎杖、鄭吒與炭治郎同時上陣。所有攻擊牌傷害 +4；每回合第二張牌追加 6 點穿甲傷害。", effects: { attackBonus: 4, secondCardDamage: 6 } },
    { id: "cross-shadow-court-plan", name: "影法審判推演", crossWorld: true, members: ["megumi-fushiguro", "higuruma-hiromi", "chu-xuan"], text: "伏黑、日車與楚軒同時上陣。開場抽 1 張牌；每回合第一張戰術牌費用 -1 並使所有敵人虛弱 3 點。", effects: { openingDraw: 1, firstTacticCostReduction: 1, firstTacticWeakAll: 3 } },
    { id: "cross-nail-scarf-weaponline", name: "釘咒紅影兵器線", crossWorld: true, members: ["nobara-kugisaki", "maki-zenin", "zhao-yingkong", "mikasa-ackerman"], text: "釘崎、真希、趙櫻空與米卡莎同時上陣。每回合第一張攻擊牌穿透護甲；攻擊帶有狀態的敵人時傷害 +5。", effects: { firstAttackPierce: 1, statusExploitBonus: 5 } },
    { id: "cross-special-grade-medic", name: "特級救援鏈", crossWorld: true, members: ["yuta-okkotsu", "toge-inumaki", "zhan-lan", "elena"], text: "乙骨、狗卷、詹嵐與艾蓮娜同時上陣。開場抽 1 張牌；回合開始全隊恢復 3 生命並降低 3 壓力。", effects: { openingDraw: 1, turnHealAll: 3, turnReduceStressAll: 3 } },
    { id: "cross-panda-heavy-guard", name: "咒骸重盾線", crossWorld: true, members: ["panda-jjk", "ba-wang", "bruce-banner-hulk"], text: "熊貓、霸王與浩克同時上陣。回合開始全隊獲得 5 護甲；所有攻擊牌傷害 +3；回合開始全隊壓力 +1。", effects: { turnBlockAll: 5, attackBonus: 3, turnStressAll: 1 } },
    { id: "cross-shibuya-overtime-agents", name: "澀谷加班特勤線", crossWorld: true, members: ["nanami-kento", "choso", "leon-kennedy"], text: "七海、脹相與里昂同時上陣。每回合第一張攻擊牌穿透護甲；回合開始全隊壓力 -2；攻擊帶狀態敵人時傷害 +4。", effects: { firstAttackPierce: 1, turnReduceStressAll: 2, statusExploitBonus: 4 } },
    { id: "cross-boogie-jackpot-chaos", name: "換位大獎亂戰", crossWorld: true, members: ["aoi-todo", "hakari-kinji", "gintoki-sakata"], text: "東堂、秤與銀時同時上陣。首回合能量 +1；每回合第二張牌追加 7 點穿甲傷害；每回合第 5 張牌恢復全隊 4 生命。", effects: { openingEnergy: 1, secondCardDamage: 7, fifthCardHealAll: 4 } },
    { id: "cross-limitless-sun-break", name: "無下限太陽破局", crossWorld: true, members: ["satoru-gojo", "son-goku", "clark-kent-superman"], text: "五條悟、悟空與超人同時上陣。開場抽 2 張牌；所有攻擊牌傷害 +7；回合開始全隊壓力 +3。", effects: { openingDraw: 2, attackBonus: 7, turnStressAll: 3 } },
    { id: "fma-elric-brothers", name: "艾力克兄弟歸還線", members: ["edward-elric", "alphonse-elric", "van-hohenheim"], text: "愛德華、阿爾馮斯與霍恩海姆同時上陣。開場抽 1 張牌；每回合第一張戰術牌抽 1 張；回合開始全隊恢復 2 生命。", effects: { openingDraw: 1, firstTacticDraw: 1, turnHealAll: 2 } },
    { id: "fma-eastern-command", name: "東方司令部火線", members: ["roy-mustang", "riza-hawkeye", "alphonse-elric"], text: "馬斯坦古、霍克愛與阿爾馮斯同時上陣。每回合第一張攻擊牌穿透護甲並施加燃燒；回合開始全隊獲得 3 護甲。", effects: { firstAttackPierce: 1, firstAttackBurn: 4, turnBlockAll: 3 } },
    { id: "fma-truth-countercircle", name: "真理反制陣", members: ["van-hohenheim", "izumi-curtis", "scar-ishvalan"], text: "霍恩海姆、伊茲米與斯卡同時上陣。所有攻擊牌傷害 +3；攻擊帶有狀態的敵人時傷害 +5；回合開始全隊壓力 -2。", effects: { attackBonus: 3, statusExploitBonus: 5, turnReduceStressAll: 2 } },
    { id: "cross-equivalent-forge", name: "等價鍛造桌", crossWorld: true, members: ["alphonse-elric", "chu-xuan", "edward-elric"], text: "阿爾馮斯、楚軒與愛德華同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌並獲得 1 能量。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, firstTacticEnergy: 1 } },
    { id: "cross-flame-sniper-grid", name: "焰槍狙擊網", crossWorld: true, members: ["roy-mustang", "riza-hawkeye", "zero"], text: "馬斯坦古、霍克愛與零點同時上陣。每回合第一張攻擊牌穿透護甲並燃燒 5 點；所有攻擊牌傷害 +2。", effects: { firstAttackPierce: 1, firstAttackBurn: 5, attackBonus: 2 } },
    { id: "cross-reconstruction-martial-law", name: "重構武鬥戒律", crossWorld: true, members: ["scar-ishvalan", "izumi-curtis", "maki-zenin"], text: "斯卡、伊茲米與真希同時上陣。每回合第二張牌追加 7 點穿甲傷害；攻擊帶有狀態的敵人時傷害 +5。", effects: { secondCardDamage: 7, statusExploitBonus: 5 } },
    { id: "cross-philosopher-sage-circle", name: "賢者地脈推演", crossWorld: true, members: ["van-hohenheim", "qi-tengyi", "ranni-dark-moon"], text: "霍恩海姆、齊騰一與菈妮同時上陣。開場抽 1 張牌；回合開始全隊恢復 3 生命並獲得 3 護甲。", effects: { openingDraw: 1, turnHealAll: 3, turnBlockAll: 3 } }
  ];

  characterSources.push({ id: "genshin-liyue", name: "原神·璃月", description: "岩王帝君、璃月七星、仙眾、南十字與萬民堂共同守住黃金屋和奧賽爾戰線。", heroFileName: "roster-hero-genshin-liyue.webp", memberIds: ["zhongli-morax", "ningguang", "keqing", "ganyu", "xiao-genshin", "beidou", "xiangling"] });
  cardSources.push({ id: "genshin-liyue", name: "原神·璃月", description: "璃月元素反應、仙眾槍法、璇璣屏與七星調度，偏護甲、穿甲、燃燒與抽牌。" });
  equipmentSources.push({ id: "genshin-liyue-equipment", name: "璃月法器", description: "貫虹之槊、群玉閣玉符、仙家符籙與邪眼碎片，支援岩元素防線與黃金屋決戰。" });
  shop.push(
    { id: "shop-genshin-adeptus-spear", kind: "card", itemId: "genshin-adeptus-spear", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-genshin-jade-screen", kind: "card", itemId: "genshin-jade-screen", rewardPointCost: 1800, stock: 2 },
    { id: "shop-genshin-elemental-reaction", kind: "card", itemId: "genshin-elemental-reaction", rewardPointCost: 2200, stock: 2 },
    { id: "shop-genshin-qixing-command", kind: "card", itemId: "genshin-qixing-command", rewardPointCost: 2900, sideStoryCost: 1, stock: 1 },
    { id: "shop-vortex-vanquisher", kind: "equipment", itemId: "vortex-vanquisher", rewardPointCost: 6800, sideStoryCost: 3, stock: 1 },
    { id: "shop-jade-chamber-beacon", kind: "equipment", itemId: "jade-chamber-beacon", rewardPointCost: 5600, sideStoryCost: 2, stock: 1 },
    { id: "shop-adeptus-talisman", kind: "equipment", itemId: "adeptus-talisman", rewardPointCost: 4200, sideStoryCost: 1, stock: 1 },
    { id: "shop-delusion-shard", kind: "equipment", itemId: "delusion-shard", rewardPointCost: 6400, sideStoryCost: 3, stock: 1 }
  );
  economy.scenarioSideStoryRewards["genshin-liyue-childe"] = 13;
  bonds.push(
    { id: "genshin-liyue-qixing-line", name: "璃月七星決斷", members: ["ningguang", "keqing", "ganyu"], text: "凝光、刻晴與甘雨同時上陣。開場抽 2 張牌；回合開始全隊獲得 4 護甲。", effects: { openingDraw: 2, turnBlockAll: 4 } },
    { id: "genshin-adepti-contract", name: "岩契仙眾", members: ["zhongli-morax", "xiao-genshin", "ganyu"], text: "鍾離、魈與甘雨同時上陣。開場護甲 +12；所有攻擊牌傷害 +4；回合開始全隊壓力 -1。", effects: { openingBlockAll: 12, attackBonus: 4, turnReduceStressAll: 1 } },
    { id: "genshin-harbor-fireline", name: "璃月港煙火線", members: ["beidou", "xiangling", "keqing"], text: "北斗、香菱與刻晴同時上陣。第一張攻擊牌燃燒 +5；每回合第二張牌追加 7 點穿甲傷害。", effects: { firstAttackBurn: 5, secondCardDamage: 7 } },
    { id: "cross-contract-calculation", name: "契約演算桌", crossWorld: true, members: ["zhongli-morax", "chu-xuan", "edward-elric"], text: "鍾離、楚軒與愛德華同時上陣。每回合第一張戰術牌費用 -1、抽 1 張牌；回合開始全隊獲得 4 護甲。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, turnBlockAll: 4 } },
    { id: "cross-harbor-sniper-command", name: "港口狙擊調度", crossWorld: true, members: ["ningguang", "zero", "riza-hawkeye"], text: "凝光、零點與莉莎同時上陣。開場抽 1 張牌；每回合第一張攻擊牌穿透護甲並額外造成 4 傷害。", effects: { openingDraw: 1, firstAttackPierce: 1, firstAttackBonus: 4 } },
    { id: "cross-yaksha-black-flash", name: "夜叉黑閃突入", crossWorld: true, members: ["xiao-genshin", "yuji-itadori", "zhao-yingkong"], text: "魈、虎杖與趙櫻空同時上陣。所有攻擊牌傷害 +4；每回合第二張牌追加 8 點穿甲傷害。", effects: { attackBonus: 4, secondCardDamage: 8 } },
    { id: "cross-wok-fire-rescue", name: "鍋巴醫療火線", crossWorld: true, members: ["xiangling", "cheng-xiao", "tanjiro-kamado"], text: "香菱、程嘯與炭治郎同時上陣。第一張攻擊牌燃燒 +6；回合開始全隊恢復 3 生命。", effects: { firstAttackBurn: 6, turnHealAll: 3 } },
    { id: "cross-thunder-harbor-counter", name: "雷港反擊線", crossWorld: true, members: ["beidou", "keqing", "maki-zenin"], text: "北斗、刻晴與真希同時上陣。回合開始前排獲得 6 護甲；每回合第二張攻擊牌額外造成 9 點穿甲傷害。", effects: { turnBlockFront: 6, secondCardDamage: 9 } },
    { id: "cross-frost-sniper-command", name: "霜華狙擊令", crossWorld: true, members: ["ganyu", "zero", "armin-arlert"], text: "甘雨、零點與阿爾敏同時上陣。開場抽 1 張牌；每回合第一張費用 2 以上攻擊牌額外造成 7 傷害。", effects: { openingDraw: 1, firstHeavyAttackBonus: 7 } }
  );

  characterSources.push({ id: "genshin-inazuma", name: "原神·稻妻", description: "雷電影、社奉行、海祇島、浪人、天領奉行與花見坂共同改寫眼狩令與永恆。", heroFileName: "roster-hero-genshin-inazuma.webp", memberIds: ["raiden-ei", "kamisato-ayaka", "yoimiya", "sangonomiya-kokomi", "kaedehara-kazuha", "kujou-sara", "arataki-itto"] });
  cardSources.push({ id: "genshin-inazuma", name: "原神·稻妻", description: "眼狩令、無想一刀、反抗軍戰術與煙火信號，偏穿甲、能量、燃燒、恢復與抽牌。" });
  equipmentSources.push({ id: "genshin-inazuma-equipment", name: "稻妻神器", description: "霧切、飛雷、鳴神御守與神之眼空殼，支援雷元素爆發與一心淨土決戰。" });
  shop.push(
    { id: "shop-genshin-inazuma-iai", kind: "card", itemId: "genshin-inazuma-iai", rewardPointCost: 3100, sideStoryCost: 1, stock: 1 },
    { id: "shop-genshin-inazuma-resistance-plan", kind: "card", itemId: "genshin-inazuma-resistance-plan", rewardPointCost: 2900, sideStoryCost: 1, stock: 1 },
    { id: "shop-genshin-inazuma-firework-signal", kind: "card", itemId: "genshin-inazuma-firework-signal", rewardPointCost: 1900, stock: 2 },
    { id: "shop-genshin-inazuma-vision-echo", kind: "card", itemId: "genshin-inazuma-vision-echo", rewardPointCost: 2100, stock: 2 },
    { id: "shop-mistsplitter-reforged", kind: "equipment", itemId: "mistsplitter-reforged", rewardPointCost: 6800, sideStoryCost: 3, stock: 1 },
    { id: "shop-thundering-pulse", kind: "equipment", itemId: "thundering-pulse", rewardPointCost: 6400, sideStoryCost: 3, stock: 1 },
    { id: "shop-omamori-yae", kind: "equipment", itemId: "omamori-yae", rewardPointCost: 4600, sideStoryCost: 1, stock: 1 },
    { id: "shop-vision-shell", kind: "equipment", itemId: "vision-shell", rewardPointCost: 6000, sideStoryCost: 2, stock: 1 }
  );
  economy.scenarioSideStoryRewards["genshin-inazuma-vision-hunt"] = 14;
  bonds.push(
    { id: "genshin-inazuma-tri-commission", name: "稻妻破局三線", members: ["kamisato-ayaka", "kujou-sara", "sangonomiya-kokomi"], text: "神里綾華、九條裟羅與心海同時上陣。開場抽 2 張牌；回合開始全隊獲得 3 護甲並恢復 2 生命。", effects: { openingDraw: 2, turnBlockAll: 3, turnHealAll: 2 } },
    { id: "genshin-inazuma-wish-flame-wind", name: "願望風火線", members: ["kaedehara-kazuha", "yoimiya", "kamisato-ayaka"], text: "萬葉、宵宮與綾華同時上陣。第一張攻擊牌燃燒 +6；第一張戰術牌使所有敵人虛弱 4 點。", effects: { firstAttackBurn: 6, firstTacticWeakAll: 4 } },
    { id: "genshin-inazuma-oni-eternity", name: "鬼王永恆質問", members: ["raiden-ei", "arataki-itto", "kujou-sara"], text: "雷電影、一斗與裟羅同時上陣。第一回合能量 +1；所有攻擊牌傷害 +4；回合開始前排獲得 5 護甲。", effects: { openingEnergy: 1, attackBonus: 4, turnBlockFront: 5 } },
    { id: "cross-eternity-contract-table", name: "永恆契約桌", crossWorld: true, members: ["raiden-ei", "zhongli-morax", "chu-xuan"], text: "雷電影、鍾離與楚軒同時上陣。第一回合能量 +1；每回合第一張戰術牌費用 -1、抽 1 張牌。", effects: { openingEnergy: 1, firstTacticCostReduction: 1, firstTacticDraw: 1 } },
    { id: "cross-frost-princess-line", name: "霜華白鷺線", crossWorld: true, members: ["kamisato-ayaka", "ganyu", "mikasa-ackerman"], text: "綾華、甘雨與米卡莎同時上陣。第一張費用 2 以上攻擊牌傷害 +8；所有攻擊牌傷害 +2。", effects: { firstHeavyAttackBonus: 8, attackBonus: 2 } },
    { id: "cross-firework-sun-breath", name: "煙火日輪", crossWorld: true, members: ["yoimiya", "xiangling", "tanjiro-kamado"], text: "宵宮、香菱與炭治郎同時上陣。第一張攻擊牌燃燒 +10；攻擊帶狀態敵人時傷害 +4。", effects: { firstAttackBurn: 10, statusExploitBonus: 4 } },
    { id: "cross-watatsumi-mental-link", name: "海祇精神鏈", crossWorld: true, members: ["sangonomiya-kokomi", "zhan-lan", "alphonse-elric"], text: "心海、詹嵐與阿爾馮斯同時上陣。回合開始全隊恢復 4 生命並獲得 4 護甲；開場抽 1 張牌。", effects: { turnHealAll: 4, turnBlockAll: 4, openingDraw: 1 } },
    { id: "cross-kazuha-cutting-wind", name: "風切一線", crossWorld: true, members: ["kaedehara-kazuha", "song-tian", "levi-ackerman"], text: "萬葉、宋天與里維同時上陣。每回合第二張牌追加 9 點穿甲傷害；開場閃避 +1。", effects: { secondCardDamage: 9, openingEvade: 1 } },
    { id: "cross-tengu-sniper-order", name: "天狗狙擊令", crossWorld: true, members: ["kujou-sara", "zero", "riza-hawkeye"], text: "裟羅、零點與霍克愛同時上陣。第一張攻擊牌穿透護甲並額外造成 5 傷害；開場抽 1 張牌。", effects: { firstAttackPierce: 1, firstAttackBonus: 5, openingDraw: 1 } },
    { id: "cross-oni-black-flash", name: "鬼王黑閃", crossWorld: true, members: ["arataki-itto", "yuji-itadori", "alexander-warrior-jar"], text: "一斗、虎杖與壺哥同時上陣。所有攻擊牌傷害 +5；第 5 張牌對所有敵人造成 8 穿甲傷害。", effects: { attackBonus: 5, fifthCardDamageAll: 8 } }
  );

  characterSources.push({ id: "cyberpunk-edgerunners", name: "Cyberpunk: Edgerunners", description: "大衛、露西、蕾貝卡、曼恩小隊與夜城撤離線共同改寫荒坂塔頂的傳奇死亡。", heroFileName: "roster-hero-cyberpunk-edgerunners.webp", memberIds: ["david-martinez", "lucy-kushinada", "rebecca-edgerunners", "maine-edgerunners", "dorio-edgerunners", "kiwi-edgerunners", "falco-edgerunners"] });
  cardSources.push({ id: "cyberpunk-edgerunners", name: "Cyberpunk: Edgerunners", description: "沙德威斯坦、智能槍、黑冰入侵與小隊火力掩護，偏開場能量、穿甲、虛弱與壓力代價。" });
  equipmentSources.push({ id: "cyberpunk-equipment", name: "夜城義體", description: "軍用級沙德威斯坦、單分子線纜、GUTS霰彈槍與賽博骨架，強化開場超頻與重火力。" });
  shop.push(
    { id: "shop-edgerunners-sandevistan-slash", kind: "card", itemId: "edgerunners-sandevistan-slash", rewardPointCost: 3200, sideStoryCost: 1, stock: 1 },
    { id: "shop-edgerunners-smartgun-barrage", kind: "card", itemId: "edgerunners-smartgun-barrage", rewardPointCost: 2000, stock: 2 },
    { id: "shop-edgerunners-icebath-breach", kind: "card", itemId: "edgerunners-icebath-breach", rewardPointCost: 3000, sideStoryCost: 1, stock: 1 },
    { id: "shop-edgerunners-crew-cover", kind: "card", itemId: "edgerunners-crew-cover", rewardPointCost: 2100, stock: 2 },
    { id: "shop-military-grade-sandevistan", kind: "equipment", itemId: "military-grade-sandevistan", rewardPointCost: 7000, sideStoryCost: 3, stock: 1 },
    { id: "shop-monowire-spool", kind: "equipment", itemId: "monowire-spool", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-guts-shotgun", kind: "equipment", itemId: "guts-shotgun", rewardPointCost: 6400, sideStoryCost: 3, stock: 1 },
    { id: "shop-cyberskeleton-frame", kind: "equipment", itemId: "cyberskeleton-frame", rewardPointCost: 7200, sideStoryCost: 3, stock: 1 }
  );
  economy.scenarioSideStoryRewards["cyberpunk-edgerunners-night-city"] = 15;
  bonds.push(
    { id: "edgerunners-moon-route", name: "月面逃亡線", members: ["david-martinez", "lucy-kushinada", "falco-edgerunners"], text: "大衛、露西與法爾科同時上陣。第一回合能量 +1；開場抽 1 張牌；回合開始全隊壓力 -1。", effects: { openingEnergy: 1, openingDraw: 1, turnReduceStressAll: 1 } },
    { id: "edgerunners-heavy-fireteam", name: "夜城重火力小隊", members: ["rebecca-edgerunners", "maine-edgerunners", "dorio-edgerunners"], text: "蕾貝卡、曼恩與朵莉歐同時上陣。所有攻擊牌傷害 +4；回合開始全隊獲得 4 護甲。", effects: { attackBonus: 4, turnBlockAll: 4 } },
    { id: "edgerunners-blackice-team", name: "黑冰撤離網", members: ["lucy-kushinada", "kiwi-edgerunners", "falco-edgerunners"], text: "露西、琦薇與法爾科同時上陣。第一張戰術牌使所有敵人虛弱 5 點；開場抽 2 張牌。", effects: { firstTacticWeakAll: 5, openingDraw: 2 } },
    { id: "cross-sandevistan-gene-lock", name: "沙德威斯坦基因鎖", crossWorld: true, members: ["david-martinez", "zheng-zha", "nero-dmc5"], text: "大衛、鄭吒與尼祿同時上陣。第一回合能量 +1；所有攻擊牌傷害 +4；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, attackBonus: 4, turnStressAll: 1 } },
    { id: "cross-moonwire-command", name: "月線戰術桌", crossWorld: true, members: ["lucy-kushinada", "chu-xuan", "ranni-dark-moon"], text: "露西、楚軒與菈妮同時上陣。第一張戰術牌費用 -1、抽 1 張牌，並使所有敵人虛弱 4 點。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, firstTacticWeakAll: 4 } },
    { id: "cross-rebecca-bullet-storm", name: "蕾貝卡彈幕狂線", crossWorld: true, members: ["rebecca-edgerunners", "zero", "natasha-romanoff"], text: "蕾貝卡、零點與娜塔莎同時上陣。每回合第一張攻擊牌穿透護甲；攻擊牌傷害 +3。", effects: { firstAttackPierce: 1, attackBonus: 3 } },
    { id: "cross-heavy-chrome-front", name: "重鉻前排防線", crossWorld: true, members: ["maine-edgerunners", "dorio-edgerunners", "mou-gang"], text: "曼恩、朵莉歐與牟剛同時上陣。回合開始前排獲得 8 護甲；所有防護牌額外 +4 護甲。", effects: { turnBlockFront: 8, guardBonus: 4 } },
    { id: "cross-kiwi-cold-protocol", name: "冷接口反追蹤", crossWorld: true, members: ["kiwi-edgerunners", "ada-wong", "qi-tengyi"], text: "琦薇、艾達與齊騰一同時上陣。開場抽 1 張牌；攻擊帶狀態敵人時傷害 +6。", effects: { openingDraw: 1, statusExploitBonus: 6 } },
    { id: "cross-falco-getaway-road", name: "撤離車荒原路", crossWorld: true, members: ["falco-edgerunners", "max-rockatansky", "imperator-furiosa"], text: "法爾科、麥斯與芙莉歐莎同時上陣。開場全隊獲得 10 護甲與 1 次閃避。", effects: { openingBlockAll: 10, openingEvade: 1 } }
  );

  characterSources.push({ id: "nioh", name: "仁王", description: "威廉、半藏、阿勝、立花家、福與彌助沿著精華、守護靈與常世裂縫追進安土城。", heroFileName: "roster-hero-nioh.webp", memberIds: ["william-adams-nioh", "hattori-hanzo-nioh", "okatsu-nioh", "tachibana-ginchiyo", "tachibana-muneshige", "fuku-nioh", "yasuke-nioh"] });
  cardSources.push({ id: "nioh", name: "仁王", description: "九十九武器、陰陽術、忍術、雷切居合與黑武士護陣，偏穿甲、虛弱、開場能量與壓力代價。" });
  equipmentSources.push({ id: "nioh-equipment", name: "戰國神器", description: "雷切、伊賀鎖鎌、陰陽符匣與守護靈護符，強化開場抽牌、穿甲與九十九武器節奏。" });
  shop.push(
    { id: "shop-nioh-living-weapon-flare", kind: "card", itemId: "nioh-living-weapon-flare", rewardPointCost: 3300, sideStoryCost: 1, stock: 1 },
    { id: "shop-nioh-onmyo-slow-talisman", kind: "card", itemId: "nioh-onmyo-slow-talisman", rewardPointCost: 2800, sideStoryCost: 1, stock: 1 },
    { id: "shop-nioh-ninja-kunai-storm", kind: "card", itemId: "nioh-ninja-kunai-storm", rewardPointCost: 1900, stock: 2 },
    { id: "shop-nioh-guardian-spirit-ward", kind: "card", itemId: "nioh-guardian-spirit-ward", rewardPointCost: 2300, stock: 2 },
    { id: "shop-raikiri-katana", kind: "equipment", itemId: "raikiri-katana", rewardPointCost: 6900, sideStoryCost: 3, stock: 1 },
    { id: "shop-kusarigama-chainblade", kind: "equipment", itemId: "kusarigama-chainblade", rewardPointCost: 5200, sideStoryCost: 2, stock: 1 },
    { id: "shop-onmyo-talisman-case", kind: "equipment", itemId: "onmyo-talisman-case", rewardPointCost: 4700, sideStoryCost: 1, stock: 1 },
    { id: "shop-guardian-spirit-amulet", kind: "equipment", itemId: "guardian-spirit-amulet", rewardPointCost: 7200, sideStoryCost: 3, stock: 1 }
  );
  economy.scenarioSideStoryRewards["nioh-yokai-sengoku"] = 16;
  bonds.push(
    { id: "nioh-guardian-spirit-line", name: "守護靈救援線", members: ["william-adams-nioh", "hattori-hanzo-nioh", "fuku-nioh"], text: "威廉、半藏與福同時上陣。第一回合能量 +1；第一張戰術牌費用 -1；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, firstTacticCostReduction: 1, turnStressAll: 1 } },
    { id: "nioh-tachibana-thunderline", name: "立花雷犬戰線", members: ["tachibana-ginchiyo", "tachibana-muneshige", "okatsu-nioh"], text: "誾千代、宗茂與阿勝同時上陣。每回合第一張攻擊牌穿透護甲；第二張牌追加 8 點穿甲傷害。", effects: { firstAttackPierce: 1, secondCardDamage: 8 } },
    { id: "nioh-obsidian-front", name: "黑武士城門線", members: ["yasuke-nioh", "hattori-hanzo-nioh", "tachibana-ginchiyo"], text: "彌助、半藏與誾千代同時上陣。開場全隊獲得 12 護甲；回合開始前排獲得 6 護甲。", effects: { openingBlockAll: 12, turnBlockFront: 6 } },
    { id: "cross-living-weapon-gene-lock", name: "九十九基因鎖", crossWorld: true, members: ["william-adams-nioh", "zheng-zha", "dante-dmc5"], text: "威廉、鄭吒與但丁同時上陣。第一回合能量 +1；所有攻擊牌傷害 +5；回合開始全隊壓力 +1。", effects: { openingEnergy: 1, attackBonus: 5, turnStressAll: 1 } },
    { id: "cross-iga-shadow-step", name: "伊賀暗殺步", crossWorld: true, members: ["hattori-hanzo-nioh", "zhao-yingkong", "kiwi-edgerunners"], text: "半藏、趙櫻空與琦薇同時上陣。開場抽 1 張牌；第二張牌追加 7 點穿甲傷害；攻擊帶狀態敵人時傷害 +4。", effects: { openingDraw: 1, secondCardDamage: 7, statusExploitBonus: 4 } },
    { id: "cross-okatsu-moonwire-infiltration", name: "月線密探潛入", crossWorld: true, members: ["okatsu-nioh", "ada-wong", "lucy-kushinada"], text: "阿勝、艾達與露西同時上陣。第一張戰術牌抽 1 張牌並使所有敵人虛弱 4 點；開場閃避 +1。", effects: { firstTacticDraw: 1, firstTacticWeakAll: 4, openingEvade: 1 } },
    { id: "cross-raikiri-thunder-command", name: "雷切鳴神指揮", crossWorld: true, members: ["tachibana-ginchiyo", "tachibana-muneshige", "thor-odinson", "raiden-ei"], text: "誾千代、宗茂、索爾與雷電影同時上陣。第一張攻擊牌穿透護甲並燃燒 +6；所有攻擊牌傷害 +3。", effects: { firstAttackPierce: 1, firstAttackBurn: 6, attackBonus: 3 } },
    { id: "cross-onmyo-truth-seal", name: "陰陽真理封印", crossWorld: true, members: ["fuku-nioh", "edward-elric", "ranni-dark-moon"], text: "福、愛德華與菈妮同時上陣。第一張戰術牌費用 -1、抽 1 張牌；回合開始全隊獲得 3 護甲。", effects: { firstTacticCostReduction: 1, firstTacticDraw: 1, turnBlockAll: 3 } },
    { id: "cross-obsidian-shield-wall", name: "黑曜重甲盾牆", crossWorld: true, members: ["yasuke-nioh", "mou-gang", "steve-rogers"], text: "彌助、牟剛與史蒂夫同時上陣。開場全隊獲得 14 護甲；所有防護牌額外 +5 護甲。", effects: { openingBlockAll: 14, guardBonus: 5 } }
  );

  global.MainGodData = {
    characters,
    cards,
    equipment,
    enemies,
    encounters,
    scenarios,
    scenarioEventRoutes,
    eventBranchPool,
    legendaryRecruitmentPool,
    shop,
    playerProfessions,
    playerPersonalities,
    customStats,
    playerProfessionStats,
    customTags,
    customMutations,
    characterSources,
    cardSources,
    equipmentSources,
    permanentUpgrades,
    economy,
    bloodlines,
    bonds,
    starterDeck: ["combat-knife", "combat-knife", "combat-knife", "combat-knife", "guard-stance", "guard-stance", "guard-stance", "adrenaline-rush"]
  };
})(globalThis);
