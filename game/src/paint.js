// The Saltlight Inn — Second Bell: the painted scenes.
// One job: everything the eye sees — two rooms, the people in them, the
// fire, the rain and the lamp beam. Canvas 2D only, no images, no network.
// Grain is seeded, so the same moment always paints the same frame.

import { PALETTE as P, INN_FLOOR_Y, CELLAR_FLOOR_Y } from './config.js';

/** Tiny deterministic random: same seed, same speckles, every frame. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** Hand-painted speckle over a region: darker and lighter flecks. */
function grain(ctx, seed, x, y, w, h, count) {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i += 1) {
    const gx = x + rand() * w;
    const gy = y + rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,200,0.05)' : 'rgba(20,10,5,0.07)';
    ctx.fillRect(gx, gy, 1 + rand() * 2, 1 + rand() * 2);
  }
}

/** A flame: layered teardrops that wobble with time. */
function flame(ctx, x, y, size, t) {
  const wob = Math.sin(t * 3 + x) * size * 0.06;
  const grad = ctx.createRadialGradient(x, y - size * 0.4, 2, x, y - size * 0.4, size * 1.1);
  grad.addColorStop(0, 'rgba(255,230,140,0.95)');
  grad.addColorStop(0.45, 'rgba(245,198,66,0.75)');
  grad.addColorStop(1, 'rgba(224,123,57,0)');
  ctx.fillStyle = grad;
  ellipse(ctx, x, y - size * 0.4, size * 1.1, size * 1.2);
  ctx.fill();
  ctx.fillStyle = '#f5c642';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.42, y);
  ctx.quadraticCurveTo(x - size * 0.5 + wob, y - size * 0.9, x + wob, y - size * 1.35);
  ctx.quadraticCurveTo(x + size * 0.5 + wob, y - size * 0.9, x + size * 0.42, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.18, y);
  ctx.quadraticCurveTo(x - size * 0.22, y - size * 0.55, x, y - size * 0.8);
  ctx.quadraticCurveTo(x + size * 0.22, y - size * 0.55, x + size * 0.18, y);
  ctx.closePath();
  ctx.fill();
}

