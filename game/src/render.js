// render.js — paints the whole game on one canvas, 1280x720, every frame.
// The art is all code: dusk gradients, a storm sea through the window, a
// hanging brass lantern, a locked sea-chest, and Old Bram himself, drawn with
// a clear silhouette — a tall keeper in a yellow oilskin coat and a wide
// brim hat. Nothing is loaded from a file; nothing is borrowed.

import { GameState as S } from './state.js';
import { CANVAS_W, CANVAS_H, DIALOGUE_BAR, INVENTORY_BAR, SCENE_ANCHORS, inventorySlots } from './scene.js';
import { carriedItems } from './inventory.js';
import { HOTSPOTS, hotspotLabel } from './hotspots.js';

// --- small drawing helpers -------------------------------------------------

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

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxW, lineH, size, color) {
  ctx.font = `600 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

// --- the room ---------------------------------------------------------------

// The cottage at dusk: a warm wooden wall, a plank floor, a cold blue window
// on the storm. The window is the scene's focal point — the eye goes there
// first, then to the lantern hanging in the middle of the room.
function paintRoom(ctx) {
  // Wall: deep dusk plum fading to warm brown near the lamp light.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#2b2138');
  wall.addColorStop(0.55, '#4a3226');
  wall.addColorStop(1, '#5d4128');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, 560);

  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // Floor: dark boards.
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#3a2a1a');
  floor.addColorStop(1, '#241811');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, CANVAS_W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 40; x < CANVAS_W; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }

  // A braided rug under the table, the room's warm centre.
  ctx.fillStyle = '#6e2f28';
  ellipse(ctx, 640, 520, 260, 34);
  ctx.fill();
  ctx.fillStyle = '#8a3d2f';
  ellipse(ctx, 640, 520, 210, 26);
  ctx.fill();
  ctx.fillStyle = '#a8543a';
  ellipse(ctx, 640, 520, 150, 18);
  ctx.fill();
}

// The storm window: rain, a heaving sea, gulls, and lightning. When the
// lantern is lit, the lighthouse beam sweeps out of it across the water.
function paintWindow(ctx) {
  const w = SCENE_ANCHORS.window;
  const x0 = w.x - w.w / 2;
  const y0 = w.y - w.h / 2;

  // Frame.
  ctx.fillStyle = '#1c1410';
  roundRect(ctx, x0 - 12, y0 - 12, w.w + 24, w.h + 24, 10);
  ctx.fill();

  // Sky in the storm: bruised blue-grey, flashing white on lightning.
  const flash = S.flash > 0 ? S.flash * 0.7 : 0;
  const sky = ctx.createLinearGradient(0, y0, 0, y0 + w.h);
  sky.addColorStop(0, `rgb(${58 + flash * 180},${66 + flash * 170},${96 + flash * 140})`);
  sky.addColorStop(1, `rgb(${24 + flash * 120},${30 + flash * 110},${52 + flash * 100})`);
  ctx.fillStyle = sky;
  ctx.fillRect(x0, y0, w.w, w.h);

  // Lightning bolt, only while the flash lasts.
  if (S.flash > 0.25) {
    ctx.strokeStyle = `rgba(255,250,220,${S.flash})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0 + 60, y0 + 6);
    ctx.lineTo(x0 + 44, y0 + 55);
    ctx.lineTo(x0 + 62, y0 + 58);
    ctx.lineTo(x0 + 40, y0 + 118);
    ctx.stroke();
  }

  // Sea: dark rolling bands with white caps.
  ctx.fillStyle = '#101c2e';
  ctx.fillRect(x0, y0 + 150, w.w, w.h - 150);
  ctx.strokeStyle = 'rgba(200,220,240,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = y0 + 168 + i * 28;
    ctx.beginPath();
    for (let xx = x0; xx <= x0 + w.w; xx += 14) {
      const yOff = Math.sin((xx + S.time * 40 + i * 50) / 34) * 4;
      if (xx === x0) ctx.moveTo(xx, yy + yOff);
      else ctx.lineTo(xx, yy + yOff);
    }
    ctx.stroke();
  }

  // The reef rocks, black teeth in the water.
  ctx.fillStyle = '#0a0d14';
  ctx.beginPath();
  ctx.moveTo(x0 + 18, y0 + w.h);
  ctx.lineTo(x0 + 30, y0 + 196);
  ctx.lineTo(x0 + 52, y0 + w.h);
  ctx.moveTo(x0 + 120, y0 + w.h);
  ctx.lineTo(x0 + 138, y0 + 208);
  ctx.lineTo(x0 + 162, y0 + w.h);
  ctx.fill();

  // Two gulls fighting the wind.
  ctx.strokeStyle = 'rgba(240,240,230,0.9)';
  ctx.lineWidth = 2.5;
  const gullX = x0 + 70 + Math.sin(S.time * 0.7) * 18;
  const gullY = y0 + 62 + Math.sin(S.time * 1.3) * 8;
  ctx.beginPath();
  ctx.moveTo(gullX - 12, gullY);
  ctx.quadraticCurveTo(gullX - 4, gullY - 8, gullX, gullY);
  ctx.quadraticCurveTo(gullX + 4, gullY - 8, gullX + 12, gullY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gullX + 42, gullY + 26);
  ctx.quadraticCurveTo(gullX + 48, gullY + 18, gullX + 54, gullY + 26);
  ctx.quadraticCurveTo(gullX + 60, gullY + 18, gullX + 66, gullY + 26);
  ctx.stroke();

  // Rain streaks across the glass.
  ctx.strokeStyle = 'rgba(190,210,235,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x0 + ((i * 47 + S.time * 260) % w.w);
    const ry = y0 + ((i * 83 + S.time * 420) % w.h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 14);
    ctx.stroke();
  }

  // The lighthouse beam, sweeping once the lantern is lit.
  if (S.lanternLit) {
    const beam = ctx.createLinearGradient(x0, y0 + 130, x0 + w.w, y0 + 60);
    beam.addColorStop(0, 'rgba(255,230,150,0.85)');
    beam.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, y0 + 140);
    ctx.lineTo(x0 + w.w - 6, y0 + 40 + Math.sin(S.time * 0.6) * 26);
    ctx.lineTo(x0 + w.w - 6, y0 + 96 + Math.sin(S.time * 0.6) * 26);
    ctx.lineTo(x0 + 8, y0 + 168);
    ctx.closePath();
    ctx.fill();
  }

  // Crossbars and a small brass latch.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(x0 + w.w / 2 - 5, y0, 10, w.h);
  ctx.fillRect(x0, y0 + w.h / 2 - 5, w.w, 10);
  ctx.fillStyle = '#b08d3e';
  ctx.fillRect(x0 + w.w - 26, y0 + w.h / 2 - 8, 16, 16);
}

