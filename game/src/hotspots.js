// hotspots.js — what happens when the player clicks something.
// The puzzle is solved from the story, not by trying every item on every
// hotspot: the key belongs to the chest, the oil belongs to the lantern, and
// the map belongs to Bram. Wrong pairings answer with a line, never silence.

import { GameState as S } from './state.js';
import {
  bramGreeting,
  bramAboutMap,
  windowLine,
  lanternLine,
  chestLine,
  winningLine,
  setLine,
} from './dialogue.js';
import { hasItem, clearSelection } from './inventory.js';
import {
  playClick,
  playSelect,
  playLocked,
  playUnlock,
  playThunder,
  startLanternMusic,
} from './audio.js';

// --- the three puzzle steps, each its own function -------------------------

// Step 2 of 3: the brass key opens the sea-chest.
function unlockChestWithKey() {
  S.chestOpened = true;
  clearSelection();
  playUnlock();
  setLine('You', 'The brass key turns with a salty click. Inside the chest: a flask of lamp oil, wrapped in sailcloth.');
}

// Step 2b: taking the oil out of the open chest.
function takeOilFromChest() {
  S.oilTaken = true;
  playSelect();
  setLine('You', 'You lift the flask of lamp oil out of the chest. It is heavier than it looks — a whole night of light, in your hand.');
}

// Step 3 of 3: pouring the oil in and lighting the lantern wins the game.
function lightLanternWithOil() {
  S.lanternLit = true;
  S.gameWon = true;
  clearSelection();
  playUnlock();
  startLanternMusic();
  winningLine();
}

// --- hotspot click handlers ------------------------------------------------

export function clickLantern() {
  if (S.lanternLit) {
    lanternLine();
    playClick();
    return;
  }
  if (S.selectedItem === 'lampOil') {
    lightLanternWithOil();
    return;
  }
  if (S.selectedItem) {
    setLine('You', 'That doesn\'t belong in the lantern. It needs oil — nothing else will burn in her.');
    playLocked();
    clearSelection();
    return;
  }
  lanternLine();
  playClick();
}

export function clickChest() {
  if (!S.chestOpened) {
    if (S.selectedItem === 'brassKey') {
      unlockChestWithKey();
      return;
    }
    if (S.selectedItem) {
      setLine('You', 'That won\'t open a locked sea-chest. The brass key is the only thing that ever has.');
      playLocked();
      clearSelection();
      return;
    }
    chestLine();
    playLocked();
    return;
  }
  if (!S.oilTaken) {
    takeOilFromChest();
    return;
  }
  chestLine();
  playClick();
}

export function clickWindow() {
  if (S.selectedItem) {
    setLine('You', 'You can\'t use that on the window. The storm is outside; the work is in here.');
    playLocked();
    clearSelection();
    return;
  }
  S.flash = 1;
  playThunder();
  windowLine();
}

export function clickBram() {
  if (S.selectedItem === 'tornMap') {
    clearSelection();
    playSelect();
    bramAboutMap();
    return;
  }
  if (S.selectedItem) {
    setLine('Bram', 'Eh? What\'s that for, keeper? No — hold onto it. The lantern is what needs doing.');
    playLocked();
    clearSelection();
    return;
  }
  playClick();
  bramGreeting();
}

// --- hotspot lookup --------------------------------------------------------

// Hotspots are circles on the canvas: an id, a centre, a radius, a label the
// cursor shows, and the click handler. The render module draws them; this
// module answers clicks. Bram is a hotspot too — talking to him is the game.
export const HOTSPOTS = [
  { id: 'lantern', x: 640, y: 250, r: 78, label: 'Brass Lantern', onClick: clickLantern },
  { id: 'window', x: 1020, y: 240, r: 120, label: 'Storm Window', onClick: clickWindow },
  { id: 'chest', x: 280, y: 475, r: 88, label: 'Locked Sea-Chest', onClick: clickChest },
  { id: 'bram', x: 830, y: 470, r: 90, label: 'Old Bram, the Keeper', onClick: clickBram },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// The label a hotspot shows depends on the story, not just its name: a lit
// lantern, an opened chest and a remembered map all read differently.
export function hotspotLabel(h) {
  if (h.id === 'lantern') return S.lanternLit ? 'Lantern — Lit!' : S.oilTaken ? 'Lantern — Pour the oil' : 'Brass Lantern';
  if (h.id === 'chest') return S.chestOpened ? (S.oilTaken ? 'Sea-Chest — Empty' : 'Sea-Chest — Open') : 'Locked Sea-Chest';
  if (h.id === 'window') return S.windowWatched ? 'Storm Window' : 'Storm Window';
  return h.label;
}

// Inventory slots live in the strip at the bottom; this is their hit test.
export function inventorySlotAt(x, y, slots) {
  for (const slot of slots) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

export { hasItem };
