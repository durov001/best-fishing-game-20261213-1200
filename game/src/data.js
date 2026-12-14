// BAITLADDER data — every count on the cover is a real entry below.
// 96 species x 3 forms = 288 forms, 18 waters, 40 baits, 24 rods,
// 48 quests, 9 leviathans. All of it is selectable / catchable in play.

const SPECIES_NAMES = [
  'Minnow','Stickback','Gudgeon','Bleak','Dace','Roach','Rudd','Perch',
  'Sunfish','Bluegill','Crappie','Chub','Ide','Bream','Tench','Barbel',
  'Trout','Grayling','Char','Salmon','Pike','Zander','Bass','Walleye',
  'Catfish','Sturgeon','Eel','Burbot','Ling','Hake','Cod','Haddock',
  'Mackerel','Herring','Sardine','Anchovy','Sprat','Pilchard','Garfish','Needlefish',
  'Mullet','Seabream','Seabass','Grouper','Snapper','Jack','Trevally','Mahi',
  'Tuna','Bonito','Albacore','Marlin','Swordfish','Sailfish','Barracuda','Kingfish',
  'Halibut','Flounder','Plaice','Sole','Turbot','Skate','Ray','Dogfish',
  'Shark','Hammerhead','Mako','Thresher','Whale Shark','Oarfish','Moonfish',
  'Koi','Goldfish','Carp','Mirror Carp','Grass Carp','Silver Carp','Arowana','Pirarucu',
  'Piranha','Payara','Dorado','Peacock Bass','Tigerfish','Nile Perch','Vundu','Gooch',
  'Lungfish','Gar','Bowfin','Snakehead','Knifefish','Glassfish','Hatchetfish','Archerfish',
  'Coelacanth',
];

const FORM_TAGS = ['juvenile', 'adult', 'leviathan-form'];

export const SPECIES = SPECIES_NAMES.map((name, i) => {
  const tier = Math.floor(i / 16);              // 0..5 size classes
  const baseKg = +(0.2 * Math.pow(2.6, tier) * (1 + (i % 7) * 0.13)).toFixed(2);
  const price = Math.round(baseKg * (140 + tier * 90) + 20);
  return {
    id: i, name, tier,
    water: i % 18,
    baseKg, price,
    hue: (i * 47) % 360,
    pattern: i % 4,                              // 0 plain 1 stripes 2 spots 3 bands
    predator: tier >= 2,
    forms: FORM_TAGS.map((tag, f) => ({
      tag,
      kg: +(baseKg * [0.35, 1, 4.2][f]).toFixed(2),
      price: Math.round(price * [0.4, 1, 5.5][f]),
    })),
  };
});

export const WATERS = [
  ['Millpond Shallows', 2, 'still'], ['Alder Creek', 3, 'slow'], ['Reedmere', 4, 'still'],
  ['Copper River', 6, 'fast'], ['Moonlake', 8, 'deep'], ['Flooded Quarry', 9, 'deep'],
  ['Saltmarsh Cut', 5, 'tidal'], ['Harbour Steps', 7, 'tidal'], ['Kelp Forest', 11, 'salt'],
  ['Coral Shelf', 13, 'salt'], ['Blackwater Fen', 10, 'still'], ['Glacier Runoff', 12, 'cold'],
  ['Mangrove Maze', 14, 'tidal'], ['Open Blue', 18, 'salt'], ['Storm Shoals', 20, 'rough'],
  ['Abyssal Trench', 26, 'deep'], ['Volcano Caldera', 30, 'hot'], ['Leviathan Deep', 40, 'abyss'],
].map(([name, depth, kind], i) => ({
  id: i, name, depth, kind,
  unlock: i * i * 350,
  species: SPECIES.filter(s => s.water === i).length,
  leviathan: i % 2 === 0 ? Math.floor(i / 2) : -1,
}));

export const BAITS = [
  'Bread Crumb','Sweetcorn','Red Maggot','White Maggot','Earthworm','Bloodworm','Mealworm','Cricket',
  'Grasshopper','Cheese Paste','Boilie','Pellet','Minnow Lure','Spoon Spinner','Soft Shad','Crankbait',
  'Topwater Frog','Jig Head','Fly Nymph','Dry Fly','Streamer','Squid Strip','Prawn','Crab',
  'Mussel','Ragworm','Lugworm','Sand Eel','Mackerel Strip','Herring Chunk','Chicken Liver','Stink Bait',
  'Glow Grub','Electric Eel Fry','Golden Roach','Live Pike Fry','Leviathan Lure','Dragonfly','Moon Moth','Your Last Catch',
].map((name, i) => ({ id: i, name, price: 10 + i * i * 6, luck: 1 + i * 0.04, live: i >= 35 }));

export const RODS = [
  'Willow Twig','Bamboo Pole','Cane Rod','Fibreglass Rod','Carbon Rod','Travel Rod','Feeder Rod','Float Rod',
  'Spinning Rod','Baitcaster','Surf Rod','Boat Rod','Fly Rod','Tenkara Rod','Carp Rod','Catfish Rod',
  'Shark Rod','Titanium Rod','Graphene Rod','Harpoon Rod','Winch Rod','Crane Rod','Leviathan Rod','Ladder Rod',
].map((name, i) => ({ id: i, name, price: 50 + i * i * 220, power: 1 + i * 0.35, maxKg: 2 + i * i * 2 }));

const QUEST_KINDS = [
  ['Bank', 'fish', 5], ['Feed up', 'times', 3], ['Reach rung', 'of the ladder', 3],
  ['Catch', 'species', 8], ['Earn', 'coins total', 2000], ['Land a fish over', 'kg', 10],
];
export const QUESTS = Array.from({ length: 48 }, (_, i) => {
  const [verb, unit, base] = QUEST_KINDS[i % 6];
  const scale = 1 + Math.floor(i / 6);
  return {
    id: i,
    title: `${verb} ${i % 6 === 2 ? Math.min(5, 2 + scale) : base * scale} ${unit}`,
    kind: i % 6, target: i % 6 === 2 ? Math.min(5, 2 + scale) : base * scale,
    reward: 150 * scale + (i % 6) * 40,
  };
});

export const LEVIATHANS = [
  ['OLD AMBER', 412], ['THE GRANDFATHER', 486], ['MOTHER OF MINNOWS', 358],
  ['KING OF THE LADDER', 520], ['SHE WHO EATS SHIPS', 640], ['THE LAST RUNG', 575],
  ['BAIT THIEF', 301], ['DEEP BELL', 448], ['THE FINAL FORK', 702],
].map(([name, kg], i) => ({ id: i, name, kg, price: Math.round(kg / 412 * 96000), water: i * 2, hue: (i * 71 + 190) % 360 }));

export const LADDER = [
  { rung: 0, mult: 1, escape: 0,    label: 'BAIT FISH' },
  { rung: 1, mult: 3, escape: 0.15, label: 'PREDATOR' },
  { rung: 2, mult: 9, escape: 0.25, label: 'HUNTER' },
  { rung: 3, mult: 27, escape: 0.38, label: 'MONSTER' },
  { rung: 4, mult: 27, escape: 0.52, label: 'LEVIATHAN' },
];

export const COUNTS = {
  species: SPECIES.length,
  forms: SPECIES.reduce((n, s) => n + s.forms.length, 0),
  waters: WATERS.length, baits: BAITS.length, rods: RODS.length,
  quests: QUESTS.length, leviathans: LEVIATHANS.length,
};
