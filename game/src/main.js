// main.js — boots "The Lantern Keeper's Last Night" and runs it.
// One canvas, one loop: read the pointer, answer clicks at once, and repaint
// every frame. Mouse and keyboard both play: Tab cycles the hotspots, Enter
// uses the focused one, 1/2/3 pick an inventory item, R restarts after a win.

import { GameState as S, resetGameState } from './state.js';
import { CANVAS_W, CANVAS_H, inventorySlots, KEYBOARD_ORDER } from './scene.js';
import { carriedItems, selectItem, examineItem } from './inventory.js';
import { HOTSPOTS, hotspotAt, inventorySlotAt } from './hotspots.js';
import { render } from './render.js';
import { bramAboutMap } from './dialogue.js';
import { unlockAudio, playClick, playSelect, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// The canvas bitmap is exactly the game: set its size in code, never in CSS,
// or screenshots come back blank.
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

// What the renderer needs about the pointer right now.
const view = {
  hoverId: null,
  focusId: null,
  mouseX: -100,
  mouseY: -100,
};

let focusIndex = -1;
let lastFrame = performance.now();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function describeAt(x, y) {
  const spot = hotspotAt(x, y);
  view.hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot ? 'pointer' : 'default';
  return spot;
}

function updateStatusLine() {
  const status = document.getElementById('status');
  if (status) status.textContent = `${S.speaker}: ${S.line}`;
}

// A click answers at once: a hotspot acts, an inventory slot selects or
// examines, anywhere else clears the selection and lets Bram's line stand.
function onClick(event) {
  unlockAudio();
  const { x, y } = toGameCoords(event);
  describeAt(x, y);
  const slots = inventorySlots(carriedItems().length);
  const slot = inventorySlotAt(x, y, slots);
  if (slot) {
    const item = carriedItems()[slot.index];
    if (item) {
      // Clicking the selected item again examines it; otherwise it selects.
      if (S.selectedItem === item.id) {
        examineItem(item.id, bramAboutMap);
        playSelect();
      } else {
        selectItem(item.id);
        playSelect();
      }
      updateStatusLine();
    }
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    spot.onClick();
    updateStatusLine();
    return;
  }
  if (S.selectedItem) {
    selectItem(S.selectedItem);
    playClick();
  }
}

function onMove(event) {
  const { x, y } = toGameCoords(event);
  view.mouseX = x;
  view.mouseY = y;
  describeAt(x, y);
}

// Keyboard play: Tab cycles hotspots, Enter uses the focused one, digits
// pick inventory items, R restarts after the win, M mutes.
function onKey(event) {
  unlockAudio();
  if (event.key === 'Tab') {
    event.preventDefault();
    focusIndex = (focusIndex + 1) % KEYBOARD_ORDER.length;
    view.focusId = KEYBOARD_ORDER[focusIndex];
    const spot = HOTSPOTS.find((h) => h.id === view.focusId);
    if (spot) {
      view.mouseX = spot.x;
      view.mouseY = spot.y;
      view.hoverId = spot.id;
    }
    playClick();
    return;
  }
  if (event.key === 'Enter' && view.focusId) {
    const spot = HOTSPOTS.find((h) => h.id === view.focusId);
    if (spot) {
      spot.onClick();
      updateStatusLine();
    }
    return;
  }
  if (event.key >= '1' && event.key <= '3') {
    const item = carriedItems()[Number(event.key) - 1];
    if (item) {
      selectItem(item.id);
      playSelect();
    }
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    toggleMute();
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && S.gameWon) {
    resetGameState();
    focusIndex = -1;
    view.focusId = null;
    S.line = 'A new night, a new storm. The lantern is dark again — and Bram is waiting.';
    updateStatusLine();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  S.time += dt;
  render(ctx, view);
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
canvas.addEventListener('mouseleave', () => {
  view.hoverId = null;
  view.mouseX = -100;
  view.mouseY = -100;
});
window.addEventListener('keydown', onKey);

// Screenshot helper: ?shot=cover|storm|chest|lit opens the game already in a
// state the player can reach by playing, so the maker can photograph it.
// It only sets flags the game itself sets — the code path is the same.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'storm') {
  S.windowWatched = true;
  S.flash = 1;
  S.line = 'Rain hammers the glass. Gulls fight the wind over a black, heaving sea, and the sky keeps splitting open.';
  S.speaker = 'You';
} else if (shot === 'chest') {
  S.talkedToBram = true;
  S.knowsLanternNeedsOil = true;
  S.chestOpened = true;
  S.line = 'The brass key turns with a salty click. Inside the chest: a flask of lamp oil, wrapped in sailcloth.';
  S.speaker = 'You';
} else if (shot === 'lit') {
  S.talkedToBram = true;
  S.knowsLanternNeedsOil = true;
  S.chestOpened = true;
  S.oilTaken = true;
  S.lanternLit = true;
  S.gameWon = true;
  S.line = 'She\'s lit! The light is lit! Tonight no ship dies on my reef — not while I keep this lamp.';
  S.speaker = 'Bram';
} else {
  S.line = 'Storm\'s coming off the reef, and my lantern\'s dry as a bone. The oil\'s in my sea-chest — fetch it, keeper, before the ships lose the light.';
  S.speaker = 'Bram';
}
updateStatusLine();
requestAnimationFrame(frame);
