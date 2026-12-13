// GROWPOND data — every count on the cover is generated here, for real.
// 48 species (16 per water x 3 waters) x 3 size forms = 144 forms,
// 12 spots, 24 baits, 16 rods, 36 quests, 7-day season, 12 casts a day.

export const WATERS = [
  { id: 'pond', name: 'MILLPOND', sky: ['#f7c873', '#f2e3b3'], deep: '#1d5c5a', mid: '#2e8b84', foam: '#cfe8d8' },
  { id: 'river', name: 'ALDER RIVER', sky: ['#a8d8ea', '#e8f4d8'], deep: '#1a4a6b', mid: '#2a7a9b', foam: '#d8ecf4' },
  { id: 'lake', name: 'MOONLAKE', sky: ['#2b3a67', '#7a6ba5'], deep: '#12283f', mid: '#1f4a66', foam: '#b8d4e8' },
];

const SPECIES_SEEDS = {
  pond: [
    ['Amber Perch', 0.4, 18, '#e8a13a'], ['Millpond Carp', 1.2, 30, '#b8863b'],
    ['Reed Pike', 1.8, 55, '#5a8a4a'], ['Golden Rudd', 0.5, 26, '#e8c84a'],
    ['Silt Tench', 0.9, 34, '#6b7a3a'], ['Dappled Bream', 1.1, 38, '#9aa5a0'],
    ['Lantern Koi', 2.4, 140, '#e86a3a'], ['Mossback Catfish', 3.2, 95, '#4a5a52'],
    ['Pond Dace', 0.2, 9, '#c8d4d8'], ['Willow Roach', 0.3, 12, '#b8c8c0'],
    ['Copper Chub', 0.7, 22, '#c47a3a'], ['Frogmouth Bass', 1.5, 62, '#5a7a3a'],
    ['Silver Bleak', 0.15, 7, '#d8e4e8'], ['Barley Gudgeon', 0.25, 10, '#c8b88a'],
    ['Old Mill Eel', 2.0, 88, '#3a4a44'], ['Kingfisher Trout', 1.0, 74, '#3a8ab8'],
  ],
  river: [
    ['Alder Trout', 0.8, 66, '#c86a5a'], ['Rapid Grayling', 0.6, 58, '#8a7ab8'],
    ['Stone Loach', 0.2, 14, '#8a7a62'], ['Current Barbel', 2.2, 84, '#a88a5a'],
    ['Foam Salmon', 3.6, 180, '#d88a7a'], ['Bridge Chub', 0.9, 36, '#7a8a6a'],
    ['Otter Pike', 2.6, 110, '#4a6a4a'], ['Pebble Minnow', 0.1, 6, '#c8c0a8'],
    ['Willow Dace', 0.3, 16, '#a8b8a0'], ['Gravel Gudgeon', 0.25, 12, '#b8a888'],
    ['Heron Bass', 1.6, 78, '#5a7a8a'], ['Slate Eel', 1.9, 92, '#3a4450'],
    ['Copper Grayling', 0.7, 64, '#b87a4a'], ['Millrace Carp', 1.4, 44, '#9a7a44'],
    ['King Salmon Parr', 0.5, 48, '#d8a88a'], ['Deep Pool Catfish', 4.0, 130, '#44524a'],
  ],
  lake: [
    ['Moon Perch', 0.5, 42, '#a8b8d8'], ['Starlight Pike', 2.8, 160, '#5a6a9a'],
    ['Deepwater Char', 1.3, 120, '#c85a6a'], ['Glass Eel', 0.8, 96, '#c8dce8'],
    ['Night Bream', 1.2, 70, '#6a7a9a'], ['Comet Koi', 2.6, 220, '#e8e0d0'],
    ['Abyss Catfish', 5.2, 210, '#2a3444'], ['Lantern Fish', 0.4, 88, '#e8c86a'],
    ['Frost Trout', 1.0, 104, '#a8cce0'], ['Shadow Bass', 1.7, 118, '#3a4a5a'],
    ['Pearl Roach', 0.35, 38, '#e4e0dc'], ['Tide Carp', 1.8, 86, '#7a8a9a'],
    ['Aurora Salmon', 3.8, 260, '#8ad8b8'], ['Gloom Tench', 1.1, 76, '#4a5a4a'],
    ['Crescent Dace', 0.3, 30, '#d8d4c8'], ['The Grandfather', 9.6, 900, '#8a6a3a'],
  ],
};

