// Crop catalogue and the glasshouse year for Glasshouse Nocturne.
// Six original night-garden crops, each on its own growth schedule and
// each loving a different season, so the player always chooses between
// planting what the calendar rewards now and banking a slow, rich crop
// for the Grand Bloom Festival at the end of the year.

export const SEASONS = [
  { id: 'bloomtide', name: 'Bloomtide', days: 12, tempBase: 19, sky: '#2a1e4f', glass: '#4b3a8f', glow: '#b79cff' },
  { id: 'sunspire', name: 'Sunspire', days: 12, tempBase: 26, sky: '#3d2408', glass: '#8a5a1e', glow: '#ffc46b' },
  { id: 'emberfall', name: 'Emberfall', days: 12, tempBase: 21, sky: '#3d1420', glass: '#8f3a4b', glow: '#ff9d7a' },
  { id: 'frostglass', name: 'Frostglass', days: 12, tempBase: 13, sky: '#0b2e33', glass: '#1e6f7a', glow: '#8fe8e0' },
];

export const YEAR_DAYS = SEASONS.reduce((sum, s) => sum + s.days, 0); // 48

export function seasonOfDay(day) {
  let remaining = day;
  for (let i = 0; i < SEASONS.length; i++) {
    if (remaining <= SEASONS[i].days) return { index: i, season: SEASONS[i], dayInSeason: remaining };
    remaining -= SEASONS[i].days;
  }
  const last = SEASONS[SEASONS.length - 1];
  return { index: SEASONS.length - 1, season: last, dayInSeason: last.days };
}

// growthDays: days from seed to ripe under perfect care.
// stages: 0 seed, 1 sprout, 2 leafing, 3 flowering, 4 ripe.
// affinity: growth multiplier per season index (Bloomtide..Frostglass).
// price: coins per harvested unit at the market stall.
export const CROPS = [
  {
    id: 'moonpetal', name: 'Moonpetal', growthDays: 3, price: 9, seedCost: 3,
    affinity: [1.5, 1.0, 0.8, 1.1], thirst: 0.22,
    leaf: '#7fe0a8', bloom: '#e8f6ff', fruit: '#bfe9ff', glow: '#dff4ff',
    blurb: 'Pale blooms that open only after dusk.',
  },
  {
    id: 'amberberry', name: 'Amberberry', growthDays: 4, price: 13, seedCost: 4,
    affinity: [0.9, 1.5, 1.1, 0.7], thirst: 0.26,
    leaf: '#5ec46a', bloom: '#ffd98a', fruit: '#ffb13d', glow: '#ffcf7a',
    blurb: 'Warm berries that ripen under the lamps.',
  },
  {
    id: 'glowcap', name: 'Glowcap', growthDays: 2, price: 7, seedCost: 2,
    affinity: [1.2, 0.8, 1.3, 1.4], thirst: 0.3,
    leaf: '#9ad6c2', bloom: '#a8ffe9', fruit: '#5ff2c8', glow: '#8ffce0',
    blurb: 'Fast luminous caps; loves damp shade.',
  },
  {
    id: 'tealfern', name: 'Tealfern', growthDays: 5, price: 17, seedCost: 6,
    affinity: [1.1, 0.9, 1.0, 1.5], thirst: 0.2,
    leaf: '#2fd4c4', bloom: '#c8fff4', fruit: '#54e8d8', glow: '#9ff5ea',
    blurb: 'Slow fronds prized by the night market.',
  },
  {
    id: 'embermelon', name: 'Embermelon', growthDays: 6, price: 24, seedCost: 8,
    affinity: [0.7, 1.4, 1.5, 0.6], thirst: 0.34,
    leaf: '#6abe4e', bloom: '#ff9d6b', fruit: '#ff7a3d', glow: '#ffab7a',
    blurb: 'A heavy melon that drinks deep and pays deep.',
  },
  {
    id: 'stargourd', name: 'Stargourd', growthDays: 7, price: 34, seedCost: 11,
    affinity: [1.4, 1.0, 0.9, 1.2], thirst: 0.24,
    leaf: '#8fd45e', bloom: '#ff8fd4', fruit: '#ff5fc0', glow: '#ffa8dd',
    blurb: 'The festival star: slow, giant, magenta.',
  },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafing', 'Flowering', 'Ripe'];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

// Growth gained in one day for a bed, before upgrades.
// Water and soil carry between days: a dry bed crawls, a damp rich
// bed surges, and the season bends every crop differently.
export function dailyGrowth(crop, bed, seasonIndex, temperature) {
  const moistureFactor = bed.moisture > 0.55 ? 1.15 : bed.moisture > 0.25 ? 0.9 : 0.35;
  const fertilityFactor = 0.7 + bed.fertility * 0.5;
  const tempFactor = temperature >= 16 && temperature <= 28 ? 1.0 : temperature < 16 ? 0.75 : 0.85;
  const affinity = crop.affinity[seasonIndex] || 1;
  return (1 / crop.growthDays) * moistureFactor * fertilityFactor * tempFactor * affinity * 4;
}

export function stageOf(bed) {
  if (!bed.cropId) return -1;
  if (bed.growth >= 4) return 4;
  return Math.max(0, Math.floor(bed.growth));
}

export function isRipe(bed) {
  return Boolean(bed.cropId) && bed.growth >= 4;
}
