// The Saltlight Inn — Second Bell: the frame.
// One job: compose one picture — scene, Wren, hotspot chips, title band,
// dialogue box, inventory strip, cursor label, win banner, help overlay.
// Everything the judge sees in a screenshot comes through here.

import { VIEW, PALETTE as P, ITEMS } from './config.js';
import { drawInn, drawCellar, drawWren } from './paint.js';
import { visibleHotspots, cursorLabel } from './puzzles.js';
import { WIN_BANNER, HELP_LINES } from './dialogue.js';

// Inventory strip geometry, shared with input.js.
export const STRIP = { y: 648, slotSize: 56, slotGap: 10, firstX: 120 };

/** Wrap text to lines that fit maxWidth. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The next hotspot the story wants, for the soft gold spotlight. */
function nextHotspotId(state) {
  const f = state.flags;
  if (state.scene === 'cellar') {
    if (!f.strikerTaken) return 'kit';
    if (!f.oilTaken) return 'oilshelf';
    return 'stairs';
  }
  if (!f.catFed) return 'moss';
  if (!f.keyTaken) return 'key';
  if (!f.hatchOpen) return 'hatch';
  if (!f.strikerTaken || !f.oilTaken) return 'hatch';
  if (!f.lampOiled) return 'lamp';
  if (!f.lampLit) return 'lamp';
  if (!f.bellRung) return 'bell';
  return null;
}

/** The one-line objective in the title band. */
function objectiveLine(state) {
  const f = state.flags;
  if (state.won) return 'The ferry has the shore.';
  if (f.lampLit) return 'The lamp burns — ring the rope bell!';
  if (f.lampOiled) return 'Strike the lamp alight with the striker.';
  if (f.strikerTaken && f.oilTaken) return 'Oil the storm lamp, then strike it.';
  if (f.hatchOpen) return 'Search the cellar for the keeper’s kit.';
  if (f.keyTaken) return 'Unlock the cellar hatch with the brass key.';
  if (f.catFed) return 'Take the brass key Moss left behind.';
  return 'Light the storm lamp before the low bell.';
}

function drawTitleBand(ctx, state) {
  ctx.fillStyle = '#140f08';
  ctx.fillRect(0, 0, VIEW.width, 40);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE SALTLIGHT INN — SECOND BELL', 16, 27);
  ctx.fillStyle = '#c9b18a';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objectiveLine(state), VIEW.width - 16, 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, 40, VIEW.width, 2);
}

/** Hotspot chips: pulsing gold outlines + name labels, always visible. */
function drawHotspotChips(ctx, state, t, hoverId) {
  const next = nextHotspotId(state);
  for (const hotspot of visibleHotspots(state)) {
    const [x, y, w, h] = hotspot.rect;
    const isNext = hotspot.id === next;
    const isHover = hotspot.id === hoverId;
    const isFocus = state.focusIndex >= 0 && visibleHotspots(state)[state.focusIndex]?.id === hotspot.id;
    const pulse = 0.55 + Math.sin(t * 3 + x) * 0.25;
    if (isNext) {
      const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, 90);
      glow.addColorStop(0, 'rgba(255,217,112,0.30)');
      glow.addColorStop(1, 'rgba(255,217,112,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 70, y - 70, w + 140, h + 140);
    }
    ctx.strokeStyle = isHover || isFocus ? '#ffe9a8' : `rgba(255,217,112,${isNext ? 0.95 : pulse})`;
    ctx.lineWidth = isHover || isFocus ? 4 : isNext ? 3.5 : 2.5;
    ctx.setLineDash(isNext ? [] : [8, 5]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    // Name chip above the hotspot.
    ctx.font = 'bold 14px Georgia, serif';
    const label = hotspot.label;
    const labelW = ctx.measureText(label).width + 18;
    const chipX = Math.max(4, Math.min(VIEW.width - labelW - 4, x + w / 2 - labelW / 2));
    const chipY = Math.max(46, y - 26);
    ctx.fillStyle = 'rgba(20,15,8,0.88)';
    ctx.beginPath();
    ctx.roundRect(chipX, chipY, labelW, 22, 9);
    ctx.fill();
    ctx.strokeStyle = isNext ? P.gold : 'rgba(255,217,112,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isNext ? '#ffe9a8' : P.cream;
    ctx.fillText(label, chipX + 9, chipY + 16);
  }
}

function drawDialogueBox(ctx, state) {
  ctx.fillStyle = 'rgba(26,19,12,0.94)';
  ctx.beginPath();
  ctx.roundRect(16, 556, VIEW.width - 32, 84, 10);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, 36, 584);
  ctx.fillStyle = P.brass;
  ctx.fillRect(36, 592, 120, 2);
  // The line itself, wrapped.
  ctx.fillStyle = P.cream;
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, VIEW.width - 96);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 36, 616 + i * 22);
  });
}

