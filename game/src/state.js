// Game state and rules for Glasshouse Nocturne.
// One gardener tends twelve glasshouse benches through a 48-day year:
// plant by the season calendar, keep the soil damp, let the fireflies
// pollinate the flowering beds, fill patron orders at the market stall,
// and finish with the Grand Bloom Festival on the last night.

import { CROPS, YEAR_DAYS, cropById, dailyGrowth, isRipe, seasonOfDay } from './crops.js';
import { clamp, makeRng, rngInt, rngPick } from './random.js';

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;

// Bench geometry in canvas coordinates (1280x720). Benches sit in the
// middle of the glasshouse; the calendar crown owns the top, the seed
// tray owns the bottom, and the patron orders own the right rail.
export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const x = 84 + col * 228;
  const y = 186 + row * 116;
  return { x, y, w: 196, h: 102, cx: x + 98, cy: y + 56 };
}

export const UPGRADES = [
  { id: 'lamp', name: 'Brighter Lamps', cost: 60, blurb: '+20% growth everywhere' },
  { id: 'irrigation', name: 'Irrigation Channels', cost: 80, blurb: 'Beds stay damp overnight' },
  { id: 'bigcan', name: 'Grand Watering Can', cost: 50, blurb: 'Watering fills the whole bed' },
  { id: 'hive', name: 'Firefly Hive', cost: 70, blurb: 'Pollination pays double' },
  { id: 'compost', name: 'Compost Bin', cost: 40, blurb: 'Compost is free forever' },
];

const PATRONS = ['Widow Ansel', 'Chef Maro', 'Herbalist Ilya', 'Baker Tamsin', 'Alchemist Rho', 'Florist June'];

export function createGame(seed) {
  const rng = makeRng(seed || 7);
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) {
    beds.push({ cropId: null, growth: 0, moisture: 0.45, fertility: 0.6, pollinated: false, wateredToday: false });
  }
  const game = {
    rng,
    phase: 'title', // title | play | shop | pause | festival
    day: 1,
    coins: 40,
    seeds: CROPS.map((c) => (c.id === 'stargourd' ? 1 : 3)),
    basket: CROPS.map(() => 0),
    selectedSeed: 0,
    beds,
    orders: [],
    upgrades: { lamp: false, irrigation: false, bigcan: false, hive: false, compost: false },
    temperature: 20,
    harvestedTotal: 0,
    ordersFilled: 0,
    gardener: { x: 300, y: 470, tx: 300, ty: 470, facing: 1, watering: 0 },
    message: 'Welcome to the night glasshouse.',
    messageT: 0,
    festivalStars: 0,
    time: 0,
  };
  // A lived-in opening: a few beds already growing at mixed stages so
  // the first frame reads as a working garden, not an empty board.
  plantBed(game, 0, 'moonpetal', 3.4);
  plantBed(game, 1, 'glowcap', 4.2);
  plantBed(game, 5, 'amberberry', 2.1);
  plantBed(game, 6, 'stargourd', 3.8);
  plantBed(game, 9, 'tealfern', 1.2);
  plantBed(game, 10, 'embermelon', 0.4);
  refreshOrders(game);
  rollTemperature(game);
  return game;
}

export function plantBed(game, index, cropId, growth) {
  const bed = game.beds[index];
  bed.cropId = cropId;
  bed.growth = growth || 0;
  bed.pollinated = false;
  bed.wateredToday = false;
  bed.moisture = Math.max(bed.moisture, 0.5);
}

export function seasonInfo(game) {
  return seasonOfDay(Math.min(game.day, YEAR_DAYS));
}

export function rollTemperature(game) {
  const { season } = seasonInfo(game);
  game.temperature = clamp(season.tempBase + rngInt(game.rng, -4, 4), 8, 34);
}

