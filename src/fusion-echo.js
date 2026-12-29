(function(global) {
  "use strict";

  // Ten rules you can obey or break on the train. Ten deals that deliberately
  // give up a resource in exchange for control over a later turn.
  const guide = "zhang-jie", double = "clone-chu-xuan", shadow = "clone-zheng-zha";
  const eagle = "infinite-desert-eagle", jade = "jade-amulet", battery = "tactical-battery";
  function entry(number, name, mentorId, mutationId, gearType, hint, text, hooks) {
    return {
      id:String(number).padStart(3,"0"), family:number <= 90 ? "禁令" : "契約",
      secret:number%10 === 0 || number%10 === 9,
      name,mentorId,mutationId,gearType,hint,text,...hooks
    };
  }
  const hostile = kind => kind === "attack" || kind === "cleave";
  const attack = card => card?.type === "attack";
  const types = { attack:"攻擊",guard:"防護",support:"支援",tactic:"戰術" };
  const affected = (x,id) => x.allies.find(ally => ally.id === id);
  const marked = (x,uid) => x.enemies.find(enemy => enemy.uid === uid);
  const final = (x,line) => { x.m.done = true; x.say(line); };
  const available = item => item && !global.MainGodCore.effectiveCard(item)?.unplayable;

  global.MainGodFusion.register([
    entry(81,"百米以內",guide,"spider-qi-step",eagle,
      "跟住那個男人。快一步能避開爪子，再快一步就會死。",
      "距離從 30 米起。攻擊前進 40 米，其他牌退 20 米。兩回合內在 70～99 米收手，全隊閃避 1。達百米則失敗，全隊壓力 +8。", {
        cast(x) { x.m.metres=30; },
        play(x) {
          if (x.m.done) return;
          x.m.metres = Math.max(0,x.m.metres+(attack(x.card) ? 40 : -20));
          if (x.m.metres >= 100) {
            x.stress(8);
            final(x,"越線，手錶在響！");
          }
        },
        end(x) {
          if (x.m.done) return;
          if (x.m.metres >= 70) { x.evade(1); final(x,"跟上馬修，全隊閃避"); }
          else if (x.age >= 1) final(x,"閘門已合上");
        },
        status(x) { return !x.m.done && (x.m.metres+" 米　"+(x.m.metres>=70?"收手可閃避":"攻擊 +40 ／ 其他 −20")); }
      }),
    entry(82,"雷射走廊",guide,"spider-sharingan-web",jade,
      "低頭、跨步、再低頭。燈線不是每次都在同一高度。",
      "連續出非攻擊、攻擊、非攻擊，滑過三道雷射，封鎖目標 1 次並抽 2 張。踩錯重來，首次失誤全隊壓力 +3。", {
        cast(x) { x.m.beam=0; },
        play(x) {
          if (x.m.done) return;
          if (attack(x.card) !== (x.m.beam===1)) {
            x.m.beam=attack(x.card)?0:1;
            if (x.once("alarm")) x.stress(3);
            x.say("紅線重排");
          } else if (++x.m.beam === 3) {
            x.status("stun",1);
            x.draw(2);
            final(x,"門開了，雷射留給追兵");
          }
        },
        status(x) {return !x.m.done && ("已過 "+x.m.beam+" 道　下一張"+(x.m.beam===1?"攻擊":"非攻擊")); }
      }),
    entry(83,"上膛前別眨眼",guide,"super-gamma-warform","gauss-pistol",
      "好槍手先藏起子彈，等門外的動靜。",
      "結束回合時，耗盡手中最左最多 3 張攻擊牌作伏擊。敵人有攻擊意圖時，每發穿甲 11。否則每發換下回合 1 能量。", {
        end(x) {
          if (x.m.done) return;
          const rounds=x.hand.filter(t=>attack(x.def(t)) && available(t)).slice(0,3);
          const ammo=rounds.filter(t=>x.exhaust(t)).length;
          const danger=x.enemies.find(e=>hostile(x.intent(e).kind) && !e.stun);
          if (danger && ammo) {
            x.hit(11*ammo,danger,true);
            final(x,"伏擊 "+danger.name+"，命中 "+ammo+" 發");
          } else {
            x.m.reserve=ammo;
            final(x,ammo?"無人闖門，回收 "+ammo+" 能量":"空膛");
          }
        },
        start(x) { if (x.m.reserve && x.age===1) x.energy(x.m.reserve); },
        status(x) {return !x.m.done && ("埋伏　"+Math.min(3,x.hand.filter(t=>attack(x.def(t)) && available(t)).length)+" 發待耗盡");}
      }),
    entry(84,"電梯限載","mou-gang","geo-qi-contract","na-ring",
      "一部只准載兩人的電梯。你可以在關門以前把人拉進來。",
      "本回合結束時手牌恰好兩張，就把兩張送往下層。保留到下回合，當回合先打出的乘客免費，另一張耗盡。", {
        demo(x,sequence) {
          // Two passengers plus the actual trigger cards. Put the excess
          // practice cards UNDER the deck, so the selection can be played.
          const keep = new Set([...sequence,"sniper-line","blood-awakening"]);
          const extras=x.hand.filter(t=>!keep.has(t.cardId));
          x.s.hand=x.hand.filter(t=>keep.has(t.cardId));
          x.s.drawPile.push(...extras);
        },
        end(x) {
          if (x.age) return;
          if (x.hand.length!==2) return final(x,"超載或缺員，電梯離去");
          x.m.tickets=x.hand.filter(t=>x.retain(t)).map(t=>t.uid);
          x.say("只剩一次開門機會");
        },
        cost(x,n) {return x.age===1 && !x.m.done && x.m.tickets?.includes(x.item.uid)?0:n;},
        play(x) {
          if (x.age!==1 || x.m.done || !x.m.tickets?.includes(x.item.uid)) return;
          const other=x.hand.find(t=>x.m.tickets.includes(t.uid));
          if (other) x.exhaust(other);
          final(x,other?x.def(other).name+"留在門後":"抵達下層");
        },
        status(x) {
          if (x.m.done) return "";
          if (!x.age) return "電梯載客 "+x.hand.length+" / 2";
          if (x.age===1) return x.hand.filter(t=>x.m.tickets?.includes(t.uid)).map(t=>x.def(t).name).join(" 或 ");
          return "電梯已離站";
        }
      }),
    entry(85,"站內廣播","li-xiaoyi","qixing-sharingan-board",battery,
      "廣播會唸出下一班列車。選擇跟車，或故意把它送走。",
      "頭三次出牌前報出牌堆頂，空堆用最近棄牌。出同類就取到手中，不同則置底並回 1 能量。報到牌已離堆則跳過。", {
        cast(x) { report(x); },
        play(x) {
          if (x.m.done) return;
          const pile=x.s.drawPile, i=pile.findIndex(t=>t.uid===x.m.announced);
          if (i>=0) {
            const [t]=pile.splice(i,1);
            if (x.def(t).type === x.card.type) { pile.unshift(t); x.draw(); x.say("到站，"+x.def(t).name); }
            else { pile.push(t); x.energy(1); x.say("改道，能量 +1"); }
          } else x.say("列車已駛離");
          if (x.count<3) report(x);
          else x.m.done=true;
        },
        status(x) {return !x.m.done && ("下一站　"+x.m.call); }
      }),
    entry(86,"無聲樓層",guide,"dragon-vein-alchemy",battery,
      "喇叭沒有壞。當共鳴滿格，你可以讓整層樓聽不到腳步聲。",
      "兩回合內滿 3 共鳴收手，消耗全部共鳴，封鎖所有敵人一次。若先發動戰術共鳴，改為該回合首張後續攻擊免費。", {
        cost(x,n) {
          return !x.m.done && x.age<=1 && x.s.turnStats.burstUsed && attack(x.card)?0:n;
        },
        play(x) {
          if (!x.m.done && x.age<=1 && attack(x.card) && x.s.turnStats.burstUsed) final(x,"槍聲打破寂靜");
        },
        end(x) {
          if (x.m.done) return;
          if (x.s.turnStats.burstUsed) return final(x,"共鳴已散");
          if (x.s.combatFlags.resonance>=3) {
            x.resonance(-3);
            x.enemies.forEach(enemy=>x.status("stun",1,enemy));
            final(x,"樓層靜默，全體封鎖");
          } else if (x.age) final(x,"錯過了門禁");
        },
        status(x) {return !x.m.done && (x.s.turnStats.burstUsed?"共鳴後首張攻擊免費":"共鳴 "+x.s.combatFlags.resonance+" / 3　滿格收手");}
      }),
    entry(87,"不要回頭","li-shuaixi","devil-bloodhound","phase-cloak",
      "盡管把背留給牠，別回頭看是誰在敲門。",
      "鎖定當下敵人。兩次出牌都避開攻擊牠，就讓牠的原定行動落空並令其虛弱 5。若先攻擊牠，全隊失去閃避，反擊 18。", {
        cast(x) { x.m.pursuer=x.target?.uid || ""; },
        play(x) {
          if (x.m.done) return;
          const foe=marked(x,x.m.pursuer);
          if (!foe) return final(x,"追兵已死");
          if (attack(x.card) && (x.before.uid===x.m.pursuer || x.card.damageAll)) {
            x.evade(-999);
            x.counter(18);
            final(x,"回頭迎擊！");
          } else if (x.count===2) {
            x.status("stun",1,foe); x.status("weak",5,foe);
            final(x,"追兵撲空，門已反鎖");
          }
        },
        status(x) {return !x.m.done && ("別回頭　"+(marked(x,x.m.pursuer)?.name || "無追兵")+"　"+x.count+" / 2");}
      }),
    entry(88,"實名制","liu-yu","watatsumi-qi-command","jade-chamber-beacon",
      "主神收走假名。只有帶著自己頭像的牌，才有資格簽字。",
      "公開手中最左邊的一張通用牌作證物。打出專屬牌，證物免費並保留一回合。提前動用證物，則耗盡它並回 2 共鳴。", {
        cast(x) { markEvidence(x); },
        play(x) {
          if (x.m.done) return;
          if (x.item.uid===x.m.proof) {
            if (x.m.signed) return final(x,"證詞成立");
            x.exhaust(x.item); x.resonance(2);
            return final(x,"證物銷毀，共鳴 +2");
          }
          const proof=x.hand.find(t=>t.uid===x.m.proof);
          if (!proof) return markEvidence(x);
          if (!x.m.signed && x.card.category==="signature") {
            x.m.signed=true;
            x.retain(proof);
            x.say("已簽字，證物免費");
          }
        },
        cost(x,n) {return !x.m.done && x.m.signed && x.m.proof===x.item.uid?0:n;},
        end(x) {
          if (!x.m.done && (!x.m.signed || x.age)) final(x,"登記截止");
        },
        status(x) {return !x.m.done && ("證物　"+(x.m.note||"等待通用牌")+(x.m.signed?"　已簽":"　待簽")); }
      }),
    entry(89,"三時七分",guide,"truth-rune-array","donghuang-bell",
      "引導者敲鐘時，把錶面的三個數字照順序再唸一遍。",
      "傳奇之後第三張牌結算時，若能量正好為零，手錶倒撥七秒。全隊治療 7，所有敵人穿甲 7，手中牌全部保留一回合。", {
        play(x) {
          if (x.count!==3) return;
          if (x.s.energy) return final(x,"時差一秒，錯過歸還");
          x.heal(7); x.aoe(7,true); x.hand.forEach(t=>x.retain(t));
          final(x,"03:07:00　距離歸還還有七秒");
        },
        status(x) {return !x.m.done && ("03:07　已出 "+x.count+" 張　能量 "+x.s.energy);}
      }),
    entry(90,"那支沒抽完的煙",guide,"black-sun-breath","incendiary-magazine",
      "黑日裡，最後一根煙還有火。讓老兵先走一步，別遞上第二個火種。",
      "兩個回合都在留有攻擊牌時收手。第一回合耗盡最左攻擊並點燃目標 4，第二回合把餘火變成每人等量治療（上限 12），下回合抽 2。", {
        end(x) {
          if (x.m.done) return;
          const first=x.hand.find(t=>attack(x.def(t)));
          if (!first) return final(x,"煙滅了");
          if (!x.age) {
            x.exhaust(first); x.status("burn",4);
            x.m.ember=x.target?.uid || "";
            x.say("替我留一支");
          } else {
            const ember=marked(x,x.m.ember), heat=Math.min(12,ember?.burn || 0);
            if (heat) { x.status("burn",-heat,ember); x.heal(heat); }
            x.m.draw=true;
            final(x,"餘火救人，黎明補牌");
          }
        },
        start(x) {if (x.age===2 && x.m.draw) x.draw(2);},
        status(x) {return !x.m.done && (x.age?"留一張攻擊，餘火最多治療 12":"留一張攻擊作火種");}
      }),

    entry(91,"三選一，概不退貨",double,"darkmoon-truth","gates-of-babylon-key",
      "寶庫肯讓你一次看三件。別忘了門外的鑑定費。",
      "抽 3 張作拍品，不足由手牌左側補齊。先出的拍品減 2 費，其餘拍品立即棄掉。整輪不出價，下回合起手後棄最左一張。", {
        cast(x) {
          x.m.bid=x.draw(3).map(item=>item.uid);
          for (const t of x.hand) {
            if (x.m.bid.length===3) break;
            if (!x.m.bid.includes(t.uid) && available(t)) x.m.bid.push(t.uid);
          }
          if (!x.m.bid.length) final(x,"寶庫已空");
        },
        cost(x,n) { return !x.m.done && x.m.bid.includes(x.item.uid) ? n-2 : n; },
        play(x) {
          if (x.m.done || !x.m.bid.includes(x.item.uid)) return;
          x.hand.filter(t=>x.m.bid.includes(t.uid)).forEach(t=>x.discard(t));
          final(x,"成交！"+x.card.name);
        },
        start(x) {
          if (x.m.done) return;
          x.discard(x.hand[0]); final(x,"流拍，收取鑑定費");
        },
        status(x) { return !x.m.done && ("減 2 費　"+x.hand.filter(t=>x.m.bid.includes(t.uid)).map(t=>x.def(t).name).join("／")); }
      }),
    entry(92,"死神的沙漏","imhotep","scarlet-symbiote","book-of-the-dead",
      "只準借四粒沙。多還的那一粒，會堵住自己的喉嚨。",
      "累計實付 4 能量，恰好還清則全體穿甲 15，目標中毒 4。超付則穿甲減至 7，全隊壓力 +7。", {
        cast(x) { x.m.sand=4; },
        play(x) {
          if (x.m.done) return;
          x.m.sand-=x.paid;
          if (x.m.sand>0) return;
          if (x.m.sand===0) { x.status("poison",4); x.aoe(15,true); final(x,"生死兩清"); }
          else { x.aoe(7,true); x.stress(7); final(x,"沙子倒流"); }
        },
        status(x) {return !x.m.done && ("還欠 "+x.m.sand+" 能量　不要超付");}
      }),
    entry(93,"解剖明天","adam","truth-rune-array","philosopher-stone-shard",
      "等價交換只談重量。剪掉哪一段未來，由你手上的那張牌決定。",
      "第一次打出非專屬，耗盡牌堆中同類型的非專屬，沒有則改查棄牌堆。回復其原費 +1 能量，再抽取牌堆首張隊員專屬。", {
        play(x) {
          if (x.m.done || x.card.category==="signature") return;
          const pile=x.s.drawPile;
          const eligible=t=>t.uid!==x.item.uid && !t.ownerId && available(t) && x.def(t).type===x.card.type;
          const source=pile.some(eligible) ? pile : x.s.discardPile;
          const price=source.findIndex(eligible);
          if (price<0) return final(x,"沒有可交換的未來");
          const [offering]=source.splice(price,1);
          x.s.exhaustedPile.push(offering);
          x.energy(x.def(offering).cost+1);
          const slot=pile.findIndex(t=>t.ownerId && affected(x,t.ownerId));
          if (slot>=0) { pile.unshift(...pile.splice(slot,1)); x.draw(); }
          final(x,"獻祭"+x.def(offering).name+(slot>=0?"，呼叫增援":""));
        },
        status(x) {
          if (x.m.done) return "";
          const stock=[...new Set([...x.s.drawPile,...x.s.discardPile].filter(t=>!t.ownerId && available(t)).map(t=>types[x.def(t).type]).filter(Boolean))];
          return stock.length?"可交換　"+stock.join("／"):"沒有合適祭品";
        }
      }),
    entry(94,"夢的存檔點","lin-juntian","netrunner-sharingan-loop","neural-drift-rig",
      "先替每個人留下一張快照。你可以選擇改寫結果，或把這場噩夢留給敵人。",
      "記下全隊血量。此後本回合不出攻擊，敵動後存活隊員回到記錄血量，每人最多回 16。出過攻擊則改為將存活者各自損血之和轉為穿甲，最多 28。", {
        cast(x) { x.m.health=Object.fromEntries(x.allies.map(a=>[a.id,a.hp])); },
        play(x) { if (!x.age && attack(x.card)) x.m.fight=true; },
        afterEnemy(x) {
          if (x.age) return;
          let total=0;
          for (const a of x.allies) {
            const lost=Math.max(0,(x.m.health[a.id] || a.hp)-a.hp);
            total+=lost;
            if (!x.m.fight) x.heal(Math.min(16,lost),a);
          }
          if (x.m.fight) x.hit(Math.min(28,total),x.target,true);
          final(x,x.m.fight?"夢魘反噬 "+Math.min(28,total):"回到夢的起點");
        },
        status(x) {return !x.m.done && (x.m.fight?"噩夢留給敵人":"不攻擊可回復損血");}
      }),
    entry(95,"分歧裁決","nios","qixing-sharingan-board","quad-tower-command-key",
      "左手押攻擊，右手押防守。你要在他們交班之前選邊。",
      "每張攻擊投紅票，其他牌投白票。首兩回合結束時各開票一次。紅多，最強敵人中毒 5。白多，全隊護甲 8。打和且有投票才同時取得兩種效果。", {
        cast(x) { x.m.red=x.m.white=0; },
        play(x) {
          if (x.age<2) x.m[attack(x.card)?"red":"white"]++;
        },
        end(x) {
          if (x.age>1) return;
          const {red,white}=x.m;
          if (red+white>0) {
            if (red>=white) x.status("poison",5,x.enemies.sort((a,b)=>b.hp-a.hp)[0]);
            if (white>=red) x.block(8);
            x.say(red===white?"雙方都有否決權":red>white?"紅票勝":"白票勝");
          } else x.say("無人投票");
          x.m.red=x.m.white=0;
        },
        status(x) { return x.age<2 && ("開票 "+(x.age+1)+" / 2　紅 "+x.m.red+"　白 "+x.m.white); }
      }),
    entry(96,"掌心裡的裂縫","zhao-zhuikong","electro-sharingan-judgment","monowire-spool",
      "把刀放在兩張牌中間。同樣的費用能穿過裂縫，也可能把它撐破。",
      "記下第一張後續牌的原費。下一張若同費，割斷目標行動一次。不同費則每差 1 費抽 1 張，最多 3 張，並讓該敵提前切到下一個意圖。", {
        play(x) {
          if (x.m.done) return;
          if (x.count===1) { x.m.gap=x.card.cost; return; }
          const gap=Math.abs(x.m.gap-x.card.cost);
          if (!gap) { x.status("stun",1); final(x,"精確切斷"); }
          else { x.shift(1); x.draw(Math.min(3,gap)); final(x,"裂縫張開，意圖改變"); }
        },
        status(x) { return !x.m.done && (x.count===0?"下一張記錄原費":"同為 "+x.m.gap+" 費封鎖，不同費換意圖"); }
      }),
    entry(97,"替身演員","clone-luo-gandao","jaeger-super-serum","mimic-tear-ashes",
      "替身會記住隊伍第一個動作。下一幕，同一人演完，還是換人頂上？",
      "記下首張專屬的主人，從牌堆抽取另一位隊員的專屬。下次專屬若換人，兩人各閃避 1。仍是原主，先前一張若在棄牌堆便回手，再獲反擊 14。", {
        play(x) {
          if (x.m.done || !x.item.ownerId || x.card.category!=="signature") return;
          const who=x.item.ownerId;
          if (!x.m.actor) {
            x.m.actor=who; x.m.script=x.item.uid;
            const pile=x.s.drawPile;
            const next=pile.findIndex(t=>t.ownerId && t.ownerId!==who && affected(x,t.ownerId));
            if (next>=0) {pile.unshift(...pile.splice(next,1));x.draw();}
            x.say("由"+(affected(x,who)?.name || "隊員")+"開場");
          } else if (x.m.actor===who) {
            x.recall(x.s.discardPile.find(t=>t.uid===x.m.script));
            x.counter(14); final(x,"獨角戲，反擊待命");
          } else {
            for (const id of [who,x.m.actor]) if (affected(x,id)) x.evade(1,id);
            final(x,"替身就位，兩人隱入幕後");
          }
        },
        status(x) {return !x.m.done && (x.m.actor?"主演　"+(affected(x,x.m.actor)?.name || "已離場"):"等第一張專屬牌");}
      }),
    entry(98,"一劍封山","luo-yinglong","bmw-vessel-haki-guard","zhuxian-sword",
      "結陣時留意風向。結界裡每個敵人，都在替你佈局。",
      "封住全敵各自的當前意圖。下一次收手後，敵人若仍打算做同類行動，將其封鎖一次；換招者每人為你在下回合鑄 1 能量，最多 3。", {
        cast(x) { x.m.seal=Object.fromEntries(x.enemies.map(e=>[e.uid,x.intent(e).kind])); },
        afterEnemy(x) {
          if (x.age) return;
          x.m.coins=0;
          for (const e of x.enemies) {
            if (!x.m.seal[e.uid]) continue;
            if (x.m.seal[e.uid]===x.intent(e).kind) x.status("stun",1,e);
            else x.m.coins=Math.min(3,x.m.coins+1);
          }
          final(x,"封山，另鑄能量 "+x.m.coins);
        },
        start(x) { if (x.age===1) x.energy(x.m.coins || 0); },
        status(x) {return !x.m.done && "陣已成，重複意圖將遭封鎖";}
      }),
    entry(99,"因果律的找零",double,"living-weapon-super-soldier","infinite-desert-eagle",
      "複製品也吃蘋果。交易只收一顆子彈，退回來的是整張收據。",
      "下一張實付 1 能量的牌是收據。打出後每花 1 能量，下一回合這張牌額外穿甲 5，上限 25。下回合從棄牌堆或牌堆取回，僅原牌重打才結算。", {
        play(x) {
          if (x.m.done) return;
          if (!x.m.ticket && x.paid===1) {
            x.m.ticket=x.item.uid; x.m.turn=x.turn; x.m.interest=0;
            x.say("收據　"+x.card.name);
          } else if (x.turn===x.m.turn) x.m.interest=Math.min(25,x.m.interest+x.paid*5);
          else if (x.m.ticket && x.item.uid===x.m.ticket) {
            x.hit(x.m.interest,x.target,true);
            final(x,"一發子彈，找零 "+x.m.interest);
          }
        },
        start(x) {
          if (!x.m.ticket || x.m.done) return;
          if (x.turn!==x.m.turn+1) return final(x,"收據過期");
          if (!x.hand.some(t=>t.uid===x.m.ticket)) {
            x.recall(x.s.discardPile.find(t=>t.uid===x.m.ticket));
            const i=x.s.drawPile.findIndex(t=>t.uid===x.m.ticket);
            if (i>=0) { x.s.drawPile.unshift(...x.s.drawPile.splice(i,1)); x.draw(); }
          }
          const ticket=x.hand.find(t=>t.uid===x.m.ticket);
          if (ticket) x.say("重打"+x.def(ticket).name+"收取 "+x.m.interest);
          else final(x,"收據已耗盡，恕不退款");
        },
        status(x) {
          if (x.m.done) return "";
          if (!x.m.ticket) return "等待實付 1 能量";
          const t=x.hand.find(item=>item.uid===x.m.ticket);
          return (t?"重打"+x.def(t).name:"累積找零")+"　穿甲 "+x.m.interest;
        }
      }),
    entry(100,"你確定嗎？",guide,"darkmoon-truth","vision-shell",
      "引導者盯著那個沒有神明的空殼。螢幕黑了以後，你還記得第一個問題嗎？",
      "攻擊代表「是」，立即穿甲 16。若先停手，下一輪會再問一次。改答「是」穿甲 24 但全隊壓力 +8。再拒絕一次，全隊減壓 18、下回合多抽 2。", {
        cast(x) { x.say("想要真正地活著嗎？"); },
        play(x) {
          if (x.m.done || !attack(x.card)) return;
          if (x.age) x.stress(8);
          x.hit(x.age?24:16,x.target,true);
          final(x,x.age?"這是你自己選的。":"歡迎進入輪迴。");
        },
        end(x) {
          if (x.m.done) return;
          if (!x.age) x.say("訊號中斷……");
          else { x.m.home=true; x.stress(-18); final(x,"那就回家吧。"); }
        },
        start(x) {
          if (!x.m.done && x.age===1) x.say("你確定嗎？");
          if (x.m.home && x.age===2) x.draw(2);
        },
        status(x) { return !x.m.done && (x.age?"你確定嗎？　攻擊改答是":"是　攻擊　／　否　不攻擊收手"); }
      })
  ]);

  function report(x) {
    if (!x.s.drawPile.length && x.s.discardPile.length) x.s.drawPile.push(x.s.discardPile.pop());
    const top=x.s.drawPile[0];
    if (!top) return final(x,"末班車已離站");
    x.m.announced=top.uid;
    x.m.call=(types[x.def(top).type] || "其他")+"・"+x.def(top).name;
  }

  function markEvidence(x) {
    const t=x.hand.find(t=>available(t) && !t.ownerId);
    x.m.proof=t?.uid || null;
    x.m.note=t?x.def(t).name:"";
  }
})(globalThis);
