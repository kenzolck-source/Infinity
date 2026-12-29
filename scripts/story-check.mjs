import assert from "node:assert/strict";
import "../src/story-setting.js";

// Exercise both the short voyage (intercom at the miniboss) and a longer one,
// without tying the checks to a particular map seed or the wording of dialogue.
function inspectVoyage(inspect, stops) {
  const layers = stops.map((type, index) => [0, 1, 2].map(lane => ({ type, layer: index + 1, lane })));
  const state = { run: { scenarioId: "alien", currentLayer: 0, map: { layers } } };
  const read = node => inspect("alien", node, state);
  assert.equal(inspect("juon", layers[0][0], state), null);
  assert.equal(read(layers.at(-1)[0]), null, "The final hold must not be revealed at landing");
  const clues = new Map();
  for (const [index, nodes] of layers.entries()) {
    state.run.currentLayer = index;
    const before = structuredClone(state);
    for (const clue of nodes.map(read).filter(Boolean)) {
      assert.ok(clue.key && clue.label && clue.title && clue.text, "An inspection needs its illustration key and copy");
      clues.set(clue.key, [clue.label, clue.title, clue.text].join(" "));
    }
    assert.deepEqual(state, before, "Inspecting a clue must not advance the run");
  }
  const order = [...clues.keys()];
  assert.ok(order.indexOf("intercom") < order.indexOf("bridge"), "Discover the red key before the call");
  assert.match(clues.get("intercom"), /21.*(46|四十六).*27/);
  assert.match(clues.get("bridge"), /27.*控制室/);
  assert.match(clues.get("armoury"), /17.*武器庫/);
  assert.match(clues.get("hold"), /2.*倉庫/);
  return clues;
}

export function verifyStorySetting(core = globalThis.MainGodCore) {
  const { tutorial, alien } = core.scenariosById;
  const { transfer, inspect } = globalThis.MainGodSetting;
  assert.equal(transfer.columns, 20);
  assert.equal(transfer.seconds, 30);
  assert.equal(tutorial.watch.countdown, "03:07:00");
  assert.match(tutorial.watch.target, /馬修.*艾迪森/);
  assert.match(tutorial.intro, /七|7/);
  assert.equal(alien.watch.countdown, null);
  assert.match(alien.watch.objective, /消滅.*異形/);
  const briefing = [alien.intro, alien.eventText, alien.opening.premise, ...alien.opening.dialogue.map(s => s.line)].join(" ");
  assert.match(briefing, /十五|15/);
  assert.match(briefing, /十一|11/);
  assert.doesNotMatch(briefing, /撤離訊號|諾斯特羅莫殘骸/);

  inspectVoyage(inspect, ["battle", "miniboss", "event", "camp", "boss"]);
  const clues = inspectVoyage(inspect, ["battle", "event", "battle", "miniboss", "elite", "camp", "battle", "boss"]);
  assert.match(clues.get("watch"), /異形/);
  assert.match(clues.get("crew"), /十一|11/);
  assert.match(clues.get("hull"), /鋼/);
  assert.match(clues.get("nest"), /15.*通道/);
}