export function refreshOrders(game) {
  const { index } = seasonInfo(game);
  game.orders = [];
  for (let i = 0; i < 3; i++) {
    const favoured = CROPS.filter((c) => c.affinity[index] >= 1.2);
    const crop = rngPick(game.rng, favoured.length ? favoured : CROPS);
    const qty = rngInt(game.rng, 2, 4);
    game.orders.push({
      patron: PATRONS[(game.day + i * 2) % PATRONS.length],
      cropId: crop.id,
      qty,
      reward: Math.round(crop.price * qty * 1.6),
      filled: false,
    });
  }
}

export function say(game, text) {
  game.message = text;
  game.messageT = 3.2;
}

export function tendBed(game, index) {
  const bed = game.beds[index];
  const rect = bedRect(index);
  game.gardener.tx = rect.cx - 70;
  game.gardener.ty = rect.cy + 46;
  game.gardener.facing = rect.cx >= game.gardener.x ? 1 : -1;
  if (!bed.cropId) {
    const crop = CROPS[game.selectedSeed];
    if (game.seeds[game.selectedSeed] <= 0) {
      say(game, `No ${crop.name} seeds left — visit the stall shop (B).`);
      return 'noseed';
    }
    game.seeds[game.selectedSeed] -= 1;
    plantBed(game, index, crop.id, 0);
    say(game, `Planted ${crop.name}. Water it tonight.`);
    return 'plant';
  }
  if (isRipe(bed)) {
    const crop = cropById(bed.cropId);
    const cropIndex = CROPS.findIndex((c) => c.id === crop.id);
    const yieldUnits = bed.pollinated ? (game.upgrades.hive ? 4 : 3) : 2;
    game.basket[cropIndex] += yieldUnits;
    game.harvestedTotal += yieldUnits;
    bed.fertility = clamp(bed.fertility - 0.18, 0.15, 1);
    bed.cropId = null;
    bed.growth = 0;
    bed.pollinated = false;
    say(game, `Harvested ${yieldUnits} ${crop.name} into the basket.`);
    return 'harvest';
  }
  const fill = game.upgrades.bigcan ? 1 : 0.75;
  bed.moisture = clamp(Math.max(bed.moisture, fill), 0, 1);
  bed.wateredToday = true;
  game.gardener.watering = 1.1;
  say(game, `Watered the ${cropById(bed.cropId).name}. Soil glistens.`);
  return 'water';
}

export function compostBed(game, index) {
  const bed = game.beds[index];
  if (!bed.cropId) return false;
  const cost = game.upgrades.compost ? 0 : 4;
  if (game.coins < cost) {
    say(game, 'Not enough coins for compost.');
    return false;
  }
  game.coins -= cost;
  bed.fertility = clamp(bed.fertility + 0.35, 0, 1);
  say(game, `Compost worked in. The ${cropById(bed.cropId).name} perks up.`);
  return true;
}

export function sellBasket(game) {
  let earned = 0;
  let units = 0;
  // Patron orders pay first, at a premium, then the stall buys the rest.
  for (const order of game.orders) {
    if (order.filled) continue;
    const i = CROPS.findIndex((c) => c.id === order.cropId);
    if (game.basket[i] >= order.qty) {
      game.basket[i] -= order.qty;
      earned += order.reward;
      units += order.qty;
      order.filled = true;
      game.ordersFilled += 1;
      say(game, `${order.patron} pays ${order.reward} coins for the ${cropById(order.cropId).name}!`);
    }
  }
  for (let i = 0; i < CROPS.length; i++) {
    earned += game.basket[i] * CROPS[i].price;
    units += game.basket[i];
    game.basket[i] = 0;
  }
  game.coins += earned;
  if (units > 0 && game.messageT <= 0) say(game, `Sold ${units} harvest for ${earned} coins at the stall.`);
  if (units === 0) say(game, 'The basket is empty — harvest a ripe bed first.');
  return earned;
}

export function buySeed(game, cropIndex) {
  const crop = CROPS[cropIndex];
  if (game.coins < crop.seedCost) {
    say(game, `A ${crop.name} seed costs ${crop.seedCost} coins.`);
    return false;
  }
  game.coins -= crop.seedCost;
  game.seeds[cropIndex] += 1;
  say(game, `Bought a ${crop.name} seed.`);
  return true;
}

