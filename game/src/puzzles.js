// The Saltlight Inn — Second Bell: the story puzzle chain.
// One job: what happens when Wren uses an object on a hotspot, or uses a
// hotspot bare-handed. Every step is solved from the story, never by
// combining random objects. Walk-then-act is one gesture: a click queues
// the deed, Wren walks over, and it fires on arrival.

import { HOTSPOTS, ITEMS } from './config.js';
import { BRAM_LINES, EXAMINE_LINES, CELLAR_THOUGHTS, WRONG_USE } from './dialogue.js';
import { giveItem, takeItem, chainStep } from './state.js';

/** Hotspots Wren can see right now (the brass key only after the cat is fed). */
export function visibleHotspots(state) {
  const list = HOTSPOTS[state.scene].slice();
  if (state.scene === 'inn' && state.flags.catFed && !state.flags.keyTaken) {
    list.push({ id: 'key', label: 'Brass key', verb: 'Take', rect: [414, 492, 56, 28], standX: 470 });
  }
  return list;
}

/** Find a visible hotspot by id, or null. */
export function hotspotById(state, id) {
  return visibleHotspots(state).find((h) => h.id === id) || null;
}

/** Bram's line for the chain step Wren has reached. */
export function bramLineFor(state) {
  const step = chainStep(state);
  if (state.won) return BRAM_LINES.win;
  if (step >= 7) return BRAM_LINES.lampLit;
  if (step >= 6) return BRAM_LINES.lampOiled;
  if (step >= 5) return BRAM_LINES.cellarLooted;
  if (step >= 4) return BRAM_LINES.hatchOpen;
  if (step >= 3) return BRAM_LINES.keyTaken;
  if (step >= 2) return BRAM_LINES.catFed;
  return BRAM_LINES.intro;
}

/** Set the dialogue box. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** The cursor label for a hotspot: what clicking will do, before you click. */
export function cursorLabel(state, hotspot) {
  const item = state.selected ? ITEMS[state.selected] : null;
  if (item) {
    if (hotspot.id === 'moss' && state.selected === 'fish') return 'Feed Moss the dried fish';
    if (hotspot.id === 'hatch' && state.selected === 'key') return 'Unlock the cellar hatch';
    if (hotspot.id === 'lamp' && state.selected === 'oil') return 'Oil the storm lamp';
    if (hotspot.id === 'lamp' && state.selected === 'striker') return 'Strike the lamp alight';
    return `Use ${item.name} on ${hotspot.label}`;
  }
  if (hotspot.id === 'bram') return 'Talk to Bram';
  if (hotspot.id === 'hatch') return state.flags.hatchOpen ? 'Go down to the cellar' : 'Open the cellar hatch';
  if (hotspot.id === 'lamp') return state.flags.lampLit ? 'Look at the storm lamp' : 'Light the storm lamp';
  if (hotspot.id === 'bell') return 'Ring the rope bell';
  if (hotspot.id === 'key') return 'Take the brass key';
  if (hotspot.id === 'stairs') return 'Climb the stairs up';
  if (hotspot.id === 'kit') return 'Search the keeper’s kit';
  if (hotspot.id === 'oilshelf') return 'Take an oil can';
  return `Look at ${hotspot.label}`;
}

/** Queue a click: Wren walks to the hotspot, then the deed fires. */
export function clickHotspot(state, hotspot) {
  state.pending = { hotspotId: hotspot.id, itemId: state.selected };
  state.wren.targetX = hotspot.standX;
  state.narration = '';
}

/** Wren has arrived: fire the queued deed, once. Returns a sound name. */
export function arriveAndAct(state) {
  const deed = state.pending;
  state.pending = null;
  if (!deed) return null;
  if (deed.itemId) return useItemOn(state, deed.hotspotId, deed.itemId);
  return useHotspotBare(state, deed.hotspotId);
}