// The table, the stove, and the little homely things that make the cottage
// a place, not a backdrop: a chipped mug, a log basket, a coiled rope.
function paintFurniture(ctx) {
  // Table under the lantern.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(520, 400, 240, 16);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(536, 416, 14, 108);
  ctx.fillRect(730, 416, 14, 108);
  // A chipped mug and a book on the table.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(560, 378, 26, 22);
  ctx.fillStyle = '#2f4a3a';
  ctx.fillRect(700, 386, 44, 14);

  // The stove, left, with a warm glow of its own.
  ctx.fillStyle = '#22201e';
  roundRect(ctx, 96, 380, 120, 140, 8);
  ctx.fill();
  const stoveGlow = ctx.createRadialGradient(156, 450, 4, 156, 450, 60);
  stoveGlow.addColorStop(0, 'rgba(255,150,60,0.85)');
  stoveGlow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = stoveGlow;
  ellipse(ctx, 156, 450, 60, 44);
  ctx.fill();
  ctx.fillStyle = '#0e0d0c';
  roundRect(ctx, 136, 428, 40, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ellipse(ctx, 156, 450, 12, 12);
  ctx.fill();
}

// --- the hotspots themselves ------------------------------------------------

// The brass lantern: hanging from a chain over the table. Unlit it is dull
// brass; lit, it throws a warm glow across the whole room and the window.
function paintLantern(ctx) {
  const { x, y } = SCENE_ANCHORS.lantern;
  // Chain.
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 96);
  ctx.lineTo(x, 158);
  ctx.stroke();

  // Glow first, so the lantern sits inside it.
  if (S.lanternLit) {
    const glow = ctx.createRadialGradient(x, y + 8, 10, x, y + 8, 260);
    glow.addColorStop(0, 'rgba(255,200,90,0.5)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ellipse(ctx, x, y + 8, 260, 260);
    ctx.fill();
  }

  // Body: brass frame, glass panes, a cap and a ring.
  ctx.fillStyle = S.lanternLit ? '#ffd970' : '#8a6d2f';
  ctx.fillRect(x - 34, y - 46, 68, 12);
  ctx.fillStyle = S.lanternLit ? '#fff3c0' : '#3a3f4a';
  ctx.fillRect(x - 28, y - 34, 56, 66);
  ctx.strokeStyle = '#6b5220';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 28, y - 34, 56, 66);
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 34);
  ctx.lineTo(x + 28, y + 32);
  ctx.moveTo(x + 28, y - 34);
  ctx.lineTo(x - 28, y + 32);
  ctx.stroke();
  ctx.fillStyle = S.lanternLit ? '#ffd970' : '#8a6d2f';
  ctx.fillRect(x - 40, y + 32, 80, 10);
  ctx.fillRect(x - 8, y - 58, 16, 14);
  // The flame.
  if (S.lanternLit) {
    ctx.fillStyle = '#ffdf6b';
    ellipse(ctx, x, y + 6, 9, 16 + Math.sin(S.time * 6) * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ellipse(ctx, x, y + 10, 5, 9);
    ctx.fill();
  }
}

