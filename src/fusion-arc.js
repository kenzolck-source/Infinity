(function (global) {
  "use strict";
  const main = "zheng-zha", link = "zhan-lan", blade = "zhao-yingkong";
  const tactician = "chu-xuan", analyst = "xiao-honglu", sapper = "wang-xia";
  const eagle = "infinite-desert-eagle", cell = "tactical-battery", ring = "na-ring";
  const teams = ["血債","共生","鏡界","時隙"];

  function recipe(id,name,mentorId,mutationId,gearType,hint,text,hooks) {
    const index = Number(id) - 1;
    return {id,name,mentorId,mutationId,gearType,hint,text,
      family:teams[Math.floor(index / 10)],secret:index % 10 >= 8,...hooks};
  }

  // Keep original deployment order on ties, and only keep ids across turns.
  const most = (list,key) => list.reduce((best,p) => !best || p[key] > best[key] ? p : best,null);
  const strongest = x => most(x.allies,"hp");
  const ally = (x,id) => x.allies.find(p => p.id === id);
  const total = (x,key) => x.allies.reduce((n,p) => n + p[key],0);
  const restored = x => Math.max(0,total(x,"hp") - x.before.hp);
  const playable = (x,item) => {
    const card = x.def(item);
    return card && !card.unplayable && (!item.ownerId || ally(x,item.ownerId));
  };

  global.MainGodFusion.register([
    // 血債
    recipe("001","燃命拳",main,"blood-virus-core","flame-alchemy-gloves",
      "拳頭借的是別人的命。出拳前，先留一張支援牌。",
      "本回合首次攻擊後，生命最高者若能付 8 血，追加 18 穿甲。再出支援牌為他回復 12 生命。",{
        play(x) {
          if (x.age) return;
          if (x.card.type === "attack" && x.once("strike")) {
            const p = strongest(x);
            if (p && x.payHp(8,p)) {
              x.m.donor = p.id;
              x.hit(18,x.target,true);
              x.say(p.name + " 借出 8 生命，支援牌可還命");
            }
          } else if (x.m.donor && x.card.type === "support") {
            const p = ally(x,x.m.donor);
            delete x.m.donor;
            if (p) { x.heal(12,p); x.say("還你這一拳，" + p.name); }
          }
        },
        status:x => !x.age && x.m.donor ? "支援還命" : ""
      }),
    recipe("002","破鎖臨界",main,"super-gamma-warform",cell,
      "先看隊友血線。跨過一半，就是另一種活法。",
      "若有人只剩半血或以下，本回合下兩張攻擊免費，但每張令全隊壓力 +6。否則最低血者獲 16 護甲，抽 1。",{
        cast(x) {
          if (!x.low) return;
          if (x.low.hp * 2 <= x.low.maxHp) {
            x.m.free = 2;
            x.say("解鎖，兩次免費攻擊");
          } else {
            x.block(16,x.low);
            x.draw();
            x.say("未過臨界，保住傷員");
          }
        },
        cost:(x,n) => !x.age && x.m.free && x.card.type === "attack" ? 0 : n,
        play(x) {
          if (!x.age && x.m.free && x.card.type === "attack") {
            x.m.free--;
            x.stress(6);
            x.say("基因鎖反噬，全隊壓力 +6");
          }
        },
        status:x => !x.age && x.m.free ? "免費攻擊 ×" + x.m.free : ""
      }),
    recipe("003","噩夢轉接",link,"blood-virus-core",cell,
      "接起最痛苦的聲音。用支援掛線，別讓戰術頻道串音。",
      "替壓力最高者卸下最多 30 壓力，每滿 5 令目標虛弱 1。下一張戰術牌會把卸下的壓力轉給最低壓力者，先出支援可取消。",{
        demo:x => x.stress(48,strongest(x)),
        cast(x) {
          const p = most(x.allies,"stress");
          x.m.echo = Math.min(30,p?.stress || 0);
          if (!x.m.echo) return;
          x.stress(-x.m.echo,p);
          x.status("weak",Math.floor(x.m.echo/5));
          x.say("頻道內仍有 " + x.m.echo + " 壓力");
        },
        play(x) {
          if (!x.m.echo || !["support","tactic"].includes(x.card.type)) return;
          const p = [...x.allies].sort((a,b)=>a.stress-b.stress)[0];
          if (x.card.type === "tactic" && p) {
            x.stress(x.m.echo,p);
            x.say(p.name + " 接到噩夢");
          } else x.say("心靈鎖鏈切斷");
          x.m.echo = 0;
        },
        status:x => x.m.echo ? "待轉接 " + x.m.echo : ""
      }),
    recipe("004","心跳引信",sapper,"black-sun-breath","incendiary-magazine",
      "把引信接上脈搏。越緊張，離起爆越近。",
      "鎖定壓力最高者。本回合接下來 3 張牌各使他壓力 +7，首次達 60 即停止，替他減壓 30 並對全敵造成 23 傷害。",{
        demo:x => x.stress(58,strongest(x)),
        cast(x) {
          x.m.fuse = most(x.allies,"stress")?.id;
          if (x.m.fuse) x.say(ally(x,x.m.fuse).name + " 接上引信");
        },
        play(x) {
          const p = ally(x,x.m.fuse);
          if (!p || x.age || x.count > 3) return;
          x.stress(7,p);
          if (p.stress >= 60) {
            delete x.m.fuse;
            x.stress(-30,p);
            x.aoe(23);
            x.say("引信起爆，脈搏恢復");
          }
        },
        status:x => !x.age && x.count < 3 && ally(x,x.m.fuse) ? "引信 " + ally(x,x.m.fuse).stress + "/60" : ""
      }),
    recipe("005","剜影",blade,"assassin-spider-read","gauss-pistol",
      "影子能替人躲刀，也能把舊傷還回去。",
      "最低血者若能付 4 血，獲 1 閃避。本回合下一次攻擊後，消耗他 1 閃避，追加等同其已失生命的穿甲，最多 28。",{
        cast(x) {
          if (x.low && x.payHp(4,x.low)) {
            x.m.shadow = x.low.id;
            x.evade(1,x.low);
            x.say(x.low.name + " 留下一道影子");
          }
        },
        play(x) {
          if (x.age || x.card.type !== "attack" || !x.m.shadow) return;
          const p = ally(x,x.m.shadow);
          delete x.m.shadow;
          if (!p?.evade) return;
          x.evade(-1,p);
          x.hit(Math.min(28,p.maxHp-p.hp),x.target,true);
          x.say("消耗閃避，影子反刺");
        },
        status:x => !x.age && x.m.shadow ? "可剜影" : ""
      }),
    recipe("006","彼岸移植",link,"scarlet-symbiote","medical-nanites",
      "傷口每合上一寸，敵人的肺裡就多開一朵花。",
      "本回合後續出牌令全隊生命總和淨增加時，對目標施加等量中毒，並使全隊壓力 +5。累計施毒 24 即止。",{
        play(x) {
          if (x.age || !x.target) return;
          const n = Math.min(24-(x.m.pollen || 0),restored(x));
          if (n <= 0) return;
          x.m.pollen = (x.m.pollen || 0)+n;
          x.status("poison",n);
          x.stress(5);
          x.say("傷口開花，中毒 +" + n);
        },
        status:x => !x.age ? "移植 " + (x.m.pollen || 0) + "/24" : ""
      }),
    recipe("007","沸血過載",main,"black-sun-breath",eagle,
      "活人都能供電。回合結束前，把借來的力氣花光。",
      "每名能付 4 血的隊員付血，換 1 能量。本回合結束時每剩 1 能量，全隊壓力 +6，最多 +24。",{
        cast(x) {
          const n = x.allies.filter(p=>x.payHp(4,p)).length;
          x.energy(n);
          x.say("全隊供能 +" + n);
        },
        end(x) {
          if (x.age || !x.s.energy) return;
          const n = Math.min(24,x.s.energy*6);
          x.stress(n);
          x.say("殘熱回流，壓力 +" + n);
        },
        status:x => !x.age ? "殘熱 +" + Math.min(24,x.s.energy*6) : ""
      }),
    recipe("008","恐懼守恆",tactician,"dragon-vein-alchemy",ring,
      "把所有人的恐懼倒進同一個量杯，記住原本的刻度。",
      "平均分攤全隊現有壓力，餘數依隊序分配。每轉移滿 8 點獲 1 共鳴，最多 3。",{
        demo:x => x.stress(43,strongest(x)),
        cast(x) {
          const sum = total(x,"stress"), count = x.allies.length;
          if (!count) return;
          let moved = 0;
          x.allies.forEach((p,i)=>{
            const delta = Math.floor(sum/count) + Number(i < sum%count) - p.stress;
            moved += Math.max(0,delta);
            x.stress(delta,p);
          });
          x.resonance(Math.min(3,Math.floor(moved/8)));
          x.say("重新分配了 " + moved + " 壓力");
        }
      }),
    recipe("009","無限子彈，有限壽命",main,"blood-virus-core",eagle,
      "吸血鬼的沙鷹不缺子彈。能量歸零後，再看看手上的匕首。",
      "本回合能量為 0 且有人生命高於 7 時，下一張有標價的攻擊免費一次。生命最高者付 7 血。若為軍用匕首，再追加 17 穿甲。",{
        cost:(x,n) => !x.age && !x.m.spent && x.s.energy === 0 && strongest(x)?.hp > 7 &&
          x.card.type === "attack" && x.card.cost > 0 ? 0 : n,
        play(x) {
          if (x.age || x.m.spent || x.before.energy || x.card.type !== "attack" || !x.card.cost) return;
          x.m.spent = true;
          const p = strongest(x);
          if (!p || !x.payHp(7,p)) return;
          if (x.card.id === "combat-knife") {
            x.hit(17,x.target,true);
            x.say("沙鷹吐出一把匕首。主神拒絕保修。");
          } else x.say("已從 " + p.name + " 的壽命扣款");
        },
        status:x => !x.age && !x.m.spent && strongest(x)?.hp > 7 ? "零能量可透支" : ""
      }),
    recipe("010","蘋果只咬一口",tactician,"blood-virus-core","medical-nanites",
      "他聽不見痛。讓奈米機群在下一張牌把那一口補好，問他甜不甜。",
      "最低血者若能付 1 血，壓力歸零。下一張牌令全隊生命總和淨增加則抽 2，否則他的壓力回到原值。",{
        demo:x => x.stress(32),
        cast(x) {
          const p = x.low;
          if (!p || !x.payHp(1,p)) return;
          x.m.patient = p.id;
          x.m.stress = p.stress;
          x.stress(-p.stress,p);
          x.say(p.name + " 咬了一口蘋果");
        },
        play(x) {
          if (x.count !== 1 || !x.m.patient) return;
          const p = ally(x,x.m.patient);
          if (restored(x)) {
            x.draw(2);
            x.say("「甜的。」記錄了第一次味覺反應。");
          } else if (p) {
            x.stress(x.m.stress-p.stress,p);
            x.say("實驗終止，壓力復原");
          }
        },
        status:x => !x.count && x.m.patient ? "下一張需回血" : ""
      }),

    // 共生
    recipe("011","心脈分診",link,"dragon-vein-alchemy","jade-amulet",
      "安全的人也能救人。先補好全隊護甲，再用支援啟動分診。",
      "本回合首張支援牌後，每人交出最多 4 護甲。每點換 2 治療，依生命比例從低到高逐人補滿，餘量轉給下一人。",{
        demo:x => x.payHp(14,strongest(x)),
        play(x) {
          if (x.age || x.card.type !== "support" || !x.once("triage")) return;
          let pool = -2*x.block(-4), healed = 0;
          const line = x.allies.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
          for (const p of line) {
            if (!pool) break;
            const n = x.heal(pool,p);
            pool -= n;
            healed += n;
          }
          x.say("分診完畢，回復 " + healed + " 生命");
        }
      }),
    recipe("012","心跳接力",link,"spider-qi-step",eagle,
      "由傷員前一位隊員打出專屬。訊號繞完一圈，就能聽見自己的心跳。",
      "後續首張專屬的持有人獲 1 閃避。此後每張非專屬牌依隊序傳棒，接棒者回復 8 生命。傳回首人再獲 2 能量，限一圈。",{
        play(x) {
          if (x.card.category === "signature") {
            const p = ally(x,x.item.ownerId);
            if (!p || x.m.lap) return;
            const ids = x.allies.map(a=>a.id);
            const next = ids.indexOf(p.id)+1;
            x.m.lap = ids.slice(next).concat(ids.slice(0,next));
            x.evade(1,p);
            x.say(p.name + " 發出訊號");
          } else if (x.m.lap?.length) {
            x.m.lap = x.m.lap.filter((id,i,order)=>i===order.length-1 || ally(x,id));
            const p = ally(x,x.m.lap.shift());
            if (!p) return;
            x.heal(8,p);
            if (x.m.lap.length) x.say(p.name + " 接棒");
            else {
              x.energy(2);
              x.say("訊號回來了，能量 +2");
            }
          }
        },
        status:x => x.m.lap?.length ? "接力餘 " + x.m.lap.length + " 棒" : ""
      }),
    recipe("013","一脈兩心",main,"daywalker-symbiote","medical-nanites",
      "把最重的傷分一半給最健康的人。等到血線拉開才出手。",
      "生命比例最高者捐血給最低者，補至兩人生命比例追平或相差不足 1 血。最多捐 18，捐血者至少留 1 血。",{
        cast(x) {
          const low = x.low, high = x.allies.sort((a,b)=>b.hp/b.maxHp-a.hp/a.maxHp)[0];
          if (!high || low === high) return;
          const n = Math.min(18,high.hp-1,Math.floor(
            (high.hp*low.maxHp-low.hp*high.maxHp)/(low.maxHp+high.maxHp)));
          if (n > 0 && x.payHp(n,high)) {
            x.heal(n,low);
            x.say(high.name + " 把 " + n + " 生命輸給 " + low.name);
          }
        }
      }),
    recipe("014","火力授權",tactician,"spider-sharingan-web",cell,
      "誰先出專屬，其他人就替他開火。先讓每個人都有護甲。",
      "後續首張專屬牌結算時，除出牌者外，每名護甲至少 2 的隊員支付 2 護甲，各追加 6 穿甲。",{
        play(x) {
          if (x.card.category !== "signature" || !x.once("assist")) return;
          let shots = 0;
          for (const p of x.allies) {
            if (!x.target || p.id === x.item.ownerId || p.block < 2) continue;
            x.block(-2,p);
            x.hit(6,x.target,true);
            shots++;
          }
          x.say("交叉支援 " + shots + " 發");
        }
      }),
    recipe("015","三人爆破班",sapper,"jaeger-super-serum","gauss-pistol",
      "一個看路，一個接線，最後一個起爆。專屬牌獨立計算。",
      "本回合每打出一種新牌型，依隊序讓下一人獲 8 護甲。集齊 3 人引爆，全敵受 20 傷害。專屬自成一型。",{
        cast:x => { x.m.types = []; },
        play(x) {
          if (x.age || x.m.types.length >= 3) return;
          const kind = x.card.category === "signature" ? "signature" : x.card.type;
          const p = x.allies[x.m.types.length];
          if (!p || x.m.types.includes(kind)) return;
          x.m.types.push(kind);
          x.block(8,p);
          if (x.m.types.length === 3) {
            x.aoe(20);
            x.say("三人就位，起爆");
          } else x.say(p.name + " 已就位");
        },
        status:x => !x.age && x.m.types.length < 3 ? "爆破班 " + x.m.types.length + "/3" : ""
      }),
    recipe("016","影子交班",blade,"spider-qi-step","phase-cloak",
      "看敵人的刀會落在哪裡。沒用掉的閃避能交到刺客手上。",
      "最低血者獲 1 閃避。敵方回合後若他仍有閃避，收回 1，下回合首張攻擊免費。",{
        cast(x) {
          const p = x.low;
          if (!p) return;
          x.evade(1,p);
          x.m.guard = p.id;
          x.say("影子守在 " + p.name + " 身後");
        },
        afterEnemy(x) {
          const p = ally(x,x.m.guard);
          if (x.age || !p?.evade) return;
          x.evade(-1,p);
          x.m.free = true;
          x.say("影子回來了，下回合可偷襲");
        },
        cost:(x,n) => x.age === 1 && x.m.free && x.card.type === "attack" ? 0 : n,
        play(x) {
          if (x.age === 1 && x.card.type === "attack") x.m.free = false;
        },
        status:x => x.age === 1 && x.m.free ? "偷襲免費" : ""
      }),
    recipe("017","活口證言",analyst,"nika-observation",ring,
      "先替傷員套好護甲。他能完整說完口供，就省下一整輪推理。",
      "記下最低血者的生命。下回合開始若沒減，讓全敵跳過連續的攻擊與橫掃意圖，只有攻勢者改虛弱 8。若證人負傷仍在，補回差額。",{
        cast(x) {
          const p = x.low;
          if (!p) return;
          x.m.witness = p.id;
          x.m.lastHp = p.hp;
          x.say("證人 " + p.name + "，生命 " + p.hp);
        },
        start(x) {
          const p = ally(x,x.m.witness);
          if (x.age !== 1 || !p) return;
          if (p.hp < x.m.lastHp) {
            x.heal(x.m.lastHp-p.hp,p);
            x.say("口供中斷，先止血");
          } else {
            for (const e of x.enemies) {
              let steps = 0;
              while (steps < e.intents.length && ["attack","cleave"].includes(x.intent(e).kind)) {
                x.shift(1,e);
                steps++;
              }
              if (steps === e.intents.length) x.status("weak",8,e);
            }
            x.say("口供完整，已推算出敵方攻勢的空檔");
          }
        }
      }),
    recipe("018","回聲點名",link,"watatsumi-qi-command","jade-amulet",
      "先打出專屬牌再結束回合。沒來得及應聲的位置，留給傷員。",
      "本回合結束棄手前，從棄牌堆找最近兩名不同隊員的專屬牌各 1 張回手並保留。每少找 1 張，最低血者獲 1 閃避。",{
        end(x) {
          if (x.age) return;
          const owners = new Set();
          for (const card of [...x.s.discardPile].reverse()) {
            if (!card.ownerId || owners.has(card.ownerId) || x.def(card)?.category !== "signature") continue;
            if (!x.recall(card)) continue;
            x.retain(card);
            owners.add(card.ownerId);
            if (owners.size === 2) break;
          }
          if (owners.size < 2 && x.low) x.evade(2-owners.size,x.low);
          x.say("點名完畢，帶回 " + owners.size + " 張專屬牌");
        }
      }),
    recipe("019","二十七號，請回答",tactician,"jaeger-super-serum",eagle,
      "商船通話器有四十六個鍵，只有一個塗紅。讓戰士和支援員用各自的絕招接通它。",
      "後續各打出 1 張攻擊型和支援型專屬牌時，在場每人回復已失生命的 27%（向上取整），目標虛弱 27。限一次。",{
        play(x) {
          if (x.m.connected || x.card.category !== "signature" || !["attack","support"].includes(x.card.type)) return;
          x.m[x.card.type] = true;
          if (x.m.attack && x.m.support) {
            x.m.connected = true;
            for (const p of x.allies) x.heal(Math.ceil((p.maxHp-p.hp)*27/100),p);
            x.status("weak",27);
            x.say("「這裡是二十七號控制室。」");
          }
        },
        status:x => x.m.connected ? "" : x.m.attack ? "待支援專屬" : x.m.support ? "待攻擊專屬" : "紅鍵待接通"
      }),
    recipe("020","一根也不能少",analyst,"dragon-vein-alchemy",cell,
      "蕭宏律拔下一根頭髮，又數了一遍活人。接下來每打一張，就替一個人報到。",
      "本回合後續出牌數恰等於存活出戰人數，結束時全隊回復 12 生命並獲 1 閃避。每差一張改為全隊壓力 +3，最多 +12。",{
        end(x) {
          if (x.age) return;
          const diff = Math.abs(x.count-x.allies.length);
          if (diff) {
            x.stress(Math.min(12,3*diff));
            x.say("差了 " + diff + " 根，重算");
          } else {
            x.heal(12);
            x.evade(1);
            x.say("人數對上了。頭髮就……");
          }
        },
        status:x => !x.age ? "報到 " + x.count + "/" + x.allies.length : ""
      }),

    // 鏡界
    recipe("021","翻面找零",tactician,"spider-qi-step",ring,
      "先打貴牌，再打另一張貴牌。若第一張免費，不妨看看空白的背面。",
      "本回合後續第 1 張牌實付多少，第 2 張就減多少費用。若第 1 張實付 0，改在第 2 張後抽 2。",{
        play(x) {
          if (x.age) return;
          if (x.count === 1) {
            x.m.paid = x.paid;
            x.say(x.paid ? "下一張減費 " + x.paid : "下一張後抽 2");
          } else if (x.count === 2 && x.m.paid === 0) {
            x.draw(2);
            x.say("空白背面，抽 2");
          }
        },
        cost:(x,n) => !x.age && x.count === 1 ? n-x.m.paid : n,
        status:x => !x.age && x.count === 1 ? (x.m.paid ? "減費 " + x.m.paid : "下張抽 2") : ""
      }),
    recipe("022","刀背藏信",blade,"assassin-spider-read",ring,
      "把非攻擊牌先送進棄牌堆，一刀劃過，就能把信取回。",
      "本回合首次在攻擊後找到可用的非攻擊棄牌時，將其中最近 1 張拿回手。本回合再打它免費一次。",{
        play(x) {
          if (x.age) return;
          if (x.item.uid === x.m.letter) delete x.m.letter;
          if (x.m.found || x.card.type !== "attack") return;
          const t = [...x.s.discardPile].reverse().find(i=>playable(x,i) && x.def(i).type !== "attack");
          if (t && x.recall(t)) {
            x.m.found = true;
            x.m.letter = t.uid;
            x.say("取回「" + x.def(t).name + "」，本回合免費");
          }
        },
        cost:(x,n) => !x.age && x.item.uid === x.m.letter ? 0 : n
      }),
    recipe("023","價簽倒置",tactician,"truth-rune-array",cell,
      "先看手牌兩端，讓廉價牌替大招付錢。等價才是意外。",
      "把手上標價最低的最左牌與最高的最右牌互換費用，本回合各生效一次。可用牌同價或不足兩張則抽 2。",{
        cast(x) {
          const cards = x.hand.filter(t=>playable(x,t)).sort((a,b)=>x.def(a).cost-x.def(b).cost);
          const lo = cards[0], hi = cards.at(-1);
          if (!lo || x.def(lo).cost === x.def(hi).cost) {
            x.draw(2);
            x.say("沒有價差，抽 2");
            return;
          }
          x.m.swap = {[lo.uid]:x.def(hi).cost,[hi.uid]:x.def(lo).cost};
          x.say(x.def(lo).name + " ⇄ " + x.def(hi).name);
        },
        cost:(x,n) => !x.age ? (x.m.swap?.[x.item.uid] ?? n) : n,
        play(x) { if (x.m.swap) delete x.m.swap[x.item.uid]; }
      }),
    recipe("024","剪掉重複格",analyst,"spider-sharingan-web",ring,
      "嫌一手攻擊礙事，就先打出一張攻擊。讓對方留在被剪掉的畫面裡。",
      "本回合下一張牌結算後，從左起棄掉手中最多 3 張同類型可用牌。每棄 1 張，目標虛弱 3，另抽 1。",{
        play(x) {
          if (x.age || x.count !== 1) return;
          const copies = x.hand.filter(t=>playable(x,t) && x.def(t).type === x.card.type).slice(0,3);
          const n = copies.filter(t=>x.discard(t)).length;
          if (!n) return;
          x.status("weak",3*n);
          x.draw(n);
          x.say("剪掉 " + n + " 格，補抽同量");
        }
      }),
    recipe("025","最右邊的遺書",blade,"scarlet-symbiote","phase-cloak",
      "最後一張寫了誰的名字？不想讓它離開牌組，就在回合結束前先出掉。",
      "本回合結束前，耗盡手中最右可用牌，對目標施加 4 ＋ 該牌標價 × 4 中毒。成功則下回合多抽 1。",{
        end(x) {
          if (x.age) return;
          const t = [...x.hand].reverse().find(i=>playable(x,i));
          if (!t || !x.exhaust(t)) return;
          x.m.will = true;
          const n = 4+4*x.def(t).cost;
          x.status("poison",n);
          x.say("耗盡「" + x.def(t).name + "」，中毒 +" + n);
        },
        start(x) { if (x.age === 1 && x.m.will) x.draw(); },
        status(x) {
          if (x.age) return "";
          const t = [...x.hand].reverse().find(i=>playable(x,i));
          return t ? "將耗盡 " + x.def(t).name : "未留遺書";
        }
      }),
    recipe("026","左手寫給右手",link,"dragon-vein-alchemy",ring,
      "兩張同型不同名的牌要貼著打。想留住的那張先出。",
      "本回合後續首次連出兩張同型不同名的牌，第 2 張免費，若第 1 張還在棄牌堆便回手。",{
        cost:(x,n) => !x.age && !x.m.closed && x.m.kind === x.card.type && x.m.name !== x.card.id ? 0 : n,
        play(x) {
          if (x.age || x.m.closed) return;
          if (x.m.kind === x.card.type && x.m.name !== x.card.id) {
            const first = x.s.discardPile.find(t=>t.uid===x.m.uid);
            const returned = first && x.recall(first);
            x.m.closed = true;
            x.say(returned ? "回信送達，前一張回手" : "回信免費，首張已離開棄牌堆");
          } else {
            x.m.kind = x.card.type;
            x.m.name = x.card.id;
            x.m.uid = x.item.uid;
          }
        },
        status:x => !x.age && x.m.uid && !x.m.closed ? "同型異名免費" : ""
      }),
    recipe("027","彈匣裡的空格",sapper,"corrosive-blackfire","incendiary-magazine",
      "支援與防護能幫忙裝填，留夠能量扣扳機。裝得太滿也會炸膛。",
      "本回合每出非攻擊牌，給下次攻擊裝 1 枚雷，最多 2。每枚使費用 +1、追加 16 穿甲。發射後停止裝填，未發射則每枚令全隊壓力 +5。",{
        cost:(x,n) => !x.age && x.card.type === "attack" ? n+(x.m.mines || 0) : n,
        play(x) {
          if (x.age || x.m.fired) return;
          if (x.card.type !== "attack") {
            x.m.mines = Math.min(2,(x.m.mines || 0)+1);
            x.say("裝填 " + x.m.mines + " 枚，留意費用");
          } else if (x.m.mines) {
            x.hit(16*x.m.mines,x.target,true);
            x.say("雷彈出膛");
            x.m.fired = true;
            x.m.mines = 0;
          }
        },
        end(x) { if (!x.age && x.m.mines) x.stress(5*x.m.mines); },
        status:x => !x.age && x.m.mines ? "攻擊費用 +" + x.m.mines : ""
      }),
    recipe("028","拆大換小",analyst,"predator-war-rig","gauss-pistol",
      "兩張便宜牌先送去棄牌堆。犧牲一張大牌，把它們重新換回來。",
      "本回合首次實付至少 2 的牌若進棄牌堆，改為耗盡，取回最近 2 張標價更低的可用棄牌。每少 1 張補抽 1。",{
        play(x) {
          if (x.age || x.paid < 2 || !x.once("split") || !x.exhaust(x.item)) return;
          const pile = [...x.s.discardPile].reverse().filter(t=>playable(x,t) && x.def(t).cost < x.card.cost);
          const n = pile.slice(0,2).filter(t=>x.recall(t)).length;
          x.draw(2-n);
          x.say("拆掉「" + x.card.name + "」，取回 " + n + "，補抽 " + (2-n));
        }
      }),
    recipe("029","剪不斷的第三根",analyst,"qixing-sharingan-board",ring,
      "把三根頭髮排在棋盤上。左右各佔一格，中間那根剛好兩倍長。算的是實付能量。",
      "後續 3 張牌若依序實付 1、2、1 能量，退回中間的 2 能量，並封鎖目標 1 次。可跨回合。",{
        play(x) {
          if (x.m.broken || x.count > 3) return;
          if (x.paid !== (x.count === 2 ? 2 : 1)) {
            x.m.broken = true;
            x.say("棋盤上的倒影碎了");
          } else if (x.count === 3) {
            x.energy(2);
            x.status("stun",1);
            x.say("第三根是鏡像。留在原地吧。");
          }
        },
        status:x => !x.m.broken && x.count < 3 ? "下張實付 " + (x.count === 1 ? 2 : 1) : ""
      }),
    recipe("030","好消息，樣本是陰性",tactician,"corrosive-blackfire","book-of-the-dead",
      "把最不想抽到的東西交給戴眼鏡的人。沒有詛咒？他會要一份用完即棄的對照品。",
      "立刻耗盡手中最左起最多 2 張詛咒，每張換全隊 1 閃避和 1 能量。若沒有，後續首張耗盡牌另回 1 能量並抽 1。",{
        cast(x) {
          const n = x.hand.filter(t=>x.def(t)?.category === "curse").slice(0,2).filter(t=>x.exhaust(t)).length;
          if (n) {
            x.evade(n);
            x.energy(n);
            x.say("收到 " + n + " 份詛咒樣本，試管請自備");
          } else {
            x.m.control = true;
            x.say("還差一份對照品");
          }
        },
        play(x) {
          if (!x.m.control || !x.card.exhaust) return;
          x.m.control = false;
          x.energy(1);
          x.draw();
          x.say("陰性。實驗者看來有點失望。");
        },
        status:x => x.m.control ? "待耗盡牌" : ""
      }),

    // 時隙
    recipe("031","明日額度",tactician,"spider-qi-step",cell,
      "借明天的能量打今天的仗。這回合留足兩點，明天就不用還。",
      "立即獲 3 能量。本回合結束時若仍有 2 能量，自動支付 2。否則下回合開始失去 2 能量，最低為 0。",{
        cast(x) { x.energy(3); x.say("預支 3，留下 2 可提前還款"); },
        end(x) {
          if (x.age) return;
          x.m.debt = !x.payEnergy(2);
          x.say(x.m.debt ? "欠款轉入明日" : "已還清");
        },
        start(x) {
          if (x.age === 1 && x.m.debt) {
            x.energy(-2);
            x.say("昨日欠款已扣除");
          }
        },
        status:x => !x.age ? (x.s.energy >= 2 ? "可預還 2" : "下回合扣 2") : ""
      }),
    recipe("032","兩拍吐納",link,"dragon-vein-alchemy","medical-nanites",
      "回合最後一手，決定下一口氣。要衝刺，還是先救人？",
      "本回合及下回合的最後一張若為攻擊，次回合獲 1 能量。若為其他牌，次回合全隊回復 6 生命。整回合沒出牌則無效。",{
        end(x) {
          if (x.age < 2) x.m.breath = x.s.turnStats.lastCardType || "";
        },
        start(x) {
          if (x.age > 2 || !x.m.breath) return;
          if (x.m.breath === "attack") {
            x.energy(1);
            x.say("吐氣，能量 +1");
          } else {
            x.heal(6);
            x.say("調息，全隊回血");
          }
        },
        status:x => x.age < 2 && x.s.turnStats.lastCardType ?
          (x.s.turnStats.lastCardType === "attack" ? "下回合能量 +1" : "下回合回復 6") : ""
      }),
    recipe("033","封喉留白",blade,"spider-sharingan-web",eagle,
      "刀尖已經抵住喉嚨。繼續進攻就讓敵人動，用沉默換傷害。",
      "目標封鎖 1 次。本回合若再出攻擊，解除這次封鎖，對原目標追加 22 穿甲。",{
        cast(x) {
          const e = x.target;
          if (!e) return;
          x.m.bound = e.uid;
          x.m.previous = e.stun || 0;
          x.m.phase = !!e.phaseTwoTriggered;
          x.status("stun",1,e);
          x.say("停手可保留封鎖");
        },
        play(x) {
          if (x.age || !x.m.bound || x.card.type !== "attack") return;
          const e = x.enemies.find(t=>t.uid===x.m.bound);
          delete x.m.bound;
          if (!e || !!e.phaseTwoTriggered !== x.m.phase || e.stun <= x.m.previous) return;
          x.status("stun",-1,e);
          x.hit(22,e,true);
          x.say("刀出，解除封鎖");
        },
        status:x => !x.age && x.m.bound ? "攻擊會解封" : ""
      }),
    recipe("034","把兇手往前翻一頁",analyst,"darkmoon-truth","jade-amulet",
      "先看它接下來想做甚麼。不喜歡那一頁，就用戰術翻回案發前。",
      "將目標意圖往後輪轉 1 格。本回合下一張若為戰術牌，將原目標意圖再往前回撥 2 格。",{
        cast(x) {
          const e = x.target;
          if (!e) return;
          x.m.book = e.uid;
          x.m.phase = !!e.phaseTwoTriggered;
          x.shift(1,e);
          x.say("下一頁「" + x.intent(e).label + "」");
        },
        play(x) {
          if (x.age || x.count !== 1 || x.card.type !== "tactic") return;
          const e = x.enemies.find(t=>t.uid===x.m.book);
          if (!e || !!e.phaseTwoTriggered !== x.m.phase) return;
          x.shift(-2,e);
          x.say("回到「" + x.intent(e).label + "」");
        },
        status:x => !x.age && !x.count ? "戰術可回撥 2 格" : ""
      }),
    recipe("035","剪短引線",sapper,"firework-black-sun",cell,
      "引線越短，炸藥燒得越少。皇后已經抬爪就別等了。",
      "兩回合後開始時對全敵造成 36 傷害。爆炸前每實付至少 2 能量出牌，引爆提前一回合，傷害減 6。倒數歸零立刻炸。",{
        cast(x) {
          x.m.delay = 2;
          x.m.blast = 36;
          x.say("引線點燃，倒數 2");
        },
        play(x) {
          if (!x.m.delay || x.paid < 2) return;
          x.m.blast -= 6;
          tick(x);
        },
        start:tick,
        status:x => x.m.delay ? "倒數 " + x.m.delay + " · 威力 " + x.m.blast : ""
      }),
    recipe("036","明天第一封信",tactician,"nika-observation",ring,
      "收工前看看手牌最左邊。明早先把那封信拆了，否則每多做一件事都要收費。",
      "本回合結束保留最左可用牌。下回合該牌初始費用為 0，此前每打出 1 張其他牌費用 +1，最多 3。限打出一次。",{
        end(x) {
          if (x.age) return;
          const first = x.hand.find(t=>playable(x,t));
          if (first && x.retain(first)) {
            x.m.mail = first.uid;
            x.say("留給明天「" + x.def(first).name + "」");
          }
        },
        cost:(x,n) => x.age === 1 && x.item.uid === x.m.mail ? Math.min(3,x.index) : n,
        play(x) {
          if (x.item.uid === x.m.mail) delete x.m.mail;
        },
        status(x) {
          if (x.age === 1 && x.m.mail) return "信件費用 " + Math.min(3,x.index);
          const first = !x.age && x.hand.find(t=>playable(x,t));
          return first ? "保留 " + x.def(first).name : "";
        }
      }),
    recipe("037","夜班津貼",link,"nika-observation",cell,
      "輪班的代價先扣。下兩回合，都替支援或防護留個空位。",
      "接下來兩回合各扣 1 能量。每回合首次防護或支援牌後領 2 能量，整回合未出這兩類則結束時全隊壓力 +8。",{
        start(x) {
          if (x.age > 2) return;
          x.m.shift = true;
          x.energy(-1);
          x.say("夜班開始，防護或支援可領津貼");
        },
        play(x) {
          if (!x.m.shift || !["support","guard"].includes(x.card.type)) return;
          x.m.shift = false;
          x.energy(2);
          x.say("交班成功，領取 2 能量");
        },
        end(x) {
          if (!x.m.shift) return;
          x.m.shift = false;
          x.stress(8);
          x.say("無人接班，全隊壓力 +8");
        },
        status:x => x.m.shift ? "待交班 +2 能量" : ""
      }),
    recipe("038","昨日刀痕",blade,"devil-bloodhound","gauss-pistol",
      "第一刀要深。今天留下的傷口，可以在明天另一個人身上裂開。",
      "記下本回合後續首張攻擊牌使原目標淨減少的生命，最多 24。下回合首張攻擊對當前目標追加等量穿甲。",{
        play(x) {
          if (x.card.type !== "attack") return;
          if (!x.age && x.once("cut")) {
            const hp = x.enemies.find(t=>t.uid===x.before.uid)?.hp || 0;
            x.m.scar = Math.max(0,Math.min(24,x.before.enemyHp-hp));
            x.say("留下 " + x.m.scar + " 點刀痕");
          } else if (x.age === 1 && x.m.scar) {
            x.hit(x.m.scar,x.target,true);
            x.m.scar = 0;
            x.say("昨日刀痕裂開");
          }
        },
        status:x => x.age <= 1 && x.m.scar ? "刀痕 " + x.m.scar : ""
      }),
    recipe("039","腕錶沒有倒數",analyst,"sandevistan-super-soldier",cell,
      "商船裡的黑色手錶只寫著消滅異形。打出一張牌，讓能量數字往回走，甚至超過原點。",
      "本回合若有後續牌結算後的能量高於出牌前，下回合首張攻擊免費，並在該次攻擊後封鎖全敵 1 次。",{
        cost:(x,n) => x.age === 1 && x.m.frozen && x.card.type === "attack" ? 0 : n,
        play(x) {
          if (!x.age && !x.m.frozen && x.s.energy > x.before.energy) {
            x.m.frozen = true;
            x.say("秒針停住了。下回合首擊免費。");
          }
          if (x.age !== 1 || !x.m.frozen || x.card.type !== "attack") return;
          x.m.frozen = false;
          for (const e of x.enemies) x.status("stun",1,e);
          x.say("所有異形同時停在錶面上");
        },
        status:x => !x.age ? (x.m.frozen ? "秒針停止" : "需淨回能") : x.age === 1 && x.m.frozen ? "首擊停時" : ""
      }),
    recipe("040","拆彈手冊最後一頁",sapper,"corrosive-blackfire",eagle,
      "手冊燒得只剩「二、一」。王俠說，零是炸彈自己喊的。看看每回合還剩幾格電。",
      "本回合結束剩餘能量恰為 2，下回合結束再恰剩 1，立即對全敵造成 40 穿甲。任何一步出錯，改為最低血者獲 1 閃避並終止。",{
        end(x) {
          if (x.age > 1 || x.m.done) return;
          if (x.s.energy !== 2-x.age) {
            x.m.done = true;
            if (x.low) x.evade(1,x.low);
            x.say("剪錯了。快趴下！");
          } else if (!x.age) {
            x.say("第一根已剪。下回合留 1 能量。");
          } else {
            x.m.done = true;
            x.aoe(40,true);
            x.say("零。原來我們拿的是起爆手冊。");
          }
        },
        status:x => x.age <= 1 && !x.m.done ? "結束時留 " + (2-x.age) + " 能量" : ""
      })
  ]);

  function tick(x) {
    if (!x.m.delay) return;
    if (--x.m.delay) x.say("剩最後一截引線");
    else {
      x.aoe(x.m.blast);
      x.say("爆破，範圍傷害 " + x.m.blast);
    }
  }
})(globalThis);
