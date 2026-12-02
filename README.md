# GLASSHOUSE NOCTURNE — a gardening game

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/glasshouse-nocturne/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vivivexa/glasshouse-nocturne/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A 48-day gardening year inside a night glasshouse of teal panes and
warm amber lamps. Plant six original crops — Moonpetal, Amberberry,
Glowcap, Tealfern, Embermelon, and the giant magenta Stargourd —
keep the soil damp, let the fireflies pollinate your flowering
beds, fill patron orders at the night market stall, and finish with
the Grand Bloom Festival. This entry was built for the
[best-gardening-game-20261201-2200 bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
on make.fun.

## How to play

- **Enter** — start the game / end the day and let the night grow
- **Click a bed** — tend it: plant the selected seed in an empty bed,
  water a thirsty crop, or harvest a sparkling ripe bed
- **1–6** — choose which seed to plant (or click a seed packet)
- **WASD / arrow keys** — walk the glasshouse
- **E** — tend the nearest bed · **C** — work in compost
- **F** — sell the harvest basket at the night market stall
- **B** — open the shop (seeds, brighter lamps, irrigation channels,
  grand watering can, firefly hive, compost bin)
- **P** — pause · **M** — mute · **R** — garden a new year

## The glasshouse year

Four 12-day seasons turn on the great calendar dial: Bloomtide,
Sunspire, Emberfall, and Frostglass. Every crop answers to the
seasons differently — Stargourd loves Bloomtide, Embermelon drinks
deep in Sunspire and Emberfall, Tealfern thrives in Frostglass — so
what you plant tonight is a wager on what the calendar rewards.
Soil moisture and fertility carry between days, flowering beds draw
pollinating fireflies for a bigger harvest, and patrons pay premium
prices for the crops their season craves. On night 48 the Grand
Bloom Festival scores your year in stars.

## Run it

Serve the `game/` folder with any static server, or:

```
node serve.ts
```

then open http://localhost:8080. The hand-in program is `main.ts`
(Node 22, standard library only): it copies `game/` and
`screenshots/` to `/output` and writes the dossier with the vendored
`buildDossier` library.