export function buyUpgrade(game, upgradeId) {
  const upgrade = UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade || game.upgrades[upgradeId]) return false;
  if (game.coins < upgrade.cost) {
    say(game, `${upgrade.name} costs ${upgrade.cost} coins.`);
    return false;
  }
  game.coins -= upgrade.cost;
  game.upgrades[upgradeId] = true;
  say(game, `${upgrade.name} installed. ${upgrade.blurb}.`);
  return true;
}

// One night passes: crops grow on yesterday's water and soil, moisture
// sinks, fireflies pollinate whatever is flowering, and the calendar
// turns. The last night opens the Grand Bloom Festival instead.
export function endDay(game) {
  const { index: seasonIndex } = seasonInfo(game);
  let ripened = 0;
  for (const bed of game.beds) {
    if (bed.cropId) {
      const crop = cropById(bed.cropId);
      const wasRipe = isRipe(bed);
      let gain = dailyGrowth(crop, bed, seasonIndex, game.temperature);
      if (game.upgrades.lamp) gain *= 1.2;
      bed.growth = clamp(bed.growth + gain, 0, 4.6);
      if (!wasRipe && isRipe(bed)) ripened += 1;
      if (bed.growth >= 3 && bed.growth < 4 && game.rng() < 0.55) bed.pollinated = true;
      bed.moisture = clamp(bed.moisture - crop.thirst, 0, 1);
      bed.fertility = clamp(bed.fertility - 0.03, 0.1, 1);
    } else {
      bed.moisture = clamp(bed.moisture - 0.08, 0, 1);
    }
    if (game.upgrades.irrigation) bed.moisture = clamp(Math.max(bed.moisture, 0.55), 0, 1);
    bed.wateredToday = false;
  }
  if (game.day >= YEAR_DAYS) {
    finishFestival(game);
    return 'festival';
  }
  game.day += 1;
  rollTemperature(game);
  const info = seasonInfo(game);
  if (info.dayInSeason === 1) {
    refreshOrders(game);
    say(game, `${info.season.name} begins. Patrons post fresh orders.`);
  } else if (ripened > 0) {
    say(game, `${ripened} bed${ripened > 1 ? 's' : ''} ripened overnight. Harvest the sparkles!`);
  } else {
    say(game, `Day ${game.day} of the glasshouse year. The lamps hum.`);
  }
  return 'day';
}

export function finishFestival(game) {
  sellBasket(game);
  const ripeBonus = game.beds.filter((b) => isRipe(b)).length * 25;
  const score = game.coins + ripeBonus + game.ordersFilled * 15;
  game.festivalScore = score;
  game.festivalStars = score >= 900 ? 5 : score >= 650 ? 4 : score >= 450 ? 3 : score >= 280 ? 2 : 1;
  game.phase = 'festival';
  say(game, 'The Grand Bloom Festival opens under the glass!');
}

export function basketTotal(game) {
  return game.basket.reduce((a, b) => a + b, 0);
}

export function summary(game) {
  const info = seasonInfo(game);
  return {
    phase: game.phase,
    day: game.day,
    season: info.season.name,
    coins: game.coins,
    seeds: [...game.seeds],
    basket: [...game.basket],
    basketTotal: basketTotal(game),
    selectedSeed: game.selectedSeed,
    temperature: game.temperature,
    harvestedTotal: game.harvestedTotal,
    ordersFilled: game.ordersFilled,
    festivalStars: game.festivalStars,
    beds: game.beds.map((b) => ({
      cropId: b.cropId,
      growth: Number(b.growth.toFixed(2)),
      moisture: Number(b.moisture.toFixed(2)),
      ripe: isRipe(b),
    })),
  };
}

export function firstEmptyBed(game) {
  return game.beds.findIndex((b) => !b.cropId);
}

export function firstRipeBed(game) {
  return game.beds.findIndex((b) => isRipe(b));
}