/** The round storm-eye window, focal point of the room. */
function drawStormWindow(ctx, state, t) {
  const cx = 640;
  const cy = 190;
  const r = 100;
  // Stone ring and brass rim.
  ctx.fillStyle = P.stoneDark;
  ellipse(ctx, cx, cy, r + 16, r + 16);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ellipse(ctx, cx, cy, r + 7, r + 7);
  ctx.fill();
  // Night sea inside.
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sky.addColorStop(0, '#0a1526');
  sky.addColorStop(0.6, P.night);
  sky.addColorStop(1, '#1d2f45');
  ctx.fillStyle = sky;
  ellipse(ctx, cx, cy, r, r);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ellipse(ctx, cx, cy, r, r);
  ctx.clip();
  // A pale moon smear and the black sea.
  ctx.fillStyle = 'rgba(220,230,245,0.75)';
  ellipse(ctx, cx + 42, cy - 46, 16, 12);
  ctx.fill();
  ctx.fillStyle = '#0a1826';
  ctx.fillRect(cx - r, cy + 34, r * 2, r);
  ctx.strokeStyle = 'rgba(120,160,200,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 70 + i * 20, cy + 52 + i * 10);
    ctx.quadraticCurveTo(cx - 20 + i * 30, cy + 44 + i * 12, cx + 60, cy + 56 + i * 10);
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,220,240,0.35)';
  ctx.lineWidth = 1.5;
  const rand = mulberry32(77);
  for (let i = 0; i < 26; i += 1) {
    const rx = cx - r + rand() * r * 2;
    const ry = cy - r + rand() * r * 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12 + rand() * 10);
    ctx.stroke();
  }
  // The lamp beam, sweeping the sea once the lamp burns.
  if (state.flags.lampLit) {
    const a = state.beamAngle + Math.sin(t * 0.4) * 0.12;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, 'rgba(255,217,112,0.85)');
    beam.addColorStop(1, 'rgba(255,217,112,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(260, -70);
    ctx.lineTo(260, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Window crossbars.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();
  // The beam also sweeps the room itself: a cone of lamplight across the wall.
  if (state.flags.lampLit) {
    const a = state.beamAngle + Math.sin(t * 0.4) * 0.12;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI + a);
    const roomBeam = ctx.createLinearGradient(0, 0, 620, 0);
    roomBeam.addColorStop(0, 'rgba(255,217,112,0.5)');
    roomBeam.addColorStop(1, 'rgba(255,217,112,0)');
    ctx.fillStyle = roomBeam;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(620, -150);
    ctx.lineTo(620, 150);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Warm wash from the room on the glass edge.
  ctx.strokeStyle = 'rgba(245,198,66,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
}

function drawHearth(ctx, state, t) {
  // Stone arch.
  ctx.fillStyle = P.stone;
  roundRect(ctx, 70, 290, 240, 230, 18);
  ctx.fill();
  ctx.fillStyle = P.stoneDark;
  roundRect(ctx, 96, 330, 188, 190, 12);
  ctx.fill();
  grain(ctx, 11, 70, 290, 240, 230, 90);
  // Fire glow on the stones.
  const glow = ctx.createRadialGradient(190, 460, 10, 190, 460, 150);
  glow.addColorStop(0, 'rgba(245,198,66,0.5)');
  glow.addColorStop(1, 'rgba(245,198,66,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(70, 300, 240, 220);
  // Logs and flame.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(140, 486, 100, 16);
  ctx.fillRect(150, 470, 80, 14);
  flame(ctx, 190, 496, 52, t);
  flame(ctx, 150, 498, 30, t + 2);
  flame(ctx, 228, 498, 30, t + 4);
  // Mantel with two candles and a brass kettle.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(60, 272, 260, 20);
  ctx.fillStyle = P.cream;
  ctx.fillRect(96, 246, 10, 26);
  ctx.fillRect(272, 246, 10, 26);
  flame(ctx, 101, 248, 9, t + 1);
  flame(ctx, 277, 248, 9, t + 3);
  ctx.fillStyle = P.brass;
  ellipse(ctx, 190, 268, 22, 12);
  ctx.fill();
  ctx.fillRect(186, 246, 8, 14);
}

function drawMoss(ctx, state, t) {
  const x = 366;
  const y = 486;
  // Rug under the cat.
  ctx.fillStyle = '#7a2e2e';
  ellipse(ctx, x, y + 14, 78, 18);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ellipse(ctx, x, y + 14, 62, 12);
  ctx.stroke();
  // Curled tabby body.
  ctx.fillStyle = '#c97e2e';
  ellipse(ctx, x, y, 44, 26);
  ctx.fill();
  ctx.fillStyle = '#a8651f';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x - 34 + i * 18, y - 18, 5, 30);
  }
  // Tail curling around.
  ctx.strokeStyle = '#c97e2e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(x + 30, y + 8, 18, 0.3, Math.PI * 1.4);
  ctx.stroke();
  // Head: ears, closed sleepy eyes when fed.
  ctx.fillStyle = '#c97e2e';
  ellipse(ctx, x - 38, y - 18, 20, 17);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 30);
  ctx.lineTo(x - 48, y - 44);
  ctx.lineTo(x - 38, y - 32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 32);
  ctx.lineTo(x - 24, y - 44);
  ctx.lineTo(x - 20, y - 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  if (state.flags.catFed) {
    // Asleep: closed eyes, slow breathing.
    const breathe = Math.sin(t * 1.2) * 2;
    ctx.beginPath();
    ctx.moveTo(x - 48, y - 18);
    ctx.quadraticCurveTo(x - 44, y - 15, x - 40, y - 18);
    ctx.moveTo(x - 34, y - 18);
    ctx.quadraticCurveTo(x - 30, y - 15, x - 26, y - 18);
    ctx.stroke();
    ctx.fillStyle = '#c97e2e';
    ellipse(ctx, x, y + breathe, 46, 26);
    ctx.fill();
  } else {
    // Awake and watching: green eyes on the courier.
    ctx.fillStyle = '#7fb069';
    ellipse(ctx, x - 44, y - 18, 3.5, 4.5);
    ctx.fill();
    ellipse(ctx, x - 30, y - 18, 3.5, 4.5);
    ctx.fill();
  }
  // The brass key, glinting on the rug's edge once the cat is won over.
  if (state.flags.catFed && !state.flags.keyTaken) {
    const glint = 0.6 + Math.sin(t * 2.5) * 0.4;
    ctx.save();
    ctx.translate(442, 506);
    ctx.rotate(-0.4);
    ctx.fillStyle = P.brassBright;
    ctx.fillRect(-4, -14, 8, 28);
    ellipse(ctx, 0, -16, 8, 8);
    ctx.fill();
    ctx.fillRect(4, 8, 10, 4);
    ctx.fillRect(4, 2, 8, 4);
    ctx.fillStyle = `rgba(255,255,255,${glint})`;
    ellipse(ctx, 0, -16, 4, 4);
    ctx.fill();
    ctx.restore();
  }
}