export const FORMS = [
  { id: 'fry', name: 'FRY', weightMul: 0.45, valueMul: 0.5 },
  { id: 'keeper', name: 'KEEPER', weightMul: 1, valueMul: 1 },
  { id: 'legend', name: 'LEGEND', weightMul: 2.6, valueMul: 3.2 },
];

export const SPECIES = [];
for (const water of WATERS) {
  for (const [name, kg, coins, color] of SPECIES_SEEDS[water.id]) {
    SPECIES.push({ name, water: water.id, baseKg: kg, baseCoins: coins, color });
  }
}

export const SPOTS = [
  { name: 'Mill Wheel Pool', water: 'pond', depth: 2, unlock: 0, blurb: 'Slow water under the wheel. Perch gather at dawn.' },
  { name: 'Reed Beds', water: 'pond', depth: 1, unlock: 0, blurb: 'Shallow and warm. Pike wait in the stems.' },
  { name: 'Willow Shade', water: 'pond', depth: 3, unlock: 300, blurb: 'Cool shadow all day. Koi drift here.' },
  { name: 'Old Jetty', water: 'pond', depth: 4, unlock: 800, blurb: 'Deep hole off the planks. Catfish country.' },
  { name: 'Alder Bend', water: 'river', depth: 2, unlock: 1500, blurb: 'The current slows and trout hold station.' },
  { name: 'Foam Run', water: 'river', depth: 1, unlock: 2200, blurb: 'White water. Salmon rest in the foam.' },
  { name: 'Stone Bridge', water: 'river', depth: 3, unlock: 3200, blurb: 'Shade and depth under the arch.' },
  { name: 'Otter Pool', water: 'river', depth: 4, unlock: 4500, blurb: 'Deep and quiet. Something big lives here.' },
  { name: 'Moonlit Shore', water: 'lake', depth: 2, unlock: 6000, blurb: 'Silver water. Perch rise to the moon.' },
  { name: 'Starfall Bay', water: 'lake', depth: 3, unlock: 8000, blurb: 'Char and glass eels under the stars.' },
  { name: 'The Deep Shelf', water: 'lake', depth: 5, unlock: 11000, blurb: 'The bottom falls away. Legends cruise the edge.' },
  { name: 'Grandfather Rock', water: 'lake', depth: 6, unlock: 15000, blurb: 'One rock, one old fish. He remembers every release.' },
];

const BAIT_SEEDS = [
  ['Worm', 0, 1.0], ['Sweetcorn', 20, 1.05], ['Bread Crust', 15, 1.0], ['Maggots', 30, 1.1],
  ['Cheese Paste', 60, 1.15], ['Hemp Seed', 45, 1.1], ['Bloodworm', 90, 1.2], ['Caddis Larva', 80, 1.18],
  ['Shiny Spinner', 150, 1.25], ['Copper Spoon', 180, 1.28], ['Feather Fly', 140, 1.22], ['Glow Grub', 260, 1.35],
  ['Honey Dough', 200, 1.3], ['Smoked Prawn', 320, 1.4], ['Moon Moth', 420, 1.45], ['Amber Lure', 520, 1.5],
  ['Silver Minnow', 640, 1.55], ['Kingfisher Fly', 780, 1.6], ['Deep Jig', 900, 1.65], ['Starlight Bait', 1100, 1.7],
  ['Grandfather Dough', 1400, 1.8], ['Comet Spinner', 1700, 1.85], ['Aurora Fly', 2100, 1.9], ['The First Worm', 3000, 2.1],
];
export const BAITS = BAIT_SEEDS.map(([name, price, luck]) => ({ name, price, luck }));

