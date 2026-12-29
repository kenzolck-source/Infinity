(function (global) {
  "use strict";
  const core = global.MainGodCore;
  const api = core.fusionRuntime;
  const list = [], ids = new Map(), picks = new Map();
  const key = pick => [pick.mentorId,pick.mutationId,pick.gearType].join("/");
  const byId = id => ids.get(id);
  const match = pick => pick && picks.get(key(pick));
  const hooks = ["cast","play","end","afterEnemy","start","cost","status","demo"];
  const integer = n => Number.isFinite(n) ? Math.trunc(n) : 0;
  const amount = n => Math.max(0,integer(n));
  const eligible = s => s.screen==="combat" && core.getLivingEnemies(s).length && core.getAliveActiveParty(s).length;

  function register(rows) {
    for (const r of rows) {
      const invalid = !/^(0[0-9]{2}|100)$/.test(r.id) || r.id==="000" || typeof r.id!=="string" ||
        !core.charactersById[r.mentorId] || !core.customMutationsById[r.mutationId] || !core.equipmentById[r.gearType] ||
        ![r.name,r.family,r.hint,r.text].every(t=>typeof t==="string" && t.trim()) || typeof r.secret!=="boolean" ||
        !hooks.slice(0,6).some(h=>typeof r[h]==="function") || hooks.some(h=>r[h]!=null && typeof r[h]!=="function");
      if (invalid || ids.has(r.id) || picks.has(key(r))) {
        throw new Error("Invalid or duplicate fusion #"+r.id+" ("+key(r)+")");
      }
      const recipe = Object.freeze(r);
      ids.set(r.id,recipe);
      picks.set(key(r),recipe);
      list.push(recipe);
    }
    list.sort((a,b)=>Number(a.id)-Number(b.id));
  }

  // Only primitives and each recipe's little notebook go into a save. Combat
  // properties are getters: death, phase changes and retargeting take effect
  // between hits, including inside a single recipe.
  function context(s,recipe,run,event={}) {
    const currentEnemy = ref => ref && s.activeEnemies.find(e=>e.hp>0 && e.uid===(ref.uid ?? ref));
    const currentAlly = ref => ref && core.getAliveActiveParty(s).find(a=>a.id===(ref.id ?? ref));
    function adjust(obj,k,n,limit=Number.MAX_SAFE_INTEGER) {
      if (!obj) return 0;
      const old = integer(obj[k]);
      obj[k] = Math.max(0,Math.min(limit,old+integer(n)));
      return obj[k]-old;
    }
    function team(k,n,ally) {
      const units = ally===undefined ? core.getAliveActiveParty(s) : [currentAlly(ally)].filter(Boolean);
      return units.reduce((sum,a)=>sum+adjust(a,k,n,k==="stress"?100:k==="hp"?a.maxHp:undefined),0);
    }
    function move(item,from,to) {
      if (!item?.uid) return false;
      const i = from.findIndex(t=>t.uid===item.uid);
      if (i<0 || to.some(t=>t.uid===item.uid)) return false;
      const t = from[i];
      if (to===s.hand && t.ownerId && !currentAlly(t.ownerId)) return false;
      run.keep = run.keep.filter(uid=>uid!==t.uid);
      to.push(...from.splice(i,1));
      return true;
    }
    const x = {
      s,recipe,m:run.m,turn:s.turn,age:s.turn-run.turn,count:run.count,index:s.turnStats.cardsPlayed,
      card:event.card || null,item:event.item || null,paid:event.paid || 0,before:event.before || {},
      get allies(){ return core.getAliveActiveParty(s); },
      get enemies(){ return core.getLivingEnemies(s); },
      get low(){ return x.allies.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0] || null; },
      get target(){ return currentEnemy(event.before?.uid || s.selectedTargetId) || x.enemies[0] || null; },
      get hand(){ return s.hand; },
      def:item=>item && core.effectiveCard(item),
      intent(enemy=x.target){ return enemy?.intents?.length ? core.getEnemyIntent(enemy) : {}; },
      once(key,perTurn=false){
        const k = (perTurn?"turn/":"fight/")+key;
        const value = perTurn?s.turn:1;
        if (run.once[k]===value) return false;
        run.once[k] = value;
        return true;
      },
      say(message){
        if (!message) return;
        run.last = String(message);
        run.serial++;
        s.log = api.appendLog(s.log,"「"+recipe.name+"」"+run.last);
      },
      hit(n,enemy=x.target,pierce=false) {
        const foe = currentEnemy(enemy);
        if (!foe || !amount(n)) return 0;
        return api.damageEnemy(s,foe.uid,amount(n),recipe.name,{pierce}) || 0;
      },
      aoe(n,pierce=false){ return x.enemies.reduce((sum,foe)=>sum+x.hit(n,foe,pierce),0); },
      status(k,n,enemy=x.target) {
        return ["burn","poison","weak","stun"].includes(k) ? adjust(currentEnemy(enemy),k,n) : 0;
      },
      strip(n,enemy=x.target){ return Math.abs(adjust(currentEnemy(enemy),"block",-amount(n))); },
      shift(n,enemy=x.target){
        const foe = currentEnemy(enemy);
        const steps = foe?.intents?.length;
        if (!steps) return false;
        foe.intentIndex = ((foe.intentIndex + integer(n))%steps + steps)%steps;
        return true;
      },
      block:(n,a)=>team("block",n,a),
      heal:(n,a)=>team("hp",amount(n),a),
      stress:(n,a)=>team("stress",n,a),
      evade:(n,a)=>team("evade",n,a),
      payHp(n,ally=x.low) {
        const a = currentAlly(ally);
        if (!a || !Number.isInteger(n) || n<0 || a.hp<=n) return false;
        a.hp -= n;
        if (n) api.recordHit(s,{characterId:a.id,loss:n,absorbed:0,source:recipe.name});
        return true;
      },
      counter:n=>adjust(s.combatFlags,"counter",n),
      energy:n=>adjust(s,"energy",n),
      resonance:n=>adjust(s.combatFlags,"resonance",n,core.resonanceLimit),
      payEnergy(n) {
        if (!Number.isInteger(n) || n<0 || s.energy<n) return false;
        s.energy -= n;
        return true;
      },
      draw(n=1){
        const before = s.hand.length;
        api.drawCards(s,amount(n));
        return s.hand.slice(before);
      },
      discard:item=>move(item,s.hand,s.discardPile),
      exhaust:item=>move(item,s.hand,s.exhaustedPile) || move(item,s.discardPile,s.exhaustedPile),
      recall:item=>move(item,s.discardPile,s.hand),
      retain(item){
        if (!item || !s.hand.some(t=>t.uid===item.uid) || run.keep.includes(item.uid)) return false;
        run.keep.push(item.uid);
        return true;
      }
    };
    return x;
  }

  function snapshot(s,card,target) {
    if (!card.fusionId && !s.combatFlags.fusion) return null;
    const team = core.getAliveActiveParty(s);
    return {
      energy:s.energy,handSize:s.hand.length,turn:s.turn,uid:target?.uid,
      block:team.reduce((sum,a)=>sum+a.block,0),hp:team.reduce((sum,a)=>sum+a.hp,0),
      enemyBlock:target?.block || 0,enemyHp:target?.hp || 0,intent:target?core.getEnemyIntent(target).kind:""
    };
  }

  const initial = (s,recipe)=>({id:recipe.id,turn:s.turn,count:0,once:{},keep:[],m:{},serial:0,last:""});
  function demo(s,recipe,sequence=[]) {
    if (!s.practice || !recipe?.demo) return;
    recipe.demo(context(s,recipe,initial(s,recipe)),sequence);
  }
  function afterPlay(s,item,card,paid,before) {
    if (!before) return;
    const event = {item,card,paid,before};
    const current = s.combatFlags.fusion;
    if (current) {
      current.count++;
      current.keep = current.keep.filter(uid=>uid!==item.uid);
      const recipe = byId(current.id);
      recipe?.play?.(context(s,recipe,current,event));
      return;
    }
    const recipe = byId(card.fusionId);
    if (!recipe || !card.legend || s.combatFlags.captain?.uid!==item.uid) return;
    const run = s.combatFlags.fusion = initial(s,recipe);
    const x = context(s,recipe,run,event);
    if (!s.practice && s.run && s.campaign?.tutorialComplete) {
      const captain = s.playerGrowth.captain ||= {};
      const seen = Array.isArray(captain.discovered) ? captain.discovered : [];
      if (!seen.includes(recipe.id)) {
        captain.discovered = [...seen,recipe.id];
        run.newDiscovery = true;
      }
    }
    s.log = api.appendLog(s.log,(run.newDiscovery?"新收藏　":"星圖融合　")+"「"+recipe.name+"」"+recipe.hint);
    run.serial++;
    run.last = recipe.hint;
    recipe.cast?.(x);
  }
  function phase(s,hook) {
    const current = s.combatFlags.fusion;
    const recipe = current && byId(current.id);
    if (recipe?.[hook] && eligible(s)) recipe[hook](context(s,recipe,current));
  }
  function cost(s,item,card,n) {
    const current = s.combatFlags.fusion;
    const recipe = current && byId(current.id);
    if (!recipe?.cost || s.screen!=="combat") return n;
    const next = recipe.cost(context(s,recipe,current,{item,card}),Math.max(0,n));
    return Number.isFinite(next) ? amount(next) : n;
  }
  function status(s) {
    const current = s.combatFlags?.fusion;
    const recipe = current && byId(current.id);
    if (!recipe) return "";
    return recipe.status ? recipe.status(context(s,recipe,current)) || "已發動" : current.last || recipe.hint;
  }

  global.MainGodFusion = {register,list,match,byId,snapshot,afterPlay,phase,cost,status,demo};
})(globalThis);
