// GROWPOND state — the twist lives here:
// LET IT GO AND IT GROWS. A released fish returns tomorrow twice the fish,
// and every release lifts the pond multiplier (x1 -> x2 -> x4 -> x8).
// Banking pays coins x multiplier and resets the multiplier to x1.

import {
  SPECIES, FORMS, SPOTS, BAITS, RODS, QUESTS, WATERS,
  SEASON_DAYS, CASTS_PER_DAY, SEASON_GOAL, MULTIPLIER_STEPS, LEGEND_NAMES,
} from './data.js';
import { makeRng, pick, range } from './random.js';

export function newGame(seed = 7) {
  return {
    seed,
    rng: makeRng(seed),
    screen: 'pond', // pond | map | codex | ledger | shop | season-end
    phase: 'idle', // idle | casting | waiting | bite | fight | choice
    day: 1,
    castsLeft: CASTS_PER_DAY,
    coins: 120,
    earnedTotal: 0,
    earnedToday: 0,
    multStep: 0,
    spotIndex: 0,
    baitIndex: 0,
    rodIndex: 0,
    ownedBaits: new Set([0]),
    ownedRods: new Set([0]),
    unlockedSpots: new Set([0, 1]),
    released: [], // {name, species, kg, timesReleased, homeSpot, returnsDay}
    log: [], // catch records for the day ledger
    speciesCaught: new Set(),
    spotsFished: new Set([0]),
    questsDone: new Set(),
    stats: {
      banked: 0, released: 0, snapped: 0, hooked: 0, hookStreak: 0,
      bestHookStreak: 0, legends: 0, recatches: 0, biggestKg: 0,
      bankedToday: 0, releasedToday: 0, snappedToday: 0, bestBank: 0,
    },
    current: null, // fish on the line / awaiting choice
    message: 'Cast to the rings. Let it go and it grows.',
    seasonOver: false,
    won: false,
  };
}

export const multiplier = (s) => MULTIPLIER_STEPS[s.multStep];
export const spot = (s) => SPOTS[s.spotIndex];
export const bait = (s) => BAITS[s.baitIndex];
export const rod = (s) => RODS[s.rodIndex];
export const waterOf = (s) => WATERS.find((w) => w.id === spot(s).water);

export function fishValue(fish) {
  return Math.round(fish.baseCoins * fish.form.valueMul * (fish.kg / (fish.baseKg * fish.form.weightMul)));
}

// Roll what bites: a returning released legend may come back first.
export function rollCatch(s) {
  const returning = s.released.filter(
    (r) => r.homeSpot === s.spotIndex && r.returnsDay <= s.day,
  );
  if (returning.length && s.rng() < 0.55) {
    const r = returning[0];
    s.released.splice(s.released.indexOf(r), 1);
    const sp = SPECIES.find((x) => x.name === r.species);
    return {
      ...sp, form: FORMS[2], kg: round1(r.kg), legendName: r.name,
      timesReleased: r.timesReleased, returning: true,
      fight: fightPower(r.kg),
    };
  }
  const pool = SPECIES.filter((x) => x.water === spot(s).water);
  const luck = bait(s).luck * (1 + spot(s).depth * 0.06);
  const weights = pool.map((x) => Math.pow(luck, Math.log10(x.baseCoins)) * (x.name === 'The Grandfather' ? 0.25 : 1));
  let roll = s.rng() * weights.reduce((a, b) => a + b, 0);
  let sp = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = pool[i]; break; } }
  const formRoll = s.rng() * luck;
  const form = formRoll > 1.55 ? FORMS[2] : formRoll > 0.62 ? FORMS[1] : FORMS[0];
  const kg = round1(sp.baseKg * form.weightMul * range(s.rng, 0.8, 1.25));
  return { ...sp, form, kg, legendName: null, timesReleased: 0, returning: false, fight: fightPower(kg) };
}

const fightPower = (kg) => Math.round(6 + kg * 9);
const round1 = (n) => Math.round(n * 10) / 10;

