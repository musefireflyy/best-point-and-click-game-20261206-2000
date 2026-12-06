// state.js — the single source of truth for "The Lantern Keeper's Last Night".
// Every flag here is a fact the keeper, Bram, remembers: the game never forgets
// what the player did, and Bram's lines change because of it.

export const GameState = {
  // Story progress, in order. The puzzle is three steps long on purpose:
  //   1. learn the lantern needs oil (talk to Bram, or click the lantern)
  //   2. open the sea-chest with the brass key and take the lamp oil
  //   3. pour the oil into the lantern and light it before the storm hits
  talkedToBram: false,
  knowsLanternNeedsOil: false,
  chestOpened: false,
  oilTaken: false,
  lanternLit: false,
  mapShownToBram: false,
  windowWatched: false,
  gameWon: false,

  // Which inventory slot is selected (null = none). A selected item is the
  // one the next hotspot click tries to use.
  selectedItem: null,

  // The line currently showing in the dialogue bar, and who says it.
  speaker: 'Bram',
  line: '',

  // Transient juice: lightning flash timer, gull positions, beam sweep angle.
  flash: 0,
  beamAngle: -0.5,
  time: 0,
};

export function resetGameState() {
  GameState.talkedToBram = false;
  GameState.knowsLanternNeedsOil = false;
  GameState.chestOpened = false;
  GameState.oilTaken = false;
  GameState.lanternLit = false;
  GameState.mapShownToBram = false;
  GameState.windowWatched = false;
  GameState.gameWon = false;
  GameState.selectedItem = null;
  GameState.speaker = 'Bram';
  GameState.line = '';
  GameState.flash = 0;
  GameState.beamAngle = -0.5;
  GameState.time = 0;
}