function drawLampTable(ctx, state, t) {
  // Small round table under the window.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(584, 470, 12, 44);
  ctx.fillStyle = P.wood;
  ellipse(ctx, 590, 472, 62, 12);
  ctx.fill();
  grain(ctx, 23, 528, 460, 124, 54, 40);
  // The storm lamp: brass body, glass chimney, bright flame when lit.
  const lx = 590;
  const ly = 430;
  ctx.fillStyle = P.brass;
  ellipse(ctx, lx, ly + 28, 26, 9);
  ctx.fill();
  ctx.fillRect(lx - 20, ly + 6, 40, 24);
  ctx.fillStyle = 'rgba(210,230,245,0.55)';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly + 8);
  ctx.lineTo(lx - 8, ly - 26);
  ctx.lineTo(lx + 8, ly - 26);
  ctx.lineTo(lx + 13, ly + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(lx - 10, ly - 32, 20, 8);
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly - 10, 4, lx, ly - 10, 120);
    glow.addColorStop(0, 'rgba(255,217,112,0.75)');
    glow.addColorStop(1, 'rgba(255,217,112,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 120, ly - 130, 240, 240);
    flame(ctx, lx, ly + 6, 26, t);
  } else if (state.flags.lampOiled) {
    ctx.fillStyle = 'rgba(120,90,30,0.6)';
    ellipse(ctx, lx, ly, 7, 5);
    ctx.fill();
  }
}

function drawBarAndBram(ctx, state, t) {
  // Back shelf with bottles.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(968, 210, 250, 12);
  ctx.fillRect(968, 290, 250, 12);
  const bottles = ['#3f6b4f', '#6b3f3f', '#b8860b', '#3b4f6b', '#7a4a6b'];
  bottles.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(984 + i * 46, 168, 18, 42);
    ctx.fillRect(990 + i * 46, 156, 6, 12);
  });
  // Bram behind the bar: big shoulders, apron, beard, cap.
  const bx = 1105;
  ctx.fillStyle = '#4a3226';
  ellipse(ctx, bx, 420, 62, 74);
  ctx.fill();
  // Shirt sleeves at his sides, apron narrow down the middle.
  ctx.fillStyle = '#3a2a20';
  roundRect(ctx, bx - 62, 400, 26, 96, 10);
  ctx.fill();
  roundRect(ctx, bx + 36, 400, 26, 96, 10);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  roundRect(ctx, bx - 34, 420, 68, 96, 12);
  ctx.fill();
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(bx - 34, 420, 68, 9);
  // Head and beard.
  ctx.fillStyle = '#d9a06b';
  ellipse(ctx, bx, 356, 30, 34);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(bx - 28, 362);
  ctx.quadraticCurveTo(bx - 24, 402, bx, 404);
  ctx.quadraticCurveTo(bx + 24, 402, bx + 28, 362);
  ctx.quadraticCurveTo(bx + 10, 372, bx, 372);
  ctx.quadraticCurveTo(bx - 10, 372, bx - 28, 362);
  ctx.closePath();
  ctx.fill();
  // Cap and eyes.
  ctx.fillStyle = '#5a3a28';
  ellipse(ctx, bx, 330, 30, 12);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ellipse(ctx, bx - 11, 352, 3, 3.5);
  ctx.fill();
  ellipse(ctx, bx + 11, 352, 3, 3.5);
  ctx.fill();
  // Polishing glass: a glint that moves as he works.
  const glintX = bx + 44 + Math.sin(t * 0.8) * 8;
  ctx.fillStyle = 'rgba(220,235,250,0.8)';
  roundRect(ctx, glintX, 448, 14, 22, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(glintX + 3, 452);
  ctx.lineTo(glintX + 10, 464);
  ctx.stroke();
  // The bar itself, with a tankard waiting on it.
  ctx.fillStyle = P.wood;
  roundRect(ctx, 950, 500, 280, 22, 6);
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(960, 522, 260, 34);
  grain(ctx, 31, 950, 500, 280, 56, 60);
  ctx.fillStyle = '#b8860b';
  ctx.fillRect(992, 478, 22, 24);
  ctx.fillStyle = '#f5c642';
  ctx.fillRect(992, 478, 22, 5);
}

