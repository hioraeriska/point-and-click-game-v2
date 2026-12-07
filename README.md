# The Saltlight Inn — Second Bell

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hioraeriska/point-and-click-game-v2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hioraeriska/point-and-click-game-v2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that runs offline in a desktop
browser from static files. Courier **Wren** reaches the tide-locked
Saltlight Inn at dusk — and the storm lamp is dark. The ferry only sights the
inn when the lamp burns, so Wren has one evening to wake the light.

## The game

- **Two painted scenes**: the inn's common room (hearth, bar, round
  storm-eye window, tide clock) and the lamplighter's cellar below the hatch.
- **A story-solved puzzle chain**: feed Moss the hearth cat, win the brass
  cellar key, brave the cellar for the striker and oil, light the storm lamp,
  and ring the rope bell to call the ferry home. Nothing is solved by
  combining random objects.
- **An NPC who remembers**: innkeeper Bram's line changes after every step
  you take, and he comments on what you carry.
- **Eight hotspots** with name chips, pulsing outlines and a cursor that
  tells you what clicking will do before you click it.
- **Inventory strip** with the objects you carry, always visible; click an
  object, then click the world to use it there.
- **Keyboard**: arrows walk, `1`–`5` pick an inventory object, `Tab` cycles
  hotspots, `Enter` uses, `H` shows help. Mouse does everything too.
- **Sound**: tiny WebAudio bleeps only — no sound files, no network, ever.

## Play it

Open `game/index.html` in a desktop browser, or serve the `game/` folder
with any static server. Screenshots are staged through the real game loop
with `?shot=1` … `?shot=4`.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — canvas, palette and hotspot layout
- `game/src/state.js` — game state, inventory and flags
- `game/src/dialogue.js` — Bram's lines and examination text
- `game/src/puzzles.js` — the story puzzle chain (use object on hotspot)
- `game/src/paint.js` — the painted scenes, characters and props
- `game/src/render.js` — frame, dialogue box, inventory strip, hotspot chips
- `game/src/input.js` — mouse, keyboard and cursor labels
- `game/src/audio.js` — WebAudio bleeps
- `game/src/shots.js` — staged screenshot scenes through the real loop
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — hands the game, screenshots and dossier to make.fun
- `screenshots/` — four real renders of the game's own code
