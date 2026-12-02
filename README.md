# LOAM AND LANTERN

A 28-day gardening game across four seasons. Plant sunberries (ripe in 2
watered nights), ember peppers (3 nights) and moonmelons (5 nights) in 24
beds, keep the soil wet so crops grow overnight, and time your harvests to
each season's +60% bonus crop. Soil moisture carries between days, two
thirsty nights wither a crop, rain soaks every bed for free, and winter
frost slows growth while raising all prices. Fourteen energy a day, a seed
shop, a harvest basket, and a Harvest Festival score at day 28.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static file server). No network, no build step.

- Click a bed — use the tool in hand (seed packet, watering can, basket)
- Keys 1–5 — pick a tool · Space — end the day · R — new year after day 28

Screenshot presets for reproducibility: `?shot=spring|summer|autumn|final&seed=N`.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `game/src/crops.js` — crop catalogue, seasons, weather
- `game/src/garden.js` — garden state and day-cycle rules
- `game/src/render.js` — calendar, SVG plants, tools, inventory
- `game/src/audio.js` — synthesized garden sounds
- `game/src/rng.js` — seeded random helpers
- `game/src/main.js` — boot, clicks, keyboard, screenshot presets

MIT licensed. Original code, art and sounds.