// One reel-fight tick. tension 0..100; line snaps at 100, fish lands at distance 0.
// Returns 'fighting' | 'landed' | 'snapped'.
export function fightTick(s, fight, reeling) {
  const strength = rod(s).strength;
  const surge = fight.fish.fight * (0.55 + 0.45 * Math.sin(fight.t * 1.7 + fight.phase));
  if (reeling) {
    fight.distance -= Math.max(0.6, strength * 0.09 - fight.fish.kg * 0.35);
    fight.tension += surge * 0.55 - strength * 0.16;
  } else {
    fight.distance += fight.fish.kg * 0.22;
    fight.tension -= 7;
  }
  fight.t += 1;
  fight.tension = Math.max(0, Math.min(112, fight.tension));
  fight.distance = Math.max(0, Math.min(120, fight.distance));
  if (fight.tension >= 100) return 'snapped';
  if (fight.distance <= 0) return 'landed';
  return 'fighting';
}

export function startFight(s, fish) {
  return { fish, distance: 62 + fish.kg * 4, tension: 34, t: 0, phase: s.rng() * 6.28 };
}

// The fork. BANK: coins x multiplier, multiplier resets. RELEASE: fish grows
// x2, returns tomorrow named, multiplier steps up (cap x8).
export function bankFish(s, fish) {
  const mult = multiplier(s);
  const paid = fishValue(fish) * mult;
  s.coins += paid;
  s.earnedTotal += paid;
  s.earnedToday += paid;
  s.stats.banked += 1;
  s.stats.bankedToday += 1;
  s.stats.bestBank = Math.max(s.stats.bestBank, paid);
  if (mult === 8) s.stats.bankedX8 = true;
  s.log.push({ day: s.day, name: fish.legendName || fish.name, species: fish.name, kg: fish.kg, action: 'BANKED', coins: paid, mult });
  s.multStep = 0;
  s.message = `Banked ${paid}c at x${mult}. Multiplier back to x1 — grow it again.`;
  checkQuests(s);
  return paid;
}

export function releaseFish(s, fish) {
  const grownKg = round1(fish.kg * 2);
  const name = fish.legendName || pick(s.rng, LEGEND_NAMES.filter(
    (n) => !s.released.some((r) => r.name === n),
  )) || 'Old One';
  s.released.push({
    name, species: fish.name, kg: grownKg,
    timesReleased: (fish.timesReleased || 0) + 1,
    homeSpot: s.spotIndex, returnsDay: s.day + 1,
  });
  s.stats.released += 1;
  s.stats.releasedToday += 1;
  if (multiplier(s) === 8) s.stats.releasedX8 = true;
  s.log.push({ day: s.day, name, species: fish.name, kg: fish.kg, action: 'RELEASED', coins: 0, mult: multiplier(s), returnsKg: grownKg });
  s.multStep = Math.min(MULTIPLIER_STEPS.length - 1, s.multStep + 1);
  s.message = `${name} slips away at ${fish.kg} kg — returns tomorrow at ${grownKg} kg. Multiplier x${multiplier(s)}.`;
  checkQuests(s);
  return { name, grownKg };
}

export function noteCatch(s, fish) {
  s.speciesCaught.add(fish.name);
  if (fish.form.id === 'legend') s.stats.legends += 1;
  if (fish.returning) s.stats.recatches += 1;
  s.stats.biggestKg = Math.max(s.stats.biggestKg, fish.kg);
  checkQuests(s);
}

export function endDay(s) {
  if (s.stats.snappedToday === 0 && s.stats.bankedToday + s.stats.releasedToday > 0) {
    s.stats.cleanDay = true;
  }
  s.day += 1;
  s.castsLeft = CASTS_PER_DAY;
  s.earnedToday = 0;
  s.stats.bankedToday = 0;
  s.stats.releasedToday = 0;
  s.stats.snappedToday = 0;
  if (s.day > SEASON_DAYS) {
    s.seasonOver = true;
    s.won = s.earnedTotal >= SEASON_GOAL;
    s.screen = 'season-end';
  }
  checkQuests(s);
}

