(function (global) {
  "use strict";
  const zero = "zero", heng = "zhang-heng", yan = "ming-yanwei", qi = "qi-tengyi";
  const gunner = "ba-wang", medic = "cheng-xiao", pilot = "luo-gandao";
  const families = ["狙界","箭陣","焚城","鐵壁"];
  function star(id,name,mentorId,mutationId,gearType,hint,text,hooks) {
    const rank = Number(id) - 41;
    return { id,name,mentorId,mutationId,gearType,hint,text,
      family:families[Math.floor(rank / 10)],secret:rank % 10 >= 8,...hooks };
  }

  const hostile = x => ["attack","cleave"].includes(x.intent().kind);
  const attack = x => x.card.type === "attack";
  const targetById = (x,id) => x.enemies.find(e => e.uid === id);
  const total = (x,key) => x.allies.reduce((sum,a) => sum + a[key],0);
  const arrows = x => x.hand.filter(i => x.def(i)?.type === "attack" &&
    (!i.ownerId || x.allies.some(a => a.id === i.ownerId)));

  global.MainGodFusion.register([
    // 狙界. Mark by uid: a kill must never promote a bystander to the marked target.
    star("041","瞄準鏡裡的裂縫",zero,"predator-war-rig","anti-materiel-rifle",
      "獵手趴在疾馳的車頂，準星偏要追著最厚的甲板。",
      "鎖定目標。下次對它出攻擊牌後，追射穿甲 8 加出牌前敵甲值，最多 24。",{
        cast(x) { if (x.target) x.m.lock = x.target.uid; },
        play(x) {
          if (!attack(x) || x.m.lock !== x.before.uid) return;
          const foe = targetById(x,x.m.lock);
          delete x.m.lock;
          if (!foe) return;
          const shot = 8 + Math.min(16,x.before.enemyBlock);
          x.hit(shot,foe,true);
          x.say("裂縫命中，穿甲 " + shot);
        },
        status(x) {
          const foe = targetById(x,x.m.lock);
          return foe ? "鎖定 " + foe.name + "，再攻一次" : "鎖定結束";
        },
        demo(x) { if (x.target) x.target.block += 14; }
      }),
    star("042","扣扳機之前",zero,"spider-sharingan-web","shin-esp-headset",
      "耳機先聽見殺念，瞳孔裡的蛛網比子彈快一步。",
      "目標正要攻擊或橫掃時，意圖前進一格並加 4 虛弱。其餘意圖改為封鎖 1、抽 1。",{
        cast(x) {
          if (!x.target) return;
          if (hostile(x)) {
            x.shift(1);
            x.status("weak",4);
            x.say("彈道改寫，下一招是" + x.intent().label);
          } else {
            x.status("stun",1);
            x.draw();
            x.say("封住退路，抽 1 張");
          }
        }
      }),
    star("043","贗品鑑定書",qi,"truth-rune-array","armor-piercing-core",
      "古物商借來真理符文，一枚破甲核心就驗出鍍金的厚度。",
      "剝下目標最多 18 甲，按剝甲量等額穿甲。目標無甲時，改加 6 虛弱並回 1 能量。",{
        cast(x) {
          if (!x.target) return;
          const plates = x.strip(18);
          if (plates) {
            x.hit(plates,x.target,true);
            x.say("剝甲 " + plates + "，碎片反穿");
          } else {
            x.status("weak",6);
            x.energy(1);
            x.say("連鍍金都省了，能量 +1");
          }
        },
        demo(x) { if (x.target) x.target.block += 16; }
      }),
    star("044","屏息，世界停止",zero,"assassin-spider-read","phase-cloak",
      "殺手的蛛感隔著相位斗篷，聽得見最後一張牌落地。",
      "本回合不再出牌就結束回合，對結束時的目標穿甲 22，最低血比隊員閃避 +1。",{
        end(x) {
          if (x.age || x.count) return;
          x.hit(22,x.target,true);
          x.evade(1,x.low);
          x.say("無聲出膛，穿甲 22");
        },
        status(x) { return x.age || x.count ? "屏息已結束" : "直接結束回合可狙擊"; }
      }),
    star("045","零秒快門",zero,"sandevistan-super-soldier","military-grade-sandevistan",
      "給超兵的脊椎再裝一套軍規加速器，只有一格底片。",
      "本回合緊接的第一張牌若是原費至少 2 的攻擊牌，費用 −2。先出其他牌便錯過。",{
        cost(x,n) { return !x.age && !x.count && attack(x) && x.card.cost >= 2 ? n - 2 : n; },
        play(x) {
          if (!x.age && x.count === 1) x.say(attack(x) && x.card.cost >= 2 ? "快門命中" : "錯過快門");
        },
        status(x) { return !x.age && !x.count ? "立刻出重攻擊，費用 −2" : "快門已關閉"; }
      }),
    star("046","半血紅線",zero,"xeno-predator-hunt","hunter-rank-detector",
      "異形獵手的檢測器亮起紅燈。別眨眼，獵物快要跪下了。",
      "標記一敵。異化或後續出牌結算後，它首次存活且生命不高於一半時，穿甲 24。",{
        cast(x) {
          if (!x.target) return;
          x.m.prey = x.target.uid;
          checkPrey(x);
        },
        play:checkPrey,
        status(x) { return targetById(x,x.m.prey) ? "等獵物降至半血" : "狩獵結束"; }
      }),
    star("047","逆行針",medic,"dragon-vein-alchemy","bmw-weaver-needle",
      "程醫生把龍脈倒過來走，一根繡花針，兩邊同時縫。",
      "下一張支援牌結算後，把全隊實際回復的生命總量化成目標虛弱，最多 12，並穿甲 6。",{
        play(x) {
          if (x.card.type !== "support" || x.m.used || !x.target) return;
          x.m.used = true;
          const pulse = Math.min(12,Math.max(0,total(x,"hp") - x.before.hp));
          x.status("weak",pulse);
          x.hit(6,x.target,true);
          x.say("針路逆轉，虛弱 +" + pulse);
        },
        status(x) { return x.m.used ? "已收針" : "支援牌實療轉虛弱"; }
      }),
    star("048","交叉火線",zero,"qixing-sharingan-board","quad-tower-command-key",
      "七星棋盤上的四座塔只聽一把密鑰。試著把準星移開。",
      "架槍鎖敵。改攻別人時對鎖定者穿甲 18。若撐到下回合仍鎖定，自動穿甲 10。",{
        cast(x) { if (x.target) x.m.mark = x.target.uid; },
        play(x) { if (attack(x) && x.before.uid !== x.m.mark) releaseScope(x,18); },
        start(x) { if (x.age === 1) releaseScope(x,10); },
        status(x) { return targetById(x,x.m.mark) ? "換靶 18，等一回合 10" : "交叉射界已關閉"; }
      }),
    star("049","我沒有名字",zero,"darkmoon-truth","infinite-desert-eagle",
      "以暗月為門，以無限子彈為證。彈匣永遠不空，什麼得先歸零？",
      "第一次以 0 能量結束回合時，對生命值最低的敵人穿甲 22。",{
        end(x) {
          if (x.s.energy !== 0 || x.m.fired) return;
          x.m.fired = true;
          const foe = x.enemies.sort((a,b) => a.hp-b.hp)[0];
          x.hit(22,foe,true);
          x.say("第零發，送給" + foe.name);
        },
        status(x) { return x.m.fired ? "零點已過" : "耗盡能量再結束回合"; }
      }),
    star("050","點線魔眼・最後一眼",zero,"sharingan-getsuga","gauss-pistol",
      "月牙藏在瞳孔裡，高斯彈只須撞上那一點。誰還付得起睜眼的代價？",
      "最低血比隊員支付 8 生命，清空目標護甲並穿甲其生命上限的 1/8，向下取整，最多 32。若不足 9 血，該隊員改得 1 閃避。",{
        cast(x) {
          const ally = x.low, foe = x.target;
          if (!foe || !ally) return;
          if (!x.payHp(8,ally)) {
            x.evade(1,ally);
            x.say("別睜眼，閃避 +1");
            return;
          }
          const shot = Math.min(32,Math.floor(foe.maxHp/8));
          x.strip(foe.block,foe);
          x.hit(shot,foe,true);
          x.say("死點貫穿 " + shot);
        }
      }),

    star("051","穿楊・斜陽線",heng,"marked-nichirin","starscourge-greatbow",
      "把日輪的斑紋刻在碎星弓背上，夕陽只往右落。",
      "由目標向右穿過最多三名存活敵人，依序穿甲 16、10、6，不繞回。",{
        cast(x) {
          const rank = x.enemies;
          const i = rank.findIndex(e => e.uid === x.target?.uid);
          if (i < 0) return;
          const path = rank.slice(i,i+3);
          path.forEach((e,k) => x.hit([16,10,6][k],e,true));
          x.say("一箭穿過 " + path.length + " 敵");
        }
      }),
    star("052","回頭雁",yan,"spider-qi-step","ada-tactical-crossbow",
      "蛛絲牽住戰術弩矢，落空的那一截箭力，會回頭找誰？",
      "向目標射出 20 傷害。若擊殺，扣除耗去的敵甲與生命，剩餘箭力穿甲跳向左鄰，最左繞回最右。",{
        cast(x) {
          const foe = x.target;
          if (!foe) return;
          const rank = x.enemies;
          const left = rank[(rank.indexOf(foe)+rank.length-1) % rank.length];
          const spare = 20 - foe.block - foe.hp;
          x.hit(20,foe);
          if (foe.hp <= 0 && left !== foe && spare > 0) {
            x.hit(spare,left,true);
            x.say("回頭追上" + left.name + "，穿甲 " + spare);
          } else x.say("弩矢命中");
        }
      }),
    star("053","二矢爭鳴",heng,"electro-sharingan-judgment","thundering-pulse",
      "雷瞳裡映著兩支飛雷箭。讓它們相撞，還是分開引雷？",
      "記錄接下來兩張攻擊牌的目標。同一敵人仍存活則穿甲 23，不同敵人則全敵受 8 傷並加 3 虛弱。",{
        play(x) {
          if (!attack(x) || x.m.done) return;
          if (!x.m.first) { x.m.first = x.before.uid; return; }
          x.m.done = true;
          if (x.m.first === x.before.uid) {
            const foe = targetById(x,x.m.first);
            if (foe) x.hit(23,foe,true);
            x.say(foe ? "雙矢相撞，穿甲 23" : "箭下已無生還者");
          } else {
            x.aoe(8);
            for (const e of x.enemies) x.status("weak",3,e);
            x.say("分弦引雷，全敵虛弱 +3");
          }
        },
        status(x) { return x.m.done ? "" : x.m.first ? "第二矢，同敵穿甲，換敵引雷" : "等待第一矢"; }
      }),
    star("054","隔夜霜弦",heng,"geo-qi-contract","hawkeye-quiver",
      "岩契封住機關箭袋，只准最靠左的那支箭等到明天。",
      "本回合結束保留最左一張可用攻擊牌。下回合打出這一張，對其目標追加穿甲 16。",{
        end(x) {
          if (x.age) return;
          const item = arrows(x)[0];
          if (item && x.retain(item)) {
            x.m.arrow = item.uid;
            x.say("霜封「" + x.def(item).name + "」");
          } else x.say("空弦，沒有可留的箭");
        },
        play(x) {
          if (x.age !== 1 || x.item.uid !== x.m.arrow) return;
          delete x.m.arrow;
          const foe = targetById(x,x.before.uid);
          if (foe) x.hit(16,foe,true);
          x.say("霜弦已放");
        },
        status(x) {
          if (!x.age) return "把要保留的攻擊牌留在最左";
          const kept = x.hand.find(i => i.uid === x.m.arrow);
          return x.age === 1 && kept ? x.def(kept).name + " 追射 16" : "霜已融";
        }
      }),
    star("055","折返步",yan,"devil-bloodhound","odm-gear",
      "獵犬從纜繩間折返。原地站著的射手，最先被打中。",
      "換敵或先出非攻擊牌再攻擊，對新目標追射 8，最低血比隊員閃避 +1。最多觸發兩次。",{
        cast(x) { x.m.last = x.target?.uid || ""; x.m.moves = 2; },
        play(x) {
          if (!x.m.moves) return;
          if (!attack(x)) { x.m.last = ""; return; }
          const moved = x.before.uid !== x.m.last;
          x.m.last = x.before.uid;
          if (!moved) return;
          x.m.moves--;
          const foe = targetById(x,x.before.uid);
          if (foe) x.hit(8,foe);
          if (x.low) x.evade(1,x.low);
          x.say("換位掩護，閃避 +1");
        },
        status(x) { return x.m.moves ? (x.m.last ? "換靶或換牌型" : "攻擊可追射") + " ×" + x.m.moves : "折返完畢"; }
      }),
    star("056","分魂不分靶",yan,"sage-nine-tail","wing-shooter-pistols",
      "仙狐有九條尾巴，雙槍卻只有一個準星。分不完的魂要歸誰？",
      "把 23 點穿甲平均分給所有存活敵人，除不盡的餘數全歸指定目標。",{
        cast(x) {
          const rank = x.enemies, lead = x.target;
          if (!rank.length) return;
          const each = Math.floor(23/rank.length), extra = 23 % rank.length;
          for (const foe of rank) x.hit(each + (foe === lead ? extra : 0),foe,true);
          x.say("每敵穿甲 " + each + (extra ? "，主靶另加 " + extra : ""));
        }
      }),
    star("057","符箭逐魁",qi,"onmyo-sharingan-barrier","adeptus-talisman",
      "古物商把仙家符籙折成箭，在陰陽結界中專挑大個子。",
      "連發四支 6 傷符箭。每箭重新瞄準當下生命值最高者，同血時從左起。",{
        cast(x) {
          for (let i=0; i<4 && x.enemies.length; i++) {
            const foe = x.enemies.reduce((a,b) => a.hp >= b.hp ? a : b);
            x.hit(6,foe);
          }
          x.say("逐魁符散盡");
        }
      }),
    star("058","暮色箭幕",heng,"ackerman-titan-break","thunder-spear-pack",
      "反巨人的骨架能扛三束雷槍。天黑前，記得留幾支在手裡。",
      "本回合結束前，每張留在手上的可用攻擊牌射出 7 傷，最多三發。由目標向右輪射，越界繞回。",{
        end(x) {
          if (x.age) return;
          const count = Math.min(3,arrows(x).length);
          let i = x.enemies.indexOf(x.target);
          for (let n=0; n<count && x.enemies.length; n++) {
            i %= x.enemies.length;
            const foe = x.enemies[i];
            x.hit(7,foe);
            if (foe.hp > 0) i++;
          }
          x.say("收弓，留箭 " + count + " 支");
        },
        status(x) { return x.age ? "" : "結束時輪射 " + Math.min(3,arrows(x).length) + " 發"; }
      }),
    star("059","別再逃了，張恆",yan,"royal-ackerman","mikasa-red-scarf",
      "她把紅圍巾打成死結。皇家反制術教你擋得住箭，這次你還會跑嗎？",
      "下一張若為攻擊牌且目標正要攻擊或橫掃，追加穿甲 15 並蓄反擊 12。否則僅最低血比隊員閃避 +1。",{
        play(x) {
          if (x.count !== 1) return;
          if (attack(x) && ["attack","cleave"].includes(x.before.intent)) {
            const foe = targetById(x,x.before.uid);
            if (foe) x.hit(15,foe,true);
            x.counter(12);
            x.say("我留下。反擊 +12");
          } else {
            if (x.low) x.evade(1,x.low);
            x.say("背影又消失了");
          }
        }
      }),
    star("060","三矢・爆裂箭",heng,"saiyan-limit","hydra-shotgun",
      "三管霰彈槍怎會拉得開弓？突破極限的弓手，只問你肯犧牲多少支箭。",
      "先射 6 傷，再由右至左耗盡手上最多兩張可用攻擊牌，依序追射 12、24 傷。目標倒下便停。",{
        cast(x) {
          const foe = x.target;
          if (!foe) return;
          let power = 6;
          x.hit(power,foe);
          for (const item of arrows(x).reverse().slice(0,2)) {
            if (foe.hp <= 0 || !x.exhaust(item)) break;
            power *= 2;
            x.hit(power,foe);
          }
          x.say("末矢威力 " + power);
        }
      }),

    star("061","拔掉引信",gunner,"flame-truth-array","incendiary-magazine",
      "拉開煉金彈匣，焰之真理陣還在發燙。下一槍，等火再旺些？",
      "目標燃燒 +6。下次用攻擊牌打中存活的燃燒敵人，消耗其最多 10 燃燒，每點立刻穿甲 2。",{
        cast(x) { x.status("burn",6); },
        play(x) {
          if (!attack(x) || x.m.lit) return;
          const foe = targetById(x,x.before.uid);
          if (!foe?.burn) return;
          x.m.lit = true;
          const charge = -x.status("burn",-10,foe);
          x.hit(charge*2,foe,true);
          x.say("引信引爆，穿甲 " + charge*2);
        },
        status(x) { return x.m.lit ? "" : "攻擊燃燒敵人，立即引爆"; }
      }),
    star("062","以毒入藥",medic,"scarlet-symbiote","medical-nanites",
      "醫療機群替猩紅花授粉。傷員在等，何時採藥？",
      "目標中毒 +6。下一張支援牌可抽走所選敵人最多 8 毒，每 2 毒全隊治療 1，向上取整。",{
        cast(x) { x.status("poison",6); },
        play(x) {
          if (x.card.type !== "support" || !x.once("harvest")) return;
          const poison = -x.status("poison",-8);
          const heal = Math.ceil(poison/2);
          x.heal(heal);
          x.say(heal ? "藥成，全隊治療 " + heal : "這一株沒有毒");
        }
      }),
    star("063","火葬不留灰",qi,"yokai-blackfire-core","dragon-communion-seal",
      "妖核嵌進龍饗印記，先替最弱的祭品點燈。",
      "標記目標並加 5 燃燒。該敵倒下後，於出牌或敵方回合結算時，所有生還敵人燃燒 +7。",{
        cast(x) {
          if (!x.target) return;
          x.m.cinder = x.target.uid;
          x.status("burn",5);
        },
        play:spreadEmbers,
        end:spreadEmbers,
        afterEnemy:spreadEmbers,
        status(x) { return x.m.cinder ? "擊倒火種引燃其餘敵人" : ""; }
      }),
    star("064","不相容試劑",medic,"c-g-virus-stabilized","c-virus-antibody-serum",
      "穩定株與抗體同管注射。病歷上漏寫了禁忌：近火。",
      "目標中毒 +5。連續兩次回合末，毒與火均達 3 的敵人各消耗 3 毒、3 火並封鎖 1 次。",{
        cast(x) { x.status("poison",5); },
        end(x) {
          if (x.age > 1) return;
          let count = 0;
          for (const e of x.enemies) {
            if (e.burn < 3 || e.poison < 3) continue;
            x.status("burn",-3,e);
            x.status("poison",-3,e);
            x.status("stun",1,e);
            count++;
          }
          x.say("反應完成，封鎖 " + count + " 敵");
        },
        status(x) { return x.age <= 1 ? "回合末各需 3 毒、3 火" : "試劑失效"; },
        demo(x) { x.status("burn",5); }
      }),
    star("065","煙幕裡的休假",gunner,"hydro-blackfire-delusion","cleaner-mask-filter",
      "邪眼冒出的黑火被濾芯吞下，傭兵總算能喘口氣。",
      "抽走全敵各最多 5 燃燒，逐敵等量改為虛弱。每抽走 1 點，全隊減壓 2，最多減 18。無火時改給目標 5 燃燒。",{
        cast(x) {
          let smoke = 0;
          for (const e of x.enemies) {
            const n = -x.status("burn",-5,e);
            x.status("weak",n,e);
            smoke += n;
          }
          if (smoke) {
            const relief = Math.min(18,smoke*2);
            x.stress(-relief);
            x.say("濾芯排煙，全隊減壓 " + relief);
          } else {
            x.status("burn",5);
            x.say("借個火，燃燒 +5");
          }
        },
        demo(x) { x.status("burn",6); x.stress(20); }
      }),
    star("066","熔甲酸雨",gunner,"corrosive-blackfire","jaeger-plasma-cannon",
      "獵人機甲的電漿炮淋過腐蝕黑火，敵人的重甲成了毒源。",
      "全敵各熔解最多 20 甲。每失 2 甲中毒 +1，向上取整。無甲者改受 8 穿甲。",{
        cast(x) {
          let corrosion = 0;
          for (const e of x.enemies) {
            const armor = x.strip(20,e);
            if (armor) corrosion += x.status("poison",Math.ceil(armor/2),e);
            else x.hit(8,e,true);
          }
          x.say("酸雨落下，新增 " + corrosion + " 毒");
        },
        demo(x) { if (x.target) x.target.block += 30; }
      }),
    star("067","冰火三診",medic,"blood-virus-core","tanden-elixir-vial",
      "逆種血核泡進仙藥瓶，醫生只給三次換方的機會。",
      "接下來三張牌，攻擊牌給目標 4 火，其他牌給 4 毒。若與上一張給的狀態不同，另加 3 虛弱。",{
        play(x) {
          if (x.count > 3 || !x.target) return;
          const key = attack(x) ? "burn" : "poison";
          const changed = x.m.last && key !== x.m.last;
          x.status(key,4);
          if (changed) x.status("weak",3);
          x.m.last = key;
          x.say((key === "burn" ? "燃燒 +4" : "中毒 +4") + (changed ? "，虛弱 +3" : ""));
        },
        status(x) { return x.count < 3 ? "餘 " + (3-x.count) + " 診，攻擊給火，其餘給毒" : ""; }
      }),
    star("068","黑日風向儀",qi,"black-sun-breath","flame-alchemy-gloves",
      "黑日呼吸牽引氣流，火布手套指向哪裡，哪裡就成了煙囪。",
      "全敵中毒 +2。本回合結束，從其他存活敵人各抽最多 3 毒、3 火移到所選目標。僅剩一敵時，將其毒複製為燃燒，最多 6。",{
        cast(x) { for (const e of x.enemies) x.status("poison",2,e); },
        end(x) {
          if (x.age || !x.target) return;
          const target = x.target;
          if (x.enemies.length === 1) {
            const n = x.status("burn",Math.min(target.poison,6));
            x.say("孤焰，燃燒 +" + n);
            return;
          }
          for (const e of x.enemies) {
            if (e === target) continue;
            for (const key of ["burn","poison"]) x.status(key,-x.status(key,-3,e),target);
          }
          x.say("風眼移向" + target.name);
        }
      }),
    star("069","病號餐・不含解藥",medic,"hells-paradise-main-god-mutation","cream-puff-box",
      "程醫生從地獄樂園帶回一盒奶油泡芙，指定讓懂得自救的病號先吃。",
      "目標中毒 +4。連續三次回合末添 1 毒。若它打算防禦或再生，改為封鎖 1、全隊治療 7 並停藥。",{
        cast(x) {
          if (!x.target) return;
          x.m.patient = x.target.uid;
          x.status("poison",4);
        },
        end(x) {
          const e = targetById(x,x.m.patient);
          if (x.age > 2 || !e) return;
          if (["guard","regen"].includes(x.intent(e).kind)) {
            x.status("stun",1,e);
            x.heal(7);
            delete x.m.patient;
            x.say("病人暫停自救，隊員先吃解藥");
          } else {
            x.status("poison",1,e);
            x.say("加餐，中毒 +1");
          }
        },
        status(x) { return x.m.patient && x.age <= 2 ? "病號觀察剩 " + (3-x.age) + " 次" : "已停藥"; }
      }),
    star("070","誰在彈藥庫放煙火",gunner,"firework-black-sun","thunderpoon-rack",
      "雷矛架旁一朵黑日煙火。霸王說只試一發，你信嗎？",
      "攻擊牌給目標 2 火。打出非攻擊牌後，若全敵燃燒合計達 10，清空燃燒、群體穿甲 24、全隊壓力 +6，效果結束。",{
        play(x) {
          if (x.m.exploded) return;
          if (attack(x)) x.status("burn",2);
          else igniteDepot(x);
        },
        status(x) {
          if (x.m.exploded) return "彈藥庫已炸毀";
          const n = fireTotal(x);
          return n >= 10 ? "出非攻擊牌引爆" : "引爆進度 " + n + " / 10";
        }
      }),

    star("071","共感艙・平衡閥",pilot,"jaeger-super-serum","neural-drift-rig",
      "兩名超兵在共感艙裡心跳同步，誰來接最後一片裝甲？",
      "收回存活隊員現有護甲，添 12 後平均分配。除不盡的護甲交給最低血比隊員。",{
        cast(x) {
          const crew = x.allies;
          if (!crew.length) return;
          const pool = total(x,"block")+12;
          const each = Math.floor(pool/crew.length);
          const low = x.low;
          for (const a of crew) x.block(each - a.block + (a === low ? pool % crew.length : 0),a);
          x.say("共感完成，每人至少 " + each + " 甲");
        }
      }),
    star("072","刺蝟拒馬",gunner,"chrome-g-virus-frame","soft-hedgehog-armor",
      "重鉻骨架披上長刺軟甲，讓第一個靠近的傢伙來驗貨。",
      "每名生還者交出最多 4 甲。蓄反擊 6，交出的每點護甲另加 2 反擊。",{
        cast(x) {
          let spikes = 6;
          for (const a of x.allies) spikes += 2 * Math.min(4,a.block);
          x.block(-4);
          x.counter(spikes);
          x.say("拒馬展開，反擊 +" + spikes);
        }
      }),
    star("073","痛覺記憶體",pilot,"kaiju-super-soldier-core","cyberskeleton-frame",
      "怪獸核心把每一道駕駛艙裂痕都傳給骨架，下一輪會長出什麼？",
      "本輪敵方行動期間，記下我方生命總損失。下回合最低血比隊員獲得 8 加等量護甲，最多 30。",{
        end(x) { if (!x.age) x.m.hp = total(x,"hp"); },
        afterEnemy(x) {
          if (!x.age) x.m.loss = Math.max(0,x.m.hp-total(x,"hp"));
        },
        start(x) {
          if (x.age !== 1 || !x.low) return;
          const plates = Math.min(30,8+x.m.loss);
          x.block(plates,x.low);
          x.say("骨架再生，" + x.low.name + " 護甲 +" + plates);
        }
      }),
    star("074","壓槍掩護",gunner,"living-weapon-super-soldier","bsaa-assault-kit",
      "九十九把槍都開了靈智，卻只肯聽那個背著突擊包的傭兵。",
      "接下來兩張攻擊牌，替當時護甲最少者加 8 甲。每張若實付至少 2 能量，另蓄反擊 8。",{
        cast(x) { x.m.salvos = 2; },
        play(x) {
          if (!attack(x) || !x.m.salvos || !x.allies.length) return;
          const ally = x.allies.reduce((a,b) => a.block <= b.block ? a : b);
          x.block(8,ally);
          if (x.paid >= 2) x.counter(8);
          x.m.salvos--;
          x.say("掩護" + ally.name + (x.paid >= 2 ? "，反擊 +8" : ""));
        },
        status(x) { return x.m.salvos ? "掩護射擊還有 " + x.m.salvos + " 次" : ""; }
      }),
    star("075","廢鐵發電機",pilot,"jinki-inner-qi-repair","rudo-jinki-gloves",
      "人器手套有個壞習慣，連戰後要丟掉的裝甲也撿回來修。",
      "本輪敵方行動後，每剩 8 點全隊護甲，下回合多 1 能量，最多 2。",{
        afterEnemy(x) { if (!x.age) x.m.cells = Math.min(2,Math.floor(total(x,"block")/8)); },
        start(x) {
          if (x.age !== 1) return;
          x.energy(x.m.cells);
          x.say("回收廢鐵，能量 +" + x.m.cells);
        },
        status(x) { return x.age ? "" : "敵方行動後每剩 8 甲可發電"; }
      }),
    star("076","東皇鐘・守夜人",qi,"onmyo-sharingan-barrier","donghuang-bell",
      "鑑定師在古鐘裡畫滿陰陽眼。若天亮前沒人流血，鐘聲會報喜。",
      "本輪敵方行動期間全隊無人損血，下回合多抽 2、共鳴 +1。否則改蓄反擊 14。",{
        end(x) { if (!x.age) x.m.watch = total(x,"hp"); },
        afterEnemy(x) { if (!x.age) x.m.safe = total(x,"hp") >= x.m.watch; },
        start(x) {
          if (x.age !== 1) return;
          if (x.m.safe) {
            x.resonance(1);
            x.draw(2);
            x.say("平安鐘響，抽 2、共鳴 +1");
          } else {
            x.counter(14);
            x.say("警鐘響起，反擊 +14");
          }
        }
      }),
    star("077","脈衝蓄電池",pilot,"mako-devil-drive","arc-reactor-core",
      "把魔晄灌進方舟反應爐。今晚肯熄掉幾盞燈，明早就有幾格電。",
      "異化後立即封存最多 3 點剩餘能量。每存 1 點全隊護甲 +4，下回合歸還全部封存能量。",{
        cast(x) {
          x.m.reserve = Math.min(3,x.s.energy);
          x.payEnergy(x.m.reserve);
          x.block(x.m.reserve*4);
          x.say("封存 " + x.m.reserve + " 能量");
        },
        start(x) {
          if (x.age !== 1) return;
          x.energy(x.m.reserve);
          x.say("反應爐釋能 +" + x.m.reserve);
        }
      }),
    star("078","裝甲也是彈藥",gunner,"super-gamma-warform","max-double-barrel",
      "雙管霰彈槍塞不下綠巨人的拳頭，那就塞進下一面盾的影子。",
      "後續首次有牌令我方總護甲淨增加，對該牌目標追加等量穿甲，最多 18。保留新增護甲。",{
        play(x) {
          const armor = total(x,"block") - x.before.block;
          const foe = targetById(x,x.before.uid);
          if (x.m.spent || armor <= 0 || !foe) return;
          x.m.spent = true;
          x.hit(Math.min(18,armor),foe,true);
          x.say("裝甲投射，穿甲 " + Math.min(18,armor));
        },
        status(x) { return x.m.spent ? "" : "下一張加甲牌可投射"; }
      }),
    star("079","車頂也算座位",pilot,"chrome-g-virus-frame","war-rig-armored-cab",
      "重鉻骨架擠進了戰爭車。羅甘道說駕駛艙還坐得下兩個，剩下的抓緊。",
      "生命比例最低的兩名隊員各獲 1 閃避。其餘隊員各加 9 甲、壓力 +3。",{
        cast(x) {
          const crew = x.allies.sort((a,b) => a.hp/a.maxHp-b.hp/b.maxHp);
          const seats = crew.slice(0,2);
          for (const a of seats) x.evade(1,a);
          for (const a of crew.slice(2)) {
            x.block(9,a);
            x.stress(3,a);
          }
          x.say("艙內：" + seats.map(a => a.name).join("、"));
        }
      }),
    star("080","無限彈藥・槍管另計",gunner,"fire-force-main-god-mutation","infinite-desert-eagle",
      "霸王把無限沙鷹借給消防隊。主神退回了保養單，上面只圈著第三槍。",
      "接下來三張攻擊牌各掃射全敵 4 傷。第三槍熔膛，全敵燃燒 +6，全隊壓力 +8。",{
        cast(x) { x.m.heat = 0; },
        play(x) {
          if (!attack(x) || x.m.heat >= 3) return;
          x.aoe(4);
          if (++x.m.heat === 3) {
            for (const e of x.enemies) x.status("burn",6,e);
            x.stress(8);
            x.say("報銷不受理，槍管熔毀");
          } else x.say("槍管溫度 " + x.m.heat + " / 3");
        },
        status(x) { return x.m.heat < 3 ? "再攻擊 " + (3-x.m.heat) + " 次熔膛" : "槍管已熔毀"; }
      })

  ]);

  function checkPrey(x) {
    const foe = targetById(x,x.m.prey);
    if (!foe || foe.hp*2 > foe.maxHp) return;
    delete x.m.prey;
    x.hit(24,foe,true);
    x.say("紅線觸發，穿甲 24");
  }
  function releaseScope(x,amount) {
    const foe = targetById(x,x.m.mark);
    if (!foe) return;
    delete x.m.mark;
    x.hit(amount,foe,true);
    x.say("交叉火線，穿甲 " + amount);
  }
  function spreadEmbers(x) {
    if (!x.m.cinder || targetById(x,x.m.cinder)) return;
    delete x.m.cinder;
    for (const e of x.enemies) x.status("burn",7,e);
    x.say("火種殞落，餘眾燃燒 +7");
  }
  function fireTotal(x) { return x.enemies.reduce((sum,e) => sum + e.burn,0); }
  function igniteDepot(x) {
    if (fireTotal(x) < 10) return;
    x.m.exploded = true;
    for (const e of x.enemies) x.status("burn",-e.burn,e);
    x.aoe(24,true);
    x.stress(6);
    x.say("全庫殉爆，全敵穿甲 24");
  }
})(globalThis);
