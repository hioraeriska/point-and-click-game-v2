// The Saltlight Inn — Second Bell: mouse and keyboard.
// One job: turn pointer and key presses into game deeds. Clicking a hotspot
// is one gesture — Wren walks there and acts on arrival (see puzzles.js).

import { VIEW } from './config.js';
import { STRIP } from './render.js';
import { visibleHotspots, clickHotspot } from './puzzles.js';

/** Which inventory slot, if any, sits under canvas point (x, y). */
export function slotAt(state, x, y) {
  if (y < STRIP.y + 8 || y > STRIP.y + 8 + STRIP.slotSize) return -1;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = STRIP.firstX + i * (STRIP.slotSize + STRIP.slotGap);
    if (x >= sx && x <= sx + STRIP.slotSize) return i;
  }
  return -1;
}

/** Which visible hotspot, if any, sits under canvas point (x, y). */
export function hotspotAt(state, x, y) {
  for (const hotspot of visibleHotspots(state)) {
    const [hx, hy, hw, hh] = hotspot.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return hotspot;
  }
  return null;
}

/** Canvas coordinates of a pointer event (the canvas is scaled by CSS). */
function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/**
 * Wire mouse + keyboard to the game. `hooks` carries onSound(name) and
 * getMouse() so main.js owns the loop and the sound.
 */
export function attachInput(canvas, state, hooks) {
  const mouse = { x: 0, y: 0, inside: false, hoverId: null };
  hooks.getMouse = () => mouse;

  canvas.addEventListener('pointermove', (event) => {
    const point = eventPoint(canvas, event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.inside = true;
    const hotspot = hotspotAt(state, point.x, point.y);
    mouse.hoverId = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
    mouse.hoverId = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = eventPoint(canvas, event);
    mouse.x = point.x;
    mouse.y = point.y;
    const slot = slotAt(state, point.x, point.y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      hooks.onSound('click');
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      clickHotspot(state, hotspot);
      hooks.onSound('click');
      return;
    }
    // Bare floor: just walk there.
    if (point.y > 40 && point.y < 544) {
      state.pending = null;
      state.wren.targetX = Math.max(60, Math.min(VIEW.width - 60, point.x));
      hooks.onSound('click');
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'h' || event.key === 'H') {
      state.helpOpen = !state.helpOpen;
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      state.helpOpen = false;
      return;
    }
    if (event.key >= '1' && event.key <= '5') {
      const index = Number(event.key) - 1;
      if (index < state.inventory.length) {
        const id = state.inventory[index];
        state.selected = state.selected === id ? null : id;
        hooks.onSound('click');
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.pending = null;
      state.wren.targetX = Math.max(60, Math.min(VIEW.width - 60, state.wren.targetX + dir * 60));
      state.wren.facing = dir;
      event.preventDefault();
      return;
    }
    if (event.key === 'Tab') {
      const list = visibleHotspots(state);
      if (list.length > 0) {
        state.focusIndex = (state.focusIndex + 1) % list.length;
        const hotspot = list[state.focusIndex];
        mouse.hoverId = hotspot.id;
      }
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter') {
      const list = visibleHotspots(state);
      const hotspot = state.focusIndex >= 0 ? list[state.focusIndex] : null;
      if (hotspot) {
        clickHotspot(state, hotspot);
        hooks.onSound('click');
      }
      return;
    }
  });

  return mouse;
}
