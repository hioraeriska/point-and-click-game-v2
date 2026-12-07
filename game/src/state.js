// The Saltlight Inn — Second Bell: game state.
// One job: the single object every other file reads and writes.

import { INN_FLOOR_Y } from './config.js';

/** A fresh game: Wren at the door, letter and fish in her satchel. */
export function createGameState() {
  return {
    scene: 'inn',
    time: 0,
    won: false,
    helpOpen: false,
    // Story flags, in chain order. Bram reads these to remember everything.
    flags: {
      catFed: false,
      keyTaken: false,
      hatchOpen: false,
      strikerTaken: false,
      oilTaken: false,
      lampOiled: false,
      lampLit: false,
      bellRung: false,
    },
    // Inventory: ordered ids. The strip always shows at least two objects.
    inventory: ['letter', 'fish'],
    selected: null,
    // Wren: x on the floor line, targetX she walks toward, facing 1/-1.
    wren: { x: 430, targetX: 430, facing: 1, walking: false, phase: 0 },
    // What the dialogue box shows right now.
    dialogue: { speaker: 'BRAM', text: '' },
    // One queued deed: Wren walks to the hotspot, then it fires.
    pending: null,
    // Hotspot Tab-focus index, per scene.
    focusIndex: -1,
    // Last one-line narration (wrong uses, locked doors).
    narration: '',
    // Beam sweep angle for the lit lamp, frozen per shot.
    beamAngle: -0.5,
  };
}

/** True when the player already carries the item. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Add an item if it is not already carried. */
export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  return state;
}

/** Take an item out of the pack; clear the selection if it was selected. */
export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
  return state;
}

/** How far along the chain Wren is, 0..8, for Bram's memory. */
export function chainStep(state) {
  const f = state.flags;
  if (f.bellRung) return 8;
  if (f.lampLit) return 7;
  if (f.lampOiled) return 6;
  if (f.oilTaken && f.strikerTaken) return 5;
  if (f.hatchOpen) return 4;
  if (f.keyTaken) return 3;
  if (f.catFed) return 2;
  return 1;
}
