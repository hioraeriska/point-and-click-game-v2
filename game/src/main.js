// The Saltlight Inn — Second Bell: bootstrap and game loop.
// One job: own the canvas, the clock and the walk. Everything else lives
// in its own file: state, puzzles, paint, render, input, audio, shots.

import { VIEW } from './config.js';
import { createGameState } from './state.js';
import { renderFrame } from './render.js';
import { attachInput } from './input.js';
import { arriveAndAct } from './puzzles.js';
import { playSound } from './audio.js';
import { stageShot, SHOT_TIME } from './shots.js';

const WALK_SPEED = 420;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGameState();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const hooks = { onSound: (name) => playSound(name), getMouse: null };
const mouse = attachInput(canvas, state, hooks);

// Test hook: the playthrough script drives the game through this.
window.__game = { state, stageShot: (name) => stageShot(name, state) };

let lastTime = performance.now();

/** One tick: walk Wren, fire deeds on arrival, advance the clock. */
function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;
  const wren = state.wren;
  const distance = wren.targetX - wren.x;
  if (Math.abs(distance) > 4) {
    wren.walking = true;
    wren.facing = distance > 0 ? 1 : -1;
    wren.phase += dt * 10;
    wren.x += Math.sign(distance) * Math.min(Math.abs(distance), WALK_SPEED * dt);
  } else {
    wren.walking = false;
    wren.x = wren.targetX;
    if (state.pending) {
      const sound = arriveAndAct(state);
      if (sound) playSound(sound);
    }
  }
  if (state.flags.lampLit && !state.won) {
    state.beamAngle += dt * 0.25;
  }
  renderFrame(ctx, state, mouse, state.time);
  requestAnimationFrame(tick);
}

if (shot) {
  // Screenshot mode: stage the real game, freeze the clock, draw once.
  stageShot(shot, state);
  renderFrame(ctx, state, { x: 0, y: 0, inside: false, hoverId: null }, SHOT_TIME);
  document.title = `The Saltlight Inn — shot ${shot}`;
  window.__shotDone = true;
} else {
  // Play mode: Bram greets the courier, then the loop runs.
  state.dialogue = { speaker: 'BRAM', text: 'Welcome, Wren; the ferry can’t see this inn until we light the storm lamp, and I remember every move.' };
  requestAnimationFrame(tick);
}