// The sea-chest: iron-bound oak, a brass hasp, a coiled rope beside it. Its
// lid stands open once the key has done its work, and the oil is gone once
// it is taken.
function paintChest(ctx) {
  const { x, y } = SCENE_ANCHORS.chest;
  // Coiled rope.
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + 108, y + 52, 22 - i * 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Body.
  ctx.fillStyle = '#5a3a1e';
  roundRect(ctx, x - 86, y - 6, 172, 66, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4a26';
  roundRect(ctx, x - 86, y - 6, 172, 26, 8);
  ctx.fill();
  // Iron bands.
  ctx.fillStyle = '#2c2c30';
  ctx.fillRect(x - 66, y - 6, 12, 66);
  ctx.fillRect(x + 54, y - 6, 12, 66);
  // Brass hasp and lock.
  ctx.fillStyle = '#b08d3e';
  ctx.fillRect(x - 10, y + 8, 20, 26);
  if (!S.chestOpened) {
    ctx.fillStyle = '#7a6528';
    ellipse(ctx, x, y + 30, 9, 11);
    ctx.fillStyle = '#2c2c30';
    ctx.fillRect(x - 2, y + 28, 4, 8);
  }
  // Open lid, leaning back.
  if (S.chestOpened) {
    ctx.save();
    ctx.translate(x - 86, y - 6);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#4a2f18';
    roundRect(ctx, 0, -34, 172, 30, 8);
    ctx.fill();
    ctx.restore();
    // The oil flask, while it is still inside.
    if (!S.oilTaken) {
      ctx.fillStyle = '#c8d8c0';
      roundRect(ctx, x - 14, y - 34, 28, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#8a6d2f';
      ctx.fillRect(x - 5, y - 42, 10, 10);
      text(ctx, 'OIL', x, y - 16, 11, '#3a4a2a', 'center', '700');
    }
  }
}

// Old Bram, the keeper: a tall silhouette in a yellow oilskin coat and a
// wide-brim hat, white beard, one hand on his hip, the other holding his
// pipe. He reads by silhouette alone — the coat is the shape of him.
function paintBram(ctx) {
  const { x, y } = SCENE_ANCHORS.bram;
  const bob = Math.sin(S.time * 1.4) * 2;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, y + 78, 52, 10);
  ctx.fill();

  // Oilskin coat: a broad yellow bell from shoulders to boots.
  ctx.fillStyle = '#d8a820';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 58 + bob);
  ctx.quadraticCurveTo(x - 52, y + 10, x - 46, y + 74);
  ctx.lineTo(x + 46, y + 74);
  ctx.quadraticCurveTo(x + 52, y + 10, x + 26, y - 58 + bob);
  ctx.closePath();
  ctx.fill();
  // Coat shading and buttons.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 26, y - 58 + bob, 10, 132);
  ctx.fillStyle = '#3a2a12';
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, x + 2, y - 34 + i * 26 + bob, 3, 3);
    ctx.fill();
  }

  // Head: weathered face, white beard, wide-brim hat.
  ctx.fillStyle = '#d8a080';
  ellipse(ctx, x, y - 72 + bob, 17, 19);
  ctx.fill();
  ctx.fillStyle = '#e8e8e0';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 64 + bob);
  ctx.quadraticCurveTo(x, y - 34 + bob, x + 15, y - 64 + bob);
  ctx.quadraticCurveTo(x + 10, y - 44 + bob, x, y - 42 + bob);
  ctx.quadraticCurveTo(x - 10, y - 44 + bob, x - 15, y - 64 + bob);
  ctx.fill();
  // Hat: broad brim, tall crown.
  ctx.fillStyle = '#4a3a22';
  ellipse(ctx, x, y - 86 + bob, 34, 8);
  ctx.fill();
  ctx.fillRect(x - 16, y - 112 + bob, 32, 28);
  ctx.fillStyle = '#d8a820';
  ctx.fillRect(x - 16, y - 92 + bob, 32, 5);
  // Eyes, looking at the player.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x - 6, y - 74 + bob, 2, 2.5);
  ctx.fill();
  ellipse(ctx, x + 6, y - 74 + bob, 2, 2.5);
  ctx.fill();

  // Left arm on his hip, right arm holding a pipe.
  ctx.strokeStyle = '#d8a820';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 48 + bob);
  ctx.lineTo(x - 44, y - 8 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 48 + bob);
  ctx.lineTo(x + 44, y - 18 + bob);
  ctx.stroke();
  // Pipe with a curl of smoke.
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x + 40, y - 24 + bob, 16, 7);
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 54, y - 24 + bob);
  ctx.quadraticCurveTo(x + 60, y - 40 + bob, x + 52, y - 52 + bob);
  ctx.stroke();

  // Boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(x - 34, y + 70, 26, 10);
  ctx.fillRect(x + 8, y + 70, 26, 10);
}

