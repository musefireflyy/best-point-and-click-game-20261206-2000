// dialogue.js — every line anyone says in "The Lantern Keeper's Last Night".
// Bram is the only speaker, and he remembers: each function below picks the
// line that fits what the player has already done, so the same hotspot can
// answer differently the second time you click it.

import { GameState as S } from './state.js';

export function setLine(speaker, line) {
  S.speaker = speaker;
  S.line = line;
}

// Bram's greeting. First talk unlocks the whole quest; later talks report
// progress and nudge the player toward the next step, never repeat the intro.
export function bramGreeting() {
  if (S.lanternLit) {
    setLine('Bram', 'Look at her burn, keeper. The ships will see us tonight. Thank you.');
    return;
  }
  if (S.oilTaken) {
    setLine('Bram', 'You have the oil! Pour it in the lantern, quick — the storm is nearly on us.');
    return;
  }
  if (S.chestOpened) {
    setLine('Bram', 'The oil flask is in the chest, there. Take it, and mind you don\'t spill a drop.');
    return;
  }
  if (S.knowsLanternNeedsOil) {
    setLine('Bram', 'The oil is locked in my sea-chest. The brass key on your belt opens it — always has.');
    return;
  }
  S.talkedToBram = true;
  S.knowsLanternNeedsOil = true;
  setLine('Bram', 'Storm\'s coming off the reef, and my lantern\'s dry as a bone. The oil\'s in my sea-chest — fetch it, keeper, before the ships lose the light.');
}

// What Bram says when the player shows him the torn map page. He remembers
// the map afterwards, and the window line changes because of it.
export function bramAboutMap() {
  if (S.mapShownToBram) {
    setLine('Bram', 'Aye, that reef took my brother\'s boat, thirty winters back. That\'s why the light matters.');
    return;
  }
  S.mapShownToBram = true;
  setLine('Bram', 'That torn page... that\'s the reef chart. My brother went down on those rocks. Keep it close — it\'s why we keep the light.');
}

// The window's storm, narrated. After the map, Bram names the reef.
export function windowLine() {
  S.windowWatched = true;
  if (S.lanternLit) {
    setLine('Bram', 'There — the beam cuts straight through the rain. Every ship for twenty miles can see it now.');
    return;
  }
  if (S.mapShownToBram) {
    setLine('You', 'Rain hammers the glass. Past the reef rocks, black water heaves — the same reef from the torn map.');
    return;
  }
  setLine('You', 'Rain hammers the glass. Gulls fight the wind over a black, heaving sea, and the sky keeps splitting open.');
}

// The lantern, in each of its states.
export function lanternLine() {
  if (S.lanternLit) {
    setLine('Bram', 'Steady now. She\'ll burn all night, and the ships will find the harbour mouth.');
    return;
  }
  if (S.oilTaken) {
    setLine('You', 'The lantern is dry and cold. The oil flask is in your hand — pour it in, then strike the light.');
    return;
  }
  S.knowsLanternNeedsOil = true;
  setLine('You', 'The brass lantern hangs dark and empty. No oil, no light — and the storm is already here.');
}

// The sea-chest, locked and then open.
export function chestLine() {
  if (S.chestOpened) {
    if (S.oilTaken) {
      setLine('You', 'The chest stands open, empty but for a coiled rope and the smell of salt and tar.');
    } else {
      setLine('You', 'Inside the chest: a flask of lamp oil, wrapped in sailcloth. Take it.');
    }
    return;
  }
  setLine('You', 'The sea-chest is locked tight, its brass hasp green with salt. It wants a key.');
}

// The winning line, spoken once the lantern is lit.
export function winningLine() {
  setLine('Bram', 'She\'s lit! The light is lit! Tonight no ship dies on my reef — not while I keep this lamp.');
}
