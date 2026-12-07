// The Saltlight Inn — Second Bell: staged screenshot scenes.
// One job: drive the real game loop to a real position for each shot.
// Every shot is reached by the same deeds a player performs — no mockups,
// no separate drawing path — so the frame is what the game really looks like.

import { createGameState } from './state.js';
import { stageDeed, say } from './puzzles.js';
import { BRAM_LINES, CELLAR_THOUGHTS } from './dialogue.js';

/** The frozen clock each shot renders at (fire flicker, beam, cat breath). */
export const SHOT_TIME = 8;

/** Play the chain up to the cellar, shared by shots 3 and 4. */
function reachCellar(state) {
  stageDeed(state, 'moss', 'fish');
  stageDeed(state, 'key', null);
  stageDeed(state, 'hatch', 'key');
  stageDeed(state, 'hatch', null);
  return state;
}

/**
 * Set `state` to the named shot (1..4) and return the scene to draw.
 * Any other name is shot 1.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.time = SHOT_TIME;
  if (name === '2') {
    stageDeed(state, 'moss', 'fish');
    stageDeed(state, 'key', null);
    state.wren.x = 700;
    state.wren.targetX = 700;
    state.wren.facing = 1;
    return state;
  }
  if (name === '3') {
    reachCellar(state);
    stageDeed(state, 'kit', null);
    stageDeed(state, 'oilshelf', null);
    say(state, 'WREN', CELLAR_THOUGHTS.oilshelf);
    state.wren.x = 940;
    state.wren.targetX = 940;
    state.wren.facing = -1;
    return state;
  }
  if (name === '4') {
    reachCellar(state);
    stageDeed(state, 'kit', null);
    stageDeed(state, 'oilshelf', null);
    stageDeed(state, 'stairs', null);
    stageDeed(state, 'lamp', 'oil');
    stageDeed(state, 'lamp', 'striker');
    stageDeed(state, 'bell', null);
    state.wren.x = 930;
    state.wren.targetX = 930;
    state.wren.facing = -1;
    return state;
  }
  say(state, 'BRAM', BRAM_LINES.intro);
  state.wren.x = 500;
  state.wren.targetX = 500;
  state.wren.facing = -1;
  return state;
}