function drawClock(ctx) {
  ctx.fillStyle = P.brass;
  ellipse(ctx, 904, 138, 34, 34);
  ctx.fill();
  ctx.fillStyle = P.cream;
  ellipse(ctx, 904, 138, 28, 28);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(904 + Math.cos(a) * 24, 138 + Math.sin(a) * 24);
    ctx.lineTo(904 + Math.cos(a) * 27, 138 + Math.sin(a) * 27);
    ctx.stroke();
  }
  // Hands near the low bell: ten to six.
  ctx.beginPath();
  ctx.moveTo(904, 138);
  ctx.lineTo(904 - 12, 138 - 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(904, 138);
  ctx.lineTo(904 + 4, 138 - 20);
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ellipse(ctx, 904, 138, 3, 3);
  ctx.fill();
}

function drawBellRope(ctx, state, t) {
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(850, 84);
  ctx.lineTo(850, 236);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(838, 236);
  ctx.lineTo(862, 236);
  ctx.lineTo(856, 262);
  ctx.lineTo(844, 262);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 850, 262, 10, 5);
  ctx.fill();
  if (state.won) {
    const swing = Math.sin(t * 4) * 6;
    ctx.strokeStyle = '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(850, 84);
    ctx.lineTo(850 + swing, 236);
    ctx.stroke();
  }
}

function drawHatch(ctx, state, t) {
  const x = 700;
  const y = 470;
  const w = 190;
  const h = 56;
  if (state.flags.hatchOpen) {
    // Open dark hole, warm light rising, ladder rungs.
    ctx.fillStyle = '#120a06';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    const warm = ctx.createLinearGradient(x, y, x, y + h);
    warm.addColorStop(0, 'rgba(245,198,66,0.55)');
    warm.addColorStop(1, 'rgba(245,198,66,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(x + 8, y + 6, w - 16, h - 12);
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 60, y + 12 + i * 16);
      ctx.lineTo(x + 130, y + 12 + i * 16);
      ctx.stroke();
    }
    // Lid leaning against the floor.
    ctx.save();
    ctx.translate(x + w + 8, y + 10);
    ctx.rotate(0.5);
    ctx.fillStyle = P.wood;
    ctx.fillRect(0, 0, 70, 44);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(0, 18, 70, 6);
    ctx.restore();
  } else {
    // Closed planks with iron bands and the brass keyhole.
    ctx.fillStyle = P.wood;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 63, y + 4);
    ctx.lineTo(x + 63, y + h - 4);
    ctx.moveTo(x + 126, y + 4);
    ctx.lineTo(x + 126, y + h - 4);
    ctx.stroke();
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x, y + 10, w, 7);
    ctx.fillRect(x, y + h - 17, w, 7);
    ctx.fillStyle = P.brassBright;
    ellipse(ctx, x + w / 2, y + h / 2, 9, 9);
    ctx.fill();
    ctx.fillStyle = P.ink;
    ellipse(ctx, x + w / 2, y + h / 2 - 2, 3.5, 3.5);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2, 4, 8);
  }
}