export function questProgress(s, q) {
  const st = s.stats;
  switch (q.kind) {
    case 'bankDay': return st.bankedToday;
    case 'releaseDay': return st.releasedToday;
    case 'mult': return multiplier(s);
    case 'bankValue': return st.bestBank;
    case 'legend': return st.legends;
    case 'recatch': return st.recatches;
    case 'releaseTwice': return s.released.some((r) => r.timesReleased >= 2) ? 1 : 0;
    case 'species': return s.speciesCaught.size;
    case 'earnDay': return s.earnedToday;
    case 'weight': return st.biggestKg;
    case 'spots': return s.spotsFished.size;
    case 'baits': return s.ownedBaits.size;
    case 'rod': return Math.max(...[...s.ownedRods].map((i) => RODS[i].strength));
    case 'lake': return [...s.speciesCaught].some(
      (n) => SPECIES.find((x) => x.name === n)?.water === 'lake') ? 1 : 0;
    case 'grandfather': return s.speciesCaught.has('The Grandfather') ? 1 : 0;
    case 'bankTotal': return st.banked;
    case 'releaseTotal': return st.released;
    case 'cleanDay': return st.cleanDay ? 1 : 0;
    case 'hookStreak': return st.bestHookStreak;
    case 'earnTotal': return s.earnedTotal;
    case 'grown': return Math.max(0, ...s.released.map((r) => r.kg));
    case 'bankX8': return st.bankedX8 ? 1 : 0;
    case 'releaseX8': return st.releasedX8 ? 1 : 0;
    case 'season': return s.seasonOver ? 1 : 0;
    default: return 0;
  }
}

export function checkQuests(s) {
  for (let i = 0; i < QUESTS.length; i++) {
    if (s.questsDone.has(i)) continue;
    if (questProgress(s, QUESTS[i]) >= QUESTS[i].target) {
      s.questsDone.add(i);
      s.coins += QUESTS[i].reward;
      s.message = `Quest done: ${QUESTS[i].name} (+${QUESTS[i].reward}c)`;
    }
  }
}

export function buyBait(s, i) {
  if (s.ownedBaits.has(i)) { s.baitIndex = i; return true; }
  if (s.coins < BAITS[i].price) return false;
  s.coins -= BAITS[i].price;
  s.ownedBaits.add(i);
  s.baitIndex = i;
  checkQuests(s);
  return true;
}

export function buyRod(s, i) {
  if (s.ownedRods.has(i)) { s.rodIndex = i; return true; }
  if (s.coins < RODS[i].price) return false;
  s.coins -= RODS[i].price;
  s.ownedRods.add(i);
  s.rodIndex = i;
  checkQuests(s);
  return true;
}

export function travelTo(s, i) {
  if (!s.unlockedSpots.has(i)) {
    if (s.earnedTotal < SPOTS[i].unlock) return false;
    s.unlockedSpots.add(i);
  }
  s.spotIndex = i;
  s.spotsFished.add(i);
  s.screen = 'pond';
  s.phase = 'idle';
  checkQuests(s);
  return true;
}

// Headless bot: plays full seasons with a grow-then-bank policy.
export function botSeason(seed, policy = 'grow') {
  const s = newGame(seed);
  let guard = 0;
  while (!s.seasonOver && guard++ < 5000) {
    if (s.castsLeft <= 0) { endDay(s); continue; }
    s.castsLeft -= 1;
    const fish = rollCatch(s);
    const fight = startFight(s, fish);
    let result = 'fighting';
    let ticks = 0;
    while (result === 'fighting' && ticks++ < 400) {
      result = fightTick(s, fight, fight.tension < 72);
    }
    if (result === 'snapped') {
      s.stats.snapped += 1; s.stats.snappedToday += 1;
      continue;
    }
    noteCatch(s, fish);
    const value = fishValue(fish) * multiplier(s);
    const lastDay = s.day >= SEASON_DAYS;
    if (!lastDay && policy === 'grow' && (multiplier(s) < 8 || value < 900)) {
      releaseFish(s, fish);
    } else {
      bankFish(s, fish);
    }
    // spend on the best affordable rod/bait between casts
    for (let i = RODS.length - 1; i >= 0; i--) {
      if (!s.ownedRods.has(i) && s.coins >= RODS[i].price * 1.4) { buyRod(s, i); break; }
    }
    for (let i = BAITS.length - 1; i >= 0; i--) {
      if (!s.ownedBaits.has(i) && s.coins >= BAITS[i].price * 1.6) { buyBait(s, i); break; }
    }
    // move to the deepest unlocked spot the earnings allow
    for (let i = SPOTS.length - 1; i >= 0; i--) {
      if (s.earnedTotal >= SPOTS[i].unlock && i !== s.spotIndex) { travelTo(s, i); break; }
    }
  }
  return s;
}
