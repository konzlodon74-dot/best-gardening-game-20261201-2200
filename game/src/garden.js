// Garden state and rules: the beds, the seed and harvest inventories, the
// coin purse, and the season calendar that turns one day at a time.

import { CROPS, SEASONS, DAYS_PER_SEASON, cropById, dailyGrowth, stageOf } from './crops.js';

export const COLS = 4;
export const ROWS = 3;

function emptyPlot() {
  return { cropId: null, progress: 0, moisture: 0.4 };
}

export function newGarden() {
  const state = {
    year: 1,
    seasonIndex: 0,
    day: 1,
    dayTime: 0, // 0..1 through the current day
    coins: 40,
    seeds: { radish: 4, tomato: 3, pumpkin: 2, kale: 2 },
    harvest: { radish: 0, tomato: 0, pumpkin: 0, kale: 0 },
    plots: Array.from({ length: COLS * ROWS }, emptyPlot),
    tool: 'plant',
    selectedSeed: 'radish',
    message: 'Welcome to Sunpetal Acres! Pick a seed, click a bed to plant, then water it.',
  };
  // A starter garden so a first-time player sees crops at several stages.
  plantAt(state, 0, 'radish', 0.9, 0.8);
  plantAt(state, 1, 'tomato', 0.55, 0.7);
  plantAt(state, 2, 'pumpkin', 0.3, 0.6);
  plantAt(state, 4, 'kale', 0.12, 0.9);
  plantAt(state, 5, 'radish', 1.0, 0.5);
  plantAt(state, 9, 'tomato', 0.05, 0.3);
  return state;
}

function plantAt(state, index, cropId, progress, moisture) {
  state.plots[index] = { cropId, progress, moisture };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function applyTool(state, index) {
  const plot = state.plots[index];
  if (state.tool === 'plant') return plantSeed(state, plot);
  if (state.tool === 'water') return waterPlot(state, plot);
  return harvestPlot(state, plot);
}

function plantSeed(state, plot) {
  if (plot.cropId) {
    state.message = 'That bed is already planted. Harvest it or pick an empty bed.';
    return false;
  }
  const crop = cropById(state.selectedSeed);
  if (state.seeds[crop.id] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the Seed Shop.`;
    return false;
  }
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.progress = 0.02;
  state.message = `Planted ${crop.name}. Water it so it can grow!`;
  return true;
}

function waterPlot(state, plot) {
  plot.moisture = 1;
  state.message = plot.cropId
    ? 'Watered! Wet soil helps crops grow overnight.'
    : 'Watered the empty bed. Plant a seed in it soon.';
  return true;
}

function harvestPlot(state, plot) {
  if (!plot.cropId) {
    state.message = 'Nothing to harvest in that bed yet.';
    return false;
  }
  const crop = cropById(plot.cropId);
  if (stageOf(plot.progress) < 4) {
    state.message = `${crop.name} is still growing (${Math.round(plot.progress * 100)}%). Wait for it to ripen.`;
    return false;
  }
  state.harvest[crop.id] += 1;
  plot.cropId = null;
  plot.progress = 0;
  state.message = `Harvested a ripe ${crop.name}! Sell it from the Harvest Basket.`;
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for a ${crop.name} seed (${crop.seedPrice} coins).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[crop.id] += 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

export function sellAll(state) {
  let earned = 0;
  for (const crop of CROPS) {
    earned += state.harvest[crop.id] * crop.sellPrice;
    state.harvest[crop.id] = 0;
  }
  if (earned === 0) {
    state.message = 'The harvest basket is empty — nothing to sell.';
    return false;
  }
  state.coins += earned;
  state.message = `Sold the harvest for ${earned} coins!`;
  return true;
}

// One night passes: soil dries a little, watered crops grow, and the
// calendar turns — seven days to a season, four seasons to a year.
export function endDay(state) {
  const season = seasonOf(state);
  let ripened = 0;
  for (const plot of state.plots) {
    if (plot.cropId && plot.moisture > 0.25 && plot.progress < 1) {
      const before = stageOf(plot.progress);
      plot.progress = Math.min(1, plot.progress + dailyGrowth(cropById(plot.cropId), season));
      if (before < 4 && stageOf(plot.progress) === 4) ripened += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - 0.35);
  }
  state.dayTime = 0;
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex += 1;
    if (state.seasonIndex >= SEASONS.length) {
      state.seasonIndex = 0;
      state.year += 1;
    }
    state.message = `A new season begins: ${seasonOf(state)}! ${ripened ? ripened + ' crop(s) ripened overnight.' : 'Plant what this season loves.'}`;
  } else {
    state.message = ripened
      ? `Morning of day ${state.day}. ${ripened} crop(s) ripened overnight — harvest them!`
      : `Morning of day ${state.day}. Water dry beds so crops keep growing.`;
  }
}