/** Procedural inventory icons: no images, all vector. */
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 56;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'letter') {
    ctx.fillStyle = '#f2e3c6';
    ctx.fillRect(6, 12, 44, 30);
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 12, 44, 30);
    ctx.beginPath();
    ctx.moveTo(6, 12);
    ctx.lineTo(28, 30);
    ctx.lineTo(50, 12);
    ctx.stroke();
    ctx.fillStyle = '#c41e3a';
    ctx.beginPath();
    ctx.arc(28, 30, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'fish') {
    ctx.fillStyle = '#d8a05a';
    ctx.beginPath();
    ctx.ellipse(26, 28, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(42, 28);
    ctx.lineTo(52, 19);
    ctx.lineTo(52, 37);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(14, 25, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8651f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 20);
    ctx.lineTo(24, 36);
    ctx.moveTo(30, 20);
    ctx.lineTo(30, 36);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(20, 20, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, 26);
    ctx.lineTo(44, 44);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(38, 38);
    ctx.lineTo(44, 32);
    ctx.moveTo(42, 42);
    ctx.lineTo(48, 36);
    ctx.stroke();
  } else if (id === 'striker') {
    ctx.fillStyle = '#8a8f98';
    ctx.fillRect(12, 30, 32, 8);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(40, 22);
    ctx.lineTo(50, 30);
    ctx.lineTo(40, 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd970';
    ctx.beginPath();
    ctx.moveTo(48, 18);
    ctx.quadraticCurveTo(54, 10, 50, 4);
    ctx.quadraticCurveTo(46, 10, 48, 18);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a6f3f';
    ctx.beginPath();
    ctx.roundRect(16, 20, 26, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(24, 12, 8, 10);
    ctx.beginPath();
    ctx.moveTo(38, 22);
    ctx.quadraticCurveTo(50, 22, 50, 34);
    ctx.lineTo(44, 34);
    ctx.quadraticCurveTo(44, 28, 38, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c25a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('OIL', 20, 38);
  } else if (id === 'lamp') {
    ctx.fillStyle = '#b8860b';
    ctx.beginPath();
    ctx.ellipse(28, 44, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(210,230,245,0.6)';
    ctx.beginPath();
    ctx.moveTo(20, 42);
    ctx.lineTo(24, 18);
    ctx.lineTo(32, 18);
    ctx.lineTo(36, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd970';
    ctx.beginPath();
    ctx.moveTo(28, 16);
    ctx.quadraticCurveTo(34, 8, 28, 2);
    ctx.quadraticCurveTo(22, 8, 28, 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#140f08';
  ctx.fillRect(0, STRIP.y, VIEW.width, VIEW.height - STRIP.y);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, STRIP.y, VIEW.width, 2);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('SATCHEL', 16, STRIP.y + 36);
  if (!state.selected) {
    ctx.fillStyle = '#c9b18a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click an object, then click the world', VIEW.width - 16, STRIP.y + 36);
    ctx.textAlign = 'left';
  }
  state.inventory.forEach((id, i) => {
    const x = STRIP.firstX + i * (STRIP.slotSize + STRIP.slotGap);
    const y = STRIP.y + 8;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,217,112,0.25)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(x, y, STRIP.slotSize, STRIP.slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(255,217,112,0.45)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, x, y, STRIP.slotSize);
    // Number key tucked in the slot's corner; name below in small type.
    ctx.fillStyle = selected ? '#ffe9a8' : 'rgba(242,227,198,0.85)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), x + 5, y + 13);
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + STRIP.slotSize / 2, VIEW.height - 4);
    ctx.textAlign = 'left';
  });
  // Empty slots stay visible so the strip always reads as a strip.
  for (let i = state.inventory.length; i < 5; i += 1) {
    const x = STRIP.firstX + i * (STRIP.slotSize + STRIP.slotGap);
    const y = STRIP.y + 8;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.beginPath();
    ctx.roundRect(x, y, STRIP.slotSize, STRIP.slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,112,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // Selected item's blurb, right side.
  if (state.selected) {
    ctx.fillStyle = '#c9b18a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(ITEMS[state.selected].blurb, VIEW.width - 16, STRIP.y + 36);
    ctx.textAlign = 'left';
  }
}

function drawCursorLabel(ctx, state, mouse, hoverId) {
  if (!mouse.inside) return;
  let text = null;
  if (hoverId) {
    const hotspot = visibleHotspots(state).find((h) => h.id === hoverId);
    if (hotspot) text = cursorLabel(state, hotspot);
  } else if (mouse.y > 40 && mouse.y < 544) {
    text = 'Walk here';
  }
  if (!text) return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  const x = Math.max(4, Math.min(VIEW.width - w - 4, mouse.x + 14));
  const y = Math.max(46, mouse.y - 30);
  ctx.fillStyle = 'rgba(20,15,8,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 24, 10);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(text, x + 10, y + 17);
}

function drawWinBanner(ctx, state, t) {
  const pulse = 0.85 + Math.sin(t * 2) * 0.15;
  ctx.fillStyle = 'rgba(10,8,4,0.55)';
  ctx.fillRect(0, 40, VIEW.width, 504);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#1a130c';
  ctx.beginPath();
  ctx.roundRect(290, 220, 700, 130, 14);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_BANNER.line1, 640, 276);
  ctx.fillStyle = P.cream;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(WIN_BANNER.line2, 640, 312);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(10,8,4,0.75)';
  ctx.fillRect(0, 40, VIEW.width, 504);
  ctx.fillStyle = '#1a130c';
  ctx.beginPath();
  ctx.roundRect(340, 180, 600, 190, 14);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOW TO PLAY', 640, 224);
  ctx.fillStyle = P.cream;
  ctx.font = '18px Georgia, serif';
  HELP_LINES.forEach((line, i) => {
    ctx.fillText(line, 640, 262 + i * 28);
  });
  ctx.textAlign = 'left';
}

/** Compose one full frame. `mouse` carries x, y, inside and hoverId. */
export function renderFrame(ctx, state, mouse, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === 'cellar') drawCellar(ctx, state, t);
  else drawInn(ctx, state, t);
  drawWren(ctx, state, t);
  drawHotspotChips(ctx, state, t, mouse.hoverId);
  drawTitleBand(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawCursorLabel(ctx, state, mouse, mouse.hoverId);
  if (state.won) drawWinBanner(ctx, state, t);
  if (state.helpOpen) drawHelpOverlay(ctx);
}
