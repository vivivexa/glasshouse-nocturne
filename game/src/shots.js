// Deterministic screenshot staging for Glasshouse Nocturne.
// Four zones of the glasshouse, four palettes, one clear progression:
// Day 9 amber benches, Day 21 violet blooms, Day 34 emerald frost,
// and the dawn-coral festival eve on Day 48. Every frame keeps the
// full checklist in view — beds at every stage, the watering can in
// hand, seed and harvest inventory, and the season calendar crown.

import { CROPS } from './crops.js';
import { bedRect, plantBed, refreshOrders } from './state.js';

export const SHOT_NAMES = ['amber', 'violet', 'emerald', 'dawn'];

const PLANS = {
  amber: {
    day: 9, coins: 96, temperature: 25,
    beds: [
      ['moonpetal', 4.2], ['amberberry', 3.3], ['glowcap', 2.2], ['tealfern', 1.1],
      ['embermelon', 0.3], ['stargourd', 3.8], ['moonpetal', 2.6], ['amberberry', 4.3],
      ['glowcap', 1.4], ['tealfern', 3.1], ['embermelon', 2.4], ['stargourd', 0.6],
    ],
    seeds: [4, 3, 5, 2, 2, 1], basket: [2, 1, 3, 0, 0, 0],
    gardenerBed: 5, message: 'Day 9 — the Stargourd is about to bloom.',
  },
  violet: {
    day: 21, coins: 286, temperature: 22,
    beds: [
      ['stargourd', 4.4], ['moonpetal', 3.6], ['embermelon', 3.2], ['glowcap', 4.1],
      ['tealfern', 2.3], ['amberberry', 3.9], ['stargourd', 2.8], ['moonpetal', 4.3],
      ['embermelon', 1.2], ['glowcap', 3.4], ['amberberry', 2.1], ['tealfern', 4.2],
    ],
    seeds: [3, 4, 2, 3, 1, 2], basket: [3, 2, 1, 2, 1, 1],
    gardenerBed: 6, message: 'Patron orders filled — the violet benches glow.',
  },
  emerald: {
    day: 40, coins: 512, temperature: 15,
    beds: [
      ['tealfern', 4.3], ['glowcap', 3.7], ['moonpetal', 3.1], ['stargourd', 3.9],
      ['amberberry', 2.6], ['embermelon', 4.2], ['tealfern', 3.3], ['moonpetal', 2.2],
      ['stargourd', 1.5], ['embermelon', 3.6], ['glowcap', 4.4], ['amberberry', 3.8],
    ],
    seeds: [2, 2, 3, 4, 2, 1], basket: [1, 3, 2, 3, 2, 0],
    gardenerBed: 1, upgrades: { irrigation: true, hive: true },
    message: 'Frostglass nights — irrigation keeps every bed damp.',
  },
  dawn: {
    day: 48, coins: 764, temperature: 19,
    beds: [
      ['stargourd', 4.5], ['embermelon', 4.3], ['moonpetal', 4.2], ['amberberry', 4.4],
      ['tealfern', 4.1], ['stargourd', 3.8], ['glowcap', 4.4], ['embermelon', 3.5],
      ['moonpetal', 3.9], ['amberberry', 3.6], ['stargourd', 4.2], ['tealfern', 3.7],
    ],
    seeds: [1, 1, 2, 1, 0, 1], basket: [4, 3, 2, 2, 2, 2],
    gardenerBed: 5, upgrades: { irrigation: true, hive: true, lamp: true },
    message: 'Festival eve — harvest everything before dawn!',
  },
};

export function applyShot(game, shotName) {
  const plan = PLANS[shotName] || PLANS.amber;
  game.phase = 'play';
  game.day = plan.day;
  game.coins = plan.coins;
  game.temperature = plan.temperature;
  game.seeds = [...plan.seeds];
  game.basket = [...plan.basket];
  game.harvestedTotal = plan.basket.reduce((a, b) => a + b, 0) + plan.day;
  game.ordersFilled = shotName === 'dawn' ? 5 : shotName === 'emerald' ? 3 : shotName === 'violet' ? 2 : 0;
  if (plan.upgrades) Object.assign(game.upgrades, plan.upgrades);
  plan.beds.forEach(([cropId, growth], i) => {
    plantBed(game, i, cropId, growth);
    game.beds[i].moisture = 0.65 + ((i * 7) % 3) * 0.12;
    game.beds[i].fertility = 0.75;
    game.beds[i].pollinated = growth >= 3;
  });
  refreshOrders(game);
  if (shotName === 'dawn') game.orders[0].filled = true;
  // The gardener stands in the open foreground aisle by the
  // irrigation channel, can tipped, droplets falling — large and
  // unobstructed in every frame, thumbnail included.
  game.gardener.x = 640;
  game.gardener.y = 538;
  game.gardener.tx = game.gardener.x;
  game.gardener.ty = game.gardener.y;
  game.gardener.facing = 1;
  game.gardener.watering = 1.1;
  game.message = plan.message;
  game.messageT = 999;
  return plan;
}

export function shotState(game) {
  return {
    day: game.day,
    coins: game.coins,
    ripeBeds: game.beds.filter((b) => b.cropId && b.growth >= 4).length,
    stages: game.beds.map((b) => (b.cropId ? Math.min(4, Math.floor(b.growth)) : -1)),
    crops: game.beds.map((b) => b.cropId),
    basketTotal: game.basket.reduce((a, b) => a + b, 0),
    seedTotal: game.seeds.reduce((a, b) => a + b, 0),
    cropCount: CROPS.length,
  };
}
