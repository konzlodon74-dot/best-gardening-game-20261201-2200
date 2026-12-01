// Crop catalogue for Sunpetal Acres: each crop has its own growth schedule,
// prices, and a favourite season in which it grows half again as fast.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Mature', 'Ripe'];

export const CROPS = [
  {
    id: 'radish', name: 'Radish', favSeason: 'Spring',
    daysToRipe: 2, seedPrice: 3, sellPrice: 8,
    leaf: '#3f9e3f', fruit: '#e84a6f', fruit2: '#ffffff',
  },
  {
    id: 'tomato', name: 'Tomato', favSeason: 'Summer',
    daysToRipe: 4, seedPrice: 6, sellPrice: 18,
    leaf: '#2e7d32', fruit: '#e53935', fruit2: '#ff8a65',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', favSeason: 'Autumn',
    daysToRipe: 6, seedPrice: 10, sellPrice: 34,
    leaf: '#558b2f', fruit: '#fb8c00', fruit2: '#e65100',
  },
  {
    id: 'kale', name: 'Kale', favSeason: 'Winter',
    daysToRipe: 3, seedPrice: 5, sellPrice: 14,
    leaf: '#1b5e20', fruit: '#66bb6a', fruit2: '#a5d6a7',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Growth added per watered day: a crop in its favourite season races ahead,
// one planted against the season crawls, everything else is steady.
export function dailyGrowth(crop, season) {
  const base = 1 / crop.daysToRipe;
  if (crop.favSeason === season) return base * 1.5;
  const opposite = SEASONS[(SEASONS.indexOf(crop.favSeason) + 2) % 4];
  if (opposite === season) return base * 0.5;
  return base;
}

// Progress 0..1 maps onto the five visible growth stages.
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.75) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.18) return 1;
  return 0;
}