const ROD_SEEDS = [
  ['Hazel Stick', 0, 10], ['Cane Rod', 120, 14], ['Bamboo Pole', 300, 18], ['Ash Rod', 550, 23],
  ['Split-Cane Classic', 900, 28], ['River Rod', 1400, 34], ['Carbon Match', 2100, 41], ['Feeder Rod', 3000, 49],
  ['Pike Rod', 4200, 58], ['Salmon Rod', 5800, 68], ['Lake Rod', 7800, 79], ['Moon Rod', 10200, 91],
  ['Starlight Rod', 13200, 104], ['Grandfather Rod', 17000, 120], ['Aurora Rod', 22000, 140], ['The First Rod', 30000, 165],
];
export const RODS = ROD_SEEDS.map(([name, price, strength]) => ({ name, price, strength }));

const QUEST_SEEDS = [
  ['Bank 5 fish in one day', 'bankDay', 5, 150], ['Release 3 fish in one day', 'releaseDay', 3, 200],
  ['Reach multiplier x4', 'mult', 4, 300], ['Reach multiplier x8', 'mult', 8, 800],
  ['Bank a fish worth 500c', 'bankValue', 500, 250], ['Bank a fish worth 2,000c', 'bankValue', 2000, 700],
  ['Catch a LEGEND form', 'legend', 1, 400], ['Catch 3 LEGEND forms', 'legend', 3, 900],
  ['Re-catch a fish you released', 'recatch', 1, 500], ['Release the same fish twice', 'releaseTwice', 1, 1000],
  ['Catch 10 species', 'species', 10, 350], ['Catch 24 species', 'species', 24, 900],
  ['Catch all 48 species', 'species', 48, 3000], ['Earn 1,000c in a day', 'earnDay', 1000, 300],
  ['Earn 5,000c in a day', 'earnDay', 5000, 1200], ['Land a 5 kg fish', 'weight', 5, 600],
  ['Land a 10 kg fish', 'weight', 10, 1500], ['Fish 3 different spots', 'spots', 3, 200],
  ['Fish all 12 spots', 'spots', 12, 1500], ['Own 4 baits', 'baits', 4, 250],
  ['Own 12 baits', 'baits', 12, 800], ['Own a rod of strength 50+', 'rod', 50, 600],
  ['Own a rod of strength 100+', 'rod', 100, 1600], ['Catch a fish at Moonlake', 'lake', 1, 500],
  ['Catch The Grandfather', 'grandfather', 1, 5000], ['Bank 25 fish in the season', 'bankTotal', 25, 700],
  ['Release 15 fish in the season', 'releaseTotal', 15, 900], ['Never snap a line for a day', 'cleanDay', 1, 300],
  ['Hook 8 bites in a row', 'hookStreak', 8, 550], ['Earn 10,000c in the season', 'earnTotal', 10000, 1500],
  ['Earn 25,000c — season goal', 'earnTotal', 25000, 4000], ['Grow a fish past 8 kg', 'grown', 8, 1200],
  ['Grow a fish past 15 kg', 'grown', 15, 2500], ['Bank at x8 multiplier', 'bankX8', 1, 1000],
  ['Release at x8 multiplier', 'releaseX8', 1, 1000], ['Finish the 7-day season', 'season', 1, 2000],
];
export const QUESTS = QUEST_SEEDS.map(([name, kind, target, reward]) => ({ name, kind, target, reward }));

export const SEASON_DAYS = 7;
export const CASTS_PER_DAY = 12;
export const SEASON_GOAL = 25000;
export const MULTIPLIER_STEPS = [1, 2, 4, 8];

export const LEGEND_NAMES = [
  'Old Amber', 'The Miller', 'Widow Reed', 'Captain Silt', 'Grandmother Pike',
  'The Lantern', 'Brother Moss', 'Auntie Foam', 'The Cartographer', 'Sir Dapple',
  'Mother Moon', 'The Bell Ringer', 'Uncle Current', 'The Postman', 'Sister Star',
  'The Ferryman', 'Old Kingfisher', 'The Librarian', 'Brother Deep', 'The Widow',
  'Captain Alder', 'The Night Watch', 'Auntie Aurora', 'The Gardener',
];

export const COUNTS = {
  species: SPECIES.length,
  forms: SPECIES.length * FORMS.length,
  waters: WATERS.length,
  spots: SPOTS.length,
  baits: BAITS.length,
  rods: RODS.length,
  quests: QUESTS.length,
  days: SEASON_DAYS,
  casts: CASTS_PER_DAY,
};
