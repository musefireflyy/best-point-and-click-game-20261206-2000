# The Lantern Keeper's Last Night

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/musefireflyy/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/musefireflyy/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game for the make.fun bounty **"Make the best point and click game"**. It runs offline in a desktop browser from static files — no build step, no network, no libraries. All art is drawn in code on a canvas; all sounds and music are synthesised live with WebAudio.

## The story

Dusk in a lighthouse keeper's cottage. A storm is coming off the reef, and Old Bram's brass lantern is dry as a bone. The lamp oil is locked in his sea-chest, the key is on your belt, and the ships out on the black water are counting on the light.

## How to play

- **Click** the lantern, the storm window, the sea-chest, or Old Bram himself.
- **Click an item** in the pockets strip to pick it up, then click where to use it.
  The brass key opens the sea-chest; the lamp oil belongs in the lantern; the torn map page belongs to Bram.
- **Tab** cycles the hotspots, **Enter** uses the focused one, **1/2/3** pick a pocket item, **M** mutes, **R** restarts after the win.
- Bram remembers what you did — his lines change as the night goes on.

The puzzle is three steps, solved from the story: learn the lantern needs oil, open the chest with the brass key and take the oil, pour it in and light the lamp before the storm hits.

## Run it

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
```

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; `game/src/` holds the game's own source, one job per file:
  `main.js` (boot + input), `render.js` (all canvas painting), `scene.js` (layout),
  `hotspots.js` (click logic + the puzzle), `dialogue.js` (Bram's memory),
  `inventory.js` (the pockets strip), `state.js` (game state), `audio.js` (synth sounds).
- `screenshots/` — real renders of the game in a browser; the first by name is the cover.