/** The inn common room: wall, floor, window, hearth, bar, clock, bell, hatch. */
export function drawInn(ctx, state, t) {
  // Plaster wall with a warm dusk gradient.
  const wall = ctx.createLinearGradient(0, 40, 0, 520);
  wall.addColorStop(0, '#cbb28a');
  wall.addColorStop(0.7, P.plaster);
  wall.addColorStop(1, '#a98f66');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 40, 1280, 480);
  grain(ctx, 5, 0, 40, 1280, 480, 320);
  // Wooden wainscot and beams.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 40, 1280, 14);
  ctx.fillRect(0, 330, 1280, 10);
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 340, 1280, 26);
  grain(ctx, 9, 0, 340, 1280, 26, 120);
  // Floor planks.
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 470, 1280, 70);
  ctx.strokeStyle = P.floorDark;
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 14, 540);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 505);
  ctx.lineTo(1280, 505);
  ctx.stroke();
  grain(ctx, 13, 0, 470, 1280, 70, 160);
  // Firelight wash across the whole room.
  const wash = ctx.createRadialGradient(190, 460, 20, 190, 460, 700);
  wash.addColorStop(0, 'rgba(245,198,66,0.16)');
  wash.addColorStop(1, 'rgba(245,198,66,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 40, 1280, 500);

  drawStormWindow(ctx, state, t);
  drawHearth(ctx, state, t);
  drawMoss(ctx, state, t);
  drawLampTable(ctx, state, t);
  drawBarAndBram(ctx, state, t);
  drawClock(ctx);
  drawBellRope(ctx, state, t);
  drawHatch(ctx, state, t);
}

