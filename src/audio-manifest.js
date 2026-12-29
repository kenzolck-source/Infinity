(function (global) {
  const root = "./src/assets/audio/";
  const effect = (id, volume, rateJitter = 0, duck = 0, cooldown = 55) => ({
    src: root + "fx-" + id + ".wav", volume, rateJitter, duck, cooldown
  });
  const score = (id, title, volume) => ({ src: root + "score-" + id + ".mp3", title, volume });

  global.MainGodAudioManifest = {
    events: {
      "lobby.zheng": { src:root + "voice-zheng.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.zhan": { src:root + "voice-zhan.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.zero": { src:root + "voice-zero.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.heng": { src:root + "voice-heng.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.ying": { src:root + "voice-ying.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.burst": { src:root + "voice-burst.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "lobby.chu": { src:root + "voice-chu.wav", volume:1, speech:true, cooldown:0, rateJitter:0 },
      "page.television": effect("television", 0.72),
      "page.paper": effect("paper", 0.71, .05),
      "page.beep": effect("beep", 0.57),
      "page.crack": effect("crack", 0.94),
      "page.pulse": effect("pulse", 0.8),
      "page.rail": effect("rail", 0.32),
      "ui.menu": effect("menu", .47, .03, 0, 95),
      "story.arrival": effect("arrival", .74),
      "story.decision": effect("decision", .62, .025),
      "story.bulkhead": effect("door", .64, .01),
      "hub.buy": effect("buy", .7, .025),
      "hub.equip": effect("equip", .69, .025),
      "hub.growth": effect("growth", .77, .01, .24, 300),
      "queen.roar": effect("roar", .68, .02, .26, 950),
      "queen.slash": effect("lash", .76, .035),
      "queen.hurt": effect("hurt", .46, .075, 0, 850),
      "queen.vanish": effect("vanish", .72, 0, .22),
      "card.pick": effect("pick", .39, .06, 0, 140),
      "card.turn": effect("turn", .56, .045),
      "card.draw": effect("deal", .66, .04, 0, 165),
      "card.sweep": effect("sweep", .57, .04),
      "card.reward": effect("reward", .67, .02),
      "card.play.attack": effect("release", .72, .06),
      "card.play.guard": effect("guard", .74, .03),
      "card.play.support": effect("heal", .75, .03),
      "card.play.tactic": effect("tactic", .68, .035),
      "energy.charge": effect("charge", .53, .03),
      "energy.full": effect("full", .68, 0, .2, 600),
      "skill.blade": effect("drawblade", .69, .03),
      "skill.tide": effect("tide", .86, .025, .28),
      "skill.wind": effect("wind", .69, .03),
      "skill.burst": effect("burst", .91, .025, .35),
      "skill.spell": effect("spell", .75, .01),
      "skill.pierce": effect("pierce", .9, .02, .33),
      "skill.gun": effect("gun", .81, .04, .3),
      "combat.hit.light": effect("hit", .8, .07, .14),
      "combat.hit.heavy": effect("heavy", .91, .04, .35),
      "combat.hit.aoe": effect("area", .82, .04, .31),
      "combat.parry": effect("parry", .71, .05),
      "combat.enemy.break": effect("shatter", .73, .04, .27),
      "combat.victory": effect("clear", .96, 0, .54),
      "combat.defeat": effect("fall", .96, 0, .54)
    },
    music: {
      "music.opening": score("rift", "彼岸來訊", .53),
      "music.comic": score("carriage", "末班列車", .81),
      "music.hub": score("sanctum", "歸來的光", .67),
      "music.map": score("descent", "未明航道", .71),
      "music.combat": score("battle", "逆流突圍", .59),
      "music.boss": score("queen", "巢心決戰", .56)
    }
  };
})(globalThis);
