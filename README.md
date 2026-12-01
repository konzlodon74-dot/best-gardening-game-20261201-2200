# Sunpetal Acres

![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/konzlodon74-dot/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/konzlodon74-dot/best-gardening-game-20261201-2200/reward.svg)

An original tiny gardening game built for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).

Plant seeds in twelve raised beds, keep the soil watered with the watering
can, watch crops grow through five stages (Seed, Sprout, Young, Mature,
Ripe), harvest them into the basket, sell the harvest for coins, and buy
more seeds. Four crops — radish, tomato, pumpkin and kale — each grow on a
different schedule and each loves one season: plant with the season's
calendar and they race ahead; plant against it and they crawl.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). Mouse clicks use the selected tool on a bed; keys 1–4 pick
a seed, W is the watering can, H the harvest basket, S sells the harvest,
and Space ends the day. Seasons turn every seven days.

## Layout

- `game/index.html`, `game/style.css` — page and panels (calendar, inventories, shop)
- `game/src/crops.js` — crop catalogue, seasons, growth rules
- `game/src/garden.js` — garden state: beds, inventories, coins, day cycle
- `game/src/render.js` — canvas drawing: beds, crops at every stage, gardener with tools
- `game/src/main.js` — input, day clock, panel wiring
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output folder and writes `dossier.json` with `vendor/makefun-game.ts`