/** The lamplighter's cellar: stone, barrels, the keeper's kit, oil shelf. */
export function drawCellar(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 40, 0, 540);
  wall.addColorStop(0, '#4a4438');
  wall.addColorStop(1, '#2e2a22');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 40, 1280, 500);
  // Stone courses, offset row by row, each block its own shade.
  const rand = mulberry32(97);
  for (let row = 0; row < 8; row += 1) {
    const y = 40 + row * 62;
    const offset = row % 2 === 0 ? 0 : 70;
    for (let col = -1; col < 10; col += 1) {
      const x = col * 140 + offset;
      const shade = 42 + Math.floor(rand() * 22);
      ctx.fillStyle = `rgb(${shade + 14},${shade + 6},${shade - 4})`;
      ctx.fillRect(x + 2, y + 2, 136, 58);
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let y = 102; y < 540; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  grain(ctx, 41, 0, 40, 1280, 500, 300);
  // Floor with a damp sheen.
  ctx.fillStyle = '#3a2f24';
  ctx.fillRect(0, 480, 1280, 60);
  ctx.fillStyle = 'rgba(245,198,66,0.08)';
  ellipse(ctx, 640, 512, 320, 18);
  ctx.fill();
  // Barrels along the left wall.
  [90, 210].forEach((bx) => {
    ctx.fillStyle = P.wood;
    roundRect(ctx, bx, 400, 90, 110, 10);
    ctx.fill();
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(bx, 424, 90, 7);
    ctx.fillRect(bx, 474, 90, 7);
  });
  // The keeper's kit: an open chest with flint and steel.
  const kx = 180;
  const ky = 380;
  ctx.fillStyle = P.woodDark;
  roundRect(ctx, kx, ky, 170, 110, 10);
  ctx.fill();
  ctx.fillStyle = P.wood;
  roundRect(ctx, kx + 8, ky + 8, 154, 46, 8);
  ctx.fill();
  if (!state.flags.strikerTaken) {
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(kx + 40, ky + 18, 46, 10);
    ctx.fillRect(kx + 100, ky + 18, 10, 26);
    const glint = 0.6 + Math.sin(t * 2.5) * 0.4;
    ctx.fillStyle = `rgba(255,255,255,${glint})`;
    ctx.fillRect(kx + 40, ky + 18, 46, 3);
  } else {
    // Emptied kit: dark lining, nothing left to take.
    ctx.fillStyle = '#241a10';
    roundRect(ctx, kx + 8, ky + 8, 154, 46, 8);
    ctx.fill();
  }
  ctx.fillStyle = P.brass;
  ellipse(ctx, kx + 85, ky + 62, 12, 7);
  ctx.fill();
  // Oil shelf on the right.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(880, 300, 180, 12);
  ctx.fillRect(880, 380, 180, 12);
  [892, 936, 980, 1024].forEach((ox, i) => {
    if (state.flags.oilTaken && i === 0) return;
    ctx.fillStyle = '#8a6f3f';
    roundRect(ctx, ox, 256, 34, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(ox + 12, 244, 10, 12);
  });
  if (!state.flags.oilTaken) {
    const glint = 0.6 + Math.sin(t * 2.5 + 1) * 0.4;
    ctx.fillStyle = `rgba(255,255,255,${glint})`;
    ctx.fillRect(896, 262, 8, 8);
    ctx.fill();
  }
  // Hanging lantern, swaying gently.
  const sway = Math.sin(t * 0.7) * 5;
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(635, 40);
  ctx.lineTo(635 + sway, 150);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  roundRect(ctx, 615 + sway, 150, 40, 56, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,130,0.85)';
  ctx.fillRect(623 + sway, 160, 24, 34);
  const lanternGlow = ctx.createRadialGradient(635 + sway, 178, 4, 635 + sway, 178, 130);
  lanternGlow.addColorStop(0, 'rgba(255,220,130,0.35)');
  lanternGlow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(505 + sway, 48, 260, 260);
  // Stone stairs up on the right, warm light falling from the doorway.
  const stairGlow = ctx.createLinearGradient(1080, 180, 1080, 500);
  stairGlow.addColorStop(0, 'rgba(245,198,66,0.5)');
  stairGlow.addColorStop(1, 'rgba(245,198,66,0.04)');
  ctx.fillStyle = stairGlow;
  ctx.fillRect(1060, 180, 220, 340);
  ctx.fillStyle = '#2e2a22';
  ctx.fillRect(1060, 180, 220, 16);
  ctx.fillStyle = P.stoneDark;
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(1080 + i * 6, 492 - i * 40, 180 - i * 6, 40);
    ctx.fillStyle = 'rgba(255,240,200,0.12)';
    ctx.fillRect(1080 + i * 6, 492 - i * 40, 180 - i * 6, 5);
    ctx.fillStyle = P.stoneDark;
  }
}

/** Wren the courier: long blue coat, red scarf, satchel. Reads by silhouette. */
export function drawWren(ctx, state, t) {
  const x = state.wren.x;
  const y = state.scene === 'inn' ? INN_FLOOR_Y : CELLAR_FLOOR_Y;
  const facing = state.wren.facing;
  const walking = state.wren.walking;
  const bob = walking ? Math.abs(Math.sin(state.wren.phase)) * 3 : Math.sin(t * 1.5) * 1;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Rim light from the hearth side so she never melts into the wall.
  ctx.strokeStyle = 'rgba(245,198,66,0.55)';
  ctx.lineWidth = 2;
  // Boots.
  ctx.fillStyle = '#2a1c12';
  const step = walking ? Math.sin(state.wren.phase) * 7 : 0;
  ctx.fillRect(-12 + step, -16, 12, 16);
  ctx.fillRect(2 - step, -16, 12, 16);
  // Long blue coat, flaring at the hem.
  ctx.fillStyle = P.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.quadraticCurveTo(-20, -40, -26, -14);
  ctx.lineTo(24, -14);
  ctx.quadraticCurveTo(20, -40, 15, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.coatDark;
  ctx.fillRect(-16, -96, 31, 10);
  // Brass buttons down the coat.
  ctx.fillStyle = P.brassBright;
  for (let i = 0; i < 4; i += 1) {
    ellipse(ctx, 0, -84 + i * 18, 2.5, 2.5);
    ctx.fill();
  }
  // Satchel on her hip.
  ctx.fillStyle = '#6b4a30';
  roundRect(ctx, -30, -66, 22, 28, 4);
  ctx.fill();
  ctx.strokeStyle = '#4e3421';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -92);
  ctx.lineTo(-8, -52);
  ctx.stroke();
  // Head, hair bun, red scarf.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, -112, 14, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ellipse(ctx, -2, -122, 14, 10);
  ctx.fill();
  ellipse(ctx, -12, -128, 6, 6);
  ctx.fill();
  ctx.fillStyle = P.scarf;
  ctx.fillRect(-15, -100, 30, 9);
  // Scarf tail fluttering behind.
  const flutter = Math.sin(t * 2.2) * 4;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.quadraticCurveTo(-30, -88 + flutter, -34, -72 + flutter);
  ctx.lineTo(-26, -70 + flutter);
  ctx.quadraticCurveTo(-20, -84, -12, -92);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
