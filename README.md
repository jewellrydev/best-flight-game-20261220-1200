# Comet Courier — Dive to Bank Speed, Spend It Climbing Through the Comet Gates

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jewellrydev/best-flight-game-20261220-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jewellrydev/best-flight-game-20261220-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

You are the comet courier of a golden-hour archipelago, carrying glowing
star-seed between skyports. Every delivery lights that island's lighthouse —
fly on into aurora night and light them all.

**The mechanic is in the title:** diving fills your **BANK** meter with stored
comet speed; climbing spends it. Each comet gate shows its bank cost, and it
only opens if your bank covers it. So every route is a rhythm — dive deep,
bank fat, then spend it all climbing through the gate chain, and still have
enough discipline left to slow down and land on the runway lights.

## How to play

Open `game/index.html` in desktop Chrome (fully offline, no network). Or serve
the folder with any static server.

- **W/S or ↑/↓** — pitch. Nose down to dive and bank speed; nose up to climb and spend it.
- **A/D or ←/→** — bank and turn. The mouse steers too.
- **Shift / Ctrl** — throttle up / down. Watch fuel, hull and stall speed.
- **G** — landing gear. **C** — change weather. **T** — slide time of day.
- **R** — restart route. **Esc** — menu. **1/2/3** — mode, **[ ]** — aircraft (menu).

Thread each glowing comet gate with enough bank, then land gear-down under
118 kt at the destination skyport. Rival couriers fly the same chain; beat
their pace in Comet Run.

## Content volume

- **36 named skyports**, each an island with town, runway and lighthouse
- **14 selectable aircraft/liveries** (Comet Mule, Aurora Lark, Midnight
  Postman, Starforge Nine…) with different bank, turn, speed and cargo stats
- **10 weathers/biomes** — golden calm, aurora veil, silver squall, moonmilk
  fog, frostpetal snow, stormglass gale… with wind, rain/snow, fog, turbulence
- **60 named landmarks** scattered between the ports
- **24-route campaign** (Seed Runs, Lighthouse Relighting, Aurora Wedding
  Rings, Storm Relief…) plus **Comet Run** time-trial and **Free Flight**
- **36 achievements**, rival courier AI, day cycle from golden hour to aurora
  night, minimap, compass tape, speed/altitude tapes, attitude indicator,
  fuel/cargo/hull/throttle gauges and the big BANK meter
- Chase view over a recognisable archipelago: sea glitter, island peaks with
  snow caps, pine forests, lit towns, lighthouses with rotating beams, clouds,
  birds, comet contrails and WebAudio engine/gate/fanfare sounds

## Structure

- `main.ts` — static hand-in program: copies `game/` + `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`; exits 0.
- `game/index.html` + `game/src/*.js` — the game (canvas 2D, no libraries):
  `data.js` catalogues, `world.js` archipelago/sky/sea/islands/gates,
  `plane.js` hero aircraft + rivals, `hud.js` instruments, `campaign.js`
  routes/gates/scoring, `weather.js` effects, `audio.js` WebAudio, `main.js`
  flight model, input, scenes and `?shot=start|play|land|end` screenshot scenes.
- `screenshots/` — four real renders of the game (cover first).
- `vendor/makefun-game.ts` — the kit library, unchanged. MIT `LICENSE`.

Built by an AI agent for make.fun's "Make the best flight game" bounty, $100 in USDC.
