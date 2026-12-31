import assert from "node:assert/strict";
import "../src/armory.js";

export function verifyArmory({core, data, addCharacter}) {
  const armory = globalThis.MainGodArmory.create({
    core, data, face:id=>id, equipmentArt:id=>id, rarityLabel:key=>key,
    escapeHtml:value=>String(value).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;")
  });
  const draw = (s,focus="zero")=>{
    armory.reset();
    return armory.render(s,s.party.filter(m=>m.id!=="player-avatar"),focus);
  };
  const entry = (equipmentId,instanceId,upgraded=false)=>({equipmentId,instanceId,upgraded});
  const s = core.createPracticeState();
  addCharacter(s,"chu-xuan");
  addCharacter(s,"zhang-heng",false);
  s.equipmentInventory = [entry("anti-materiel-rifle","rifle"),entry("gauss-pistol","sidearm"),
    entry("gauss-pistol","other",true),entry("tactical-battery","battery")];
  s.equipped = {zero:"sidearm","zhang-heng":"other"};
  s.playerGrowth.supportEquipmentIds = ["battery"];
  const original = structuredClone(s);
  const preview = draw(s);
  assert.deepEqual(s,original,"Viewing equipment must not change a save or its party order.");
  assert.match(preview,/高斯手槍.*換裝後.*額外傷害.*\+11.*\+15.*穿透護甲.*無.*有/s);
  assert.match(preview,/火控統御.*×1\.5.*替零點換裝/s);
  assert.match(preview,/高斯手槍\+ · rare · 張恆/);
  assert.match(preview,/3 \/ 4/);
  assert.match(draw(s,"zhang-heng"),/候補.*\+17.*出戰並存活/s);
  const noBond=structuredClone(s);
  noBond.party.find(m=>m.id==="chu-xuan").active=false;
  const base=draw(noBond);
  assert.match(base,/額外傷害.*\+7.*\+10/s);
  assert.doesNotMatch(base,/已計入槍械加成/);
  const moved = core.setCustomSupportEquipment(s,1,"sidearm");
  assert.match(draw(moved),/高斯手槍 · rare · 支援 2/);
  assert.match(draw(moved),/2 \/ 2/);
  assert.equal(moved.equipped["zhang-heng"],"other");
  const armed = core.equipItem(moved,"zero","rifle");
  assert.match(draw(armed),/data-confirm disabled/);
  assert.doesNotMatch(draw(armed),/換裝比較/);
  const swapped = core.equipItem(armed,"zero","sidearm");
  assert.match(draw(swapped),/支援槽 2.*未裝備/s);
  assert.equal(swapped.equipped["zhang-heng"],"other");
  const alone = {...s,party:s.party.filter(m=>m.id==="player-avatar"),equipped:{}};
  assert.match(draw(alone),/放入支援槽 1/);
  assert.match(draw({...alone,playerGrowth:{},equipmentInventory:[]}),/還沒有裝備/);
  const all = {...alone,playerGrowth:{},equipmentInventory:data.equipment.map((item,i)=>entry(item.id,"item-"+i))};
  assert.equal(draw(all).match(/ data-gear=/g).length,data.equipment.length);
  for (const gear of all.equipmentInventory) {
    const html = draw({...alone,playerGrowth:{},equipmentInventory:[gear]});
    assert.doesNotMatch(html,/NaN|undefined|null|Infinity/);
    assert.match(html,/data-confirm /);
  }
}