// --- dialogue bar, inventory strip, labels ---------------------------------

// The dialogue bar: speaker name in gold, the line in warm white, wrapped to
// two lines. A line is always showing — the game never leaves the player
// staring at a silent room.
function paintDialogueBar(ctx) {
  const b = DIALOGUE_BAR;
  ctx.fillStyle = 'rgba(12,10,16,0.88)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, S.speaker.toUpperCase(), b.x + 24, b.y + 20, 15, '#e8c860', 'left', '700');
  const line = S.line || 'Click the lantern, the window, the sea-chest — or talk to Old Bram.';
  wrapText(ctx, line, b.x + 24, b.y + 46, b.w - 48, 22, 18, '#f2ead8');
}

// The inventory strip: a labelled bar with a slot for each carried item.
// Each slot shows a drawn icon and the item's name; the selected slot glows.
function paintInventoryBar(ctx, slots) {
  const b = INVENTORY_BAR;
  ctx.fillStyle = 'rgba(12,10,16,0.88)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#6b5a34';
  ctx.lineWidth = 1.5;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, 'POCKETS', b.x + 24, b.y + b.h / 2, 14, '#c8b880', 'left', '700');

  const items = carriedItems();
  items.forEach((item, i) => {
    const slot = slots[i];
    if (!slot) return;
    const selected = S.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(232,200,96,0.28)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8c860' : '#8a7a5a';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    paintItemIcon(ctx, item.id, slot.x + 26, slot.y + slot.h / 2);
    text(ctx, item.name, slot.x + 52, slot.y + slot.h / 2 + 1, 15, selected ? '#ffe9a0' : '#e8ddc0');
  });
  text(ctx, 'Click an item, then click where to use it  •  1/2/3 select  •  Tab cycles hotspots', b.x + b.w - 24, b.y + b.h / 2, 12, '#9a8a6a', 'right', '400');
}

// The item icons, drawn small: a brass key, a torn map page, an oil flask.
export function paintItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'brassKey') {
    ctx.strokeStyle = '#e8c860';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 6);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 6);
    ctx.stroke();
  } else if (id === 'tornMap') {
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.lineTo(11, -12);
    ctx.lineTo(11, 12);
    ctx.lineTo(4, 7);
    ctx.lineTo(0, 12);
    ctx.lineTo(-6, 7);
    ctx.lineTo(-11, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, -5);
    ctx.quadraticCurveTo(0, 2, 7, -6);
    ctx.moveTo(-7, 3);
    ctx.lineTo(7, 5);
    ctx.stroke();
    ctx.fillStyle = '#a83a2a';
    ellipse(ctx, 4, -2, 3, 3);
    ctx.fill();
  } else if (id === 'lampOil') {
    ctx.fillStyle = '#c8d8c0';
    roundRect(ctx, -8, -8, 16, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#8a6d2f';
    ctx.fillRect(-3, -14, 6, 7);
    text(ctx, 'OIL', 0, 4, 8, '#3a4a2a', 'center', '700');
  }
  ctx.restore();
}

