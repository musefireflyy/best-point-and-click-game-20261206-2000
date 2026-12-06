// inventory.js — the keeper's pockets. The strip at the bottom of the screen
// always shows what the player carries; the game starts with exactly two
// objects, and a third (the lamp oil) joins only after the chest is opened.
// Selecting an item, then clicking a hotspot, tries to use the item there.

import { GameState as S } from './state.js';

// The item catalogue. `id` is stable; `name` is what the cursor label shows;
// `blurb` is the line shown when the player examines the item on its own.
export const ITEMS = {
  brassKey: {
    id: 'brassKey',
    name: 'Brass Key',
    blurb: 'A heavy brass key, green at the edges with salt. It has opened the sea-chest for forty years.',
  },
  tornMap: {
    id: 'tornMap',
    name: 'Torn Map Page',
    blurb: 'A torn page from a reef chart. A red circle marks the rocks, and a note in faded ink: "EST. 1847 — KEEP THE LIGHT."',
  },
  lampOil: {
    id: 'lampOil',
    name: 'Lamp Oil',
    blurb: 'A flask of clear lamp oil, wrapped in sailcloth. It smells of tar and summer.',
  },
};

// The order the strip shows. The oil slot appears once it is taken — and
// leaves again once it is poured into the lantern, the flask now empty.
export function carriedItems() {
  const items = [ITEMS.brassKey, ITEMS.tornMap];
  if (S.oilTaken && !S.lanternLit) items.push(ITEMS.lampOil);
  return items;
}

export function hasItem(id) {
  return carriedItems().some((item) => item.id === id);
}

export function selectItem(id) {
  S.selectedItem = S.selectedItem === id ? null : id;
  return S.selectedItem;
}

export function clearSelection() {
  S.selectedItem = null;
}

// Examining an item shows its blurb, and the map has a story beat of its own:
// showing it to Bram is a real interaction, not just flavour.
export function examineItem(id, onShowMapToBram) {
  const item = ITEMS[id];
  if (!item) return;
  if (id === 'tornMap' && typeof onShowMapToBram === 'function') {
    onShowMapToBram();
    return;
  }
  S.speaker = 'You';
  S.line = item.blurb;
}