/** Use an inventory object on a hotspot. Returns a sound name. */
export function useItemOn(state, hotspotId, itemId) {
  const f = state.flags;
  if (hotspotId === 'moss' && itemId === 'fish' && !f.catFed) {
    f.catFed = true;
    takeItem(state, 'fish');
    say(state, 'BRAM', BRAM_LINES.catFed);
    return 'purr';
  }
  if (hotspotId === 'hatch' && itemId === 'key' && !f.hatchOpen) {
    f.hatchOpen = true;
    takeItem(state, 'key');
    say(state, 'BRAM', BRAM_LINES.hatchOpen);
    return 'unlock';
  }
  if (hotspotId === 'lamp' && itemId === 'oil' && !f.lampOiled) {
    f.lampOiled = true;
    takeItem(state, 'oil');
    say(state, 'BRAM', BRAM_LINES.lampOiled);
    return 'pour';
  }
  if (hotspotId === 'lamp' && itemId === 'striker' && f.lampOiled && !f.lampLit) {
    f.lampLit = true;
    // The striker stays in the satchel: she struck the spark, she keeps the steel.
    state.beamAngle = -0.5;
    say(state, 'BRAM', BRAM_LINES.lampLit);
    return 'ignite';
  }
  if (hotspotId === 'lamp' && itemId === 'striker' && !f.lampOiled) {
    say(state, 'WREN', WRONG_USE.needOil);
    return 'fizzle';
  }
  if (hotspotId === 'lamp' && itemId === 'oil' && f.lampOiled) {
    say(state, 'WREN', 'She is oiled already — she needs a spark now.');
    return 'fizzle';
  }
  if (hotspotId === 'hatch' && itemId === 'key' && f.hatchOpen) {
    say(state, 'WREN', 'The hatch stands open already.');
    return 'fizzle';
  }
  say(state, 'WREN', WRONG_USE.default);
  return 'fizzle';
}

/** Use a hotspot with empty hands (walk up and look, talk, take, climb). */
export function useHotspotBare(state, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'bram') {
    say(state, 'BRAM', bramLineFor(state));
    return 'talk';
  }
  if (hotspotId === 'moss') {
    say(state, 'WREN', f.catFed ? EXAMINE_LINES.mossFed : EXAMINE_LINES.moss);
    return 'talk';
  }
  if (hotspotId === 'key' && f.catFed && !f.keyTaken) {
    f.keyTaken = true;
    giveItem(state, 'key');
    say(state, 'BRAM', BRAM_LINES.keyTaken);
    return 'pickup';
  }
  if (hotspotId === 'hatch') {
    if (!f.hatchOpen) {
      say(state, 'WREN', WRONG_USE.lockedHatch);
      return 'locked';
    }
    state.scene = 'cellar';
    state.wren.x = 1120;
    state.wren.targetX = 1120;
    state.focusIndex = -1;
    say(state, 'WREN', 'Down the stone steps, into the lamplighter’s cellar.');
    return 'stairs';
  }
  if (hotspotId === 'stairs') {
    state.scene = 'inn';
    state.wren.x = 795;
    state.wren.targetX = 795;
    state.focusIndex = -1;
    say(state, 'BRAM', bramLineFor(state));
    return 'stairs';
  }
  if (hotspotId === 'kit' && !f.strikerTaken) {
    f.strikerTaken = true;
    giveItem(state, 'striker');
    say(state, 'WREN', CELLAR_THOUGHTS.kit);
    return 'pickup';
  }
  if (hotspotId === 'kit') {
    say(state, 'WREN', 'The kit is empty now — flint and steel already in my satchel.');
    return 'talk';
  }
  if (hotspotId === 'oilshelf' && !f.oilTaken) {
    f.oilTaken = true;
    giveItem(state, 'oil');
    say(state, 'WREN', CELLAR_THOUGHTS.oilshelf);
    return 'pickup';
  }
  if (hotspotId === 'oilshelf') {
    say(state, 'WREN', 'One can was enough. The shelf keeps the rest for darker nights.');
    return 'talk';
  }
  if (hotspotId === 'bell') {
    if (!f.lampLit) {
      say(state, 'BRAM', 'Ring it now and the ferry sails toward a dark window. Light the lamp first.');
      return 'talk';
    }
    f.bellRung = true;
    state.won = true;
    say(state, 'BRAM', BRAM_LINES.win);
    return 'win';
  }
  if (hotspotId === 'lamp' && f.lampLit) {
    say(state, 'WREN', EXAMINE_LINES.lampLit);
    return 'talk';
  }
  if (hotspotId === 'lamp' && f.lampOiled) {
    say(state, 'WREN', EXAMINE_LINES.lampOiled);
    return 'talk';
  }
  if (hotspotId === 'lamp') {
    say(state, 'WREN', EXAMINE_LINES.lamp);
    return 'talk';
  }
  if (EXAMINE_LINES[hotspotId]) {
    say(state, 'WREN', EXAMINE_LINES[hotspotId]);
    return 'talk';
  }
  say(state, 'WREN', WRONG_USE.default);
  return 'talk';
}

/** Apply a staged deed at once (screenshots): teleport, then act. */
export function stageDeed(state, hotspotId, itemId) {
  const hotspot = hotspotById(state, hotspotId);
  if (!hotspot) return null;
  state.wren.x = hotspot.standX;
  state.wren.targetX = hotspot.standX;
  state.wren.facing = hotspot.standX < 640 ? 1 : -1;
  if (itemId) return useItemOn(state, hotspotId, itemId);
  return useHotspotBare(state, hotspotId);
}