// Hotspot labels: a small pulsing ring and a name chip under each hotspot,
// so the three usable spots read as usable at a glance — even in a still
// screenshot. The hovered (or keyboard-focused) hotspot's chip turns gold.
export function paintHotspotLabels(ctx, hoverId, focusId) {
  const pulse = 0.5 + Math.sin(S.time * 2.4) * 0.5;
  for (const h of HOTSPOTS) {
    const active = h.id === hoverId || h.id === focusId;
    const alpha = active ? 0.95 : 0.45 + pulse * 0.25;
    ctx.strokeStyle = `rgba(232,200,96,${alpha})`;
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (active ? 1.0 : 0.94), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const label = hotspotLabel(h);
    ctx.font = '700 14px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const chipW = tw + 22;
    const chipX = h.x - chipW / 2;
    // Chips sit just inside the ring's bottom — unless that would run into
    // the dialogue bar, in which case they sit just above the ring instead.
    let chipY = h.y + h.r - 8;
    if (chipY + 26 > 560) chipY = h.y - h.r - 34;
    ctx.fillStyle = active ? 'rgba(40,30,10,0.95)' : 'rgba(12,10,16,0.8)';
    roundRect(ctx, chipX, chipY, chipW, 26, 13);
    ctx.fill();
    ctx.strokeStyle = active ? '#e8c860' : '#8a7a5a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, chipX, chipY, chipW, 26, 13);
    ctx.stroke();
    text(ctx, label, h.x, chipY + 14, 14, active ? '#ffe9a0' : '#e8ddc0', 'center', '700');
  }
}

// The cursor line: what the mouse is over, in the player's own words —
// "Brass Lantern — click to look" — plus which item is in hand, if any.
export function paintCursorLine(ctx, hoverId, mouseX, mouseY) {
  let line = '';
  if (hoverId) {
    const h = HOTSPOTS.find((spot) => spot.id === hoverId);
    if (h) line = S.selectedItem ? `Use ${S.selectedItem === 'brassKey' ? 'Brass Key' : S.selectedItem === 'tornMap' ? 'Torn Map Page' : 'Lamp Oil'} on ${hotspotLabel(h)}` : `${hotspotLabel(h)} — click`;
  } else if (S.selectedItem) {
    line = 'Click a hotspot to use it — or click the item again to put it away.';
  }
  if (!line) return;
  ctx.font = '600 15px Georgia, serif';
  const tw = ctx.measureText(line).width;
  const x = Math.min(Math.max(mouseX + 16, 8), CANVAS_W - tw - 28);
  const y = Math.min(mouseY + 18, CANVAS_H - 34);
  ctx.fillStyle = 'rgba(12,10,16,0.92)';
  roundRect(ctx, x, y, tw + 20, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, tw + 20, 26, 8);
  ctx.stroke();
  text(ctx, line, x + 10, y + 14, 15, '#f2ead8', 'left', '600');
}

// The title ribbon and the win banner.
function paintTitleAndWin(ctx) {
  text(ctx, 'THE LANTERN KEEPER\'S LAST NIGHT', 40, 34, 22, '#e8c860', 'left', '700');
  text(ctx, 'a point & click tale  •  click to explore  •  M mutes the sound', 40, 58, 13, '#b8a888', 'left', '400');
  if (S.gameWon) {
    // A ribbon just under the title, so the win never covers the scene.
    ctx.fillStyle = 'rgba(12,10,16,0.78)';
    ctx.fillRect(0, 76, CANVAS_W, 74);
    ctx.strokeStyle = '#e8c860';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 76);
    ctx.lineTo(CANVAS_W, 76);
    ctx.moveTo(0, 150);
    ctx.lineTo(CANVAS_W, 150);
    ctx.stroke();
    text(ctx, 'THE LIGHT IS LIT — THE SHIPS ARE SAFE', CANVAS_W / 2, 106, 26, '#ffe9a0', 'center', '700');
    text(ctx, 'You kept the light. Thank you, keeper.  (Press R to play again)', CANVAS_W / 2, 136, 16, '#f2ead8', 'center', '400');
  }
}

// --- the frame ----------------------------------------------------------------

export function render(ctx, view) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  paintRoom(ctx);
  paintWindow(ctx);
  paintFurniture(ctx);
  paintChest(ctx);
  paintLantern(ctx);
  paintBram(ctx);
  paintHotspotLabels(ctx, view.hoverId, view.focusId);
  paintDialogueBar(ctx);
  const slots = inventorySlots(carriedItems().length);
  paintInventoryBar(ctx, slots);
  paintCursorLine(ctx, view.hoverId, view.mouseX, view.mouseY);
  paintTitleAndWin(ctx);
  // Lightning flash over everything, fading fast.
  if (S.flash > 0) {
    ctx.fillStyle = `rgba(220,230,255,${S.flash * 0.12})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    S.flash = Math.max(0, S.flash - 0.03);
  }
}
