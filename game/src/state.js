// BAITLADDER state — seeded RNG so every run (and every screenshot)
// is reproducible. The fork is the whole game: BANK IT safe, or
// FEED IT UP and the catch becomes live bait for a fish 3x bigger.
import { SPECIES, WATERS, BAITS, RODS, QUESTS, LEVIATHANS, LADDER } from './data.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 20261214) {
  return {
    rng: mulberry(seed),
    screen: 'pond',            // pond | map | codex | ledger
    phase: 'idle',             // idle | waiting | bite | reel | fork | message
    coins: 8430, day: 3, castsLeft: 7, castsPerDay: 12, goal: 150000,
    water: 4, rod: 9, bait: 39,           // Moonlake, Baitcaster, Your Last Catch
    ownedRods: new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    ownedBaits: new Set(Array.from({ length: 40 }, (_, i) => i)),
    rung: 0,                   // ladder rung of the NEXT catch
    liveBait: null,            // the fish you fed up, swimming on the hook
    current: null,             // fish in hand at the fork
    tension: 0, progress: 0, waitT: 0, biteT: 0, message: '', messageT: 0,
    seen: new Set(), banked: 0, fedUp: 0, escaped: 0, bestKg: 0, earned: 0,
    questDone: new Set(), log: [],
    time: 0,
  };
}

// Pick the fish that bites. Feeding up forces a predator class 3x the
// bait's weight; a plain cast draws from the water's own species pool.
export function rollCatch(g) {
  const step = LADDER[g.rung];
  if (g.rung >= 4) {
    const lev = LEVIATHANS[g.water % 2 === 0 ? g.water / 2 : Math.floor(g.rng() * 9)];
    return { name: lev.name, kg: lev.kg, price: lev.price, hue: lev.hue, pattern: 3, predator: true, leviathan: true, speciesId: -1 };
  }
  let sp;
  if (g.liveBait) {
    const wantTier = Math.min(5, g.liveBait.tier + 1);
    const pool = SPECIES.filter(s => s.tier === wantTier);
    sp = pool[Math.floor(g.rng() * pool.length)];
  } else {
    const pool = SPECIES.filter(s => s.water === g.water && s.tier <= 2);
    sp = pool[Math.floor(g.rng() * pool.length)] || SPECIES[0];
  }
  const luck = BAITS[g.bait].luck;
  const kg = g.liveBait
    ? +(g.liveBait.kg * 3 * (0.9 + g.rng() * 0.25)).toFixed(1)
    : +Math.min(1.5, sp.baseKg * (0.7 + g.rng() * 0.9) * Math.min(luck, 1.6)).toFixed(1);  // rung 1 is always a bait fish
  const price = Math.round(kg * (160 + sp.tier * 110) * (step.mult / Math.max(1, step.mult)) + kg * 240);
  return { name: sp.name, kg, price: Math.max(20, price), hue: sp.hue, pattern: sp.pattern, predator: sp.predator, tier: sp.tier, speciesId: sp.id };
}

export function forkNumbers(g) {
  const c = g.current;
  const nextRung = Math.min(4, g.rung + 1);
  return {
    bank: c.price,
    nextKg: +(c.kg * 3).toFixed(1),
    nextPrice: c.price * 3,
    nextMult: LADDER[nextRung].mult,
    escape: LADDER[nextRung].escape,
    nextRung,
  };
}

function note(g, text) { g.log.unshift({ day: g.day, text }); g.log = g.log.slice(0, 14); }

function checkQuests(g) {
  const stats = [g.banked, g.fedUp, g.rung + 1, g.seen.size, g.earned, Math.floor(g.bestKg)];
  for (const q of QUESTS) {
    if (!g.questDone.has(q.id) && stats[q.kind] >= q.target) {
      g.questDone.add(q.id); g.coins += q.reward;
      note(g, `Quest done: ${q.title} (+${q.reward}c)`);
    }
  }
}

export function cast(g) {
  if (g.phase !== 'idle' || g.castsLeft <= 0) return;
  g.castsLeft--; g.phase = 'waiting';
  g.waitT = 0.8 + g.rng() * 2.2;
  g.pending = rollCatch(g);
}

export function hook(g) {
  if (g.phase === 'waiting') {           // too soon: bait pulled away
    g.phase = 'message'; g.message = 'TOO SOON — you pulled the bait away.';
    if (g.liveBait) breakLadder(g, 'Your live bait swam off.');
    g.messageT = 1.6; return;
  }
  if (g.phase !== 'bite') return;
  // The escape roll: the bigger the rung, the likelier it tears free.
  const esc = LADDER[g.rung].escape / (1 + RODS[g.rod].power * 0.06);
  if (g.rng() < esc) {
    g.escaped++; g.phase = 'message'; g.messageT = 2;
    g.message = `IT TORE FREE — escape chance was ${Math.round(esc * 100)}%. Ladder broken, 0c.`;
    note(g, `Escaped at rung ${g.rung + 1}: ${g.pending.name} ${g.pending.kg} kg — 0c`);
    g.rung = 0; g.liveBait = null; g.pending = null;
    return;
  }
  g.phase = 'reel'; g.tension = 20; g.progress = 0;
}

function breakLadder(g, why) { note(g, why); g.rung = 0; g.liveBait = null; }

export function landFish(g) {
  g.current = g.pending; g.pending = null; g.phase = 'fork';
  if (g.current.speciesId >= 0) g.seen.add(g.current.speciesId);
  g.bestKg = Math.max(g.bestKg, g.current.kg);
}

export function bankIt(g) {
  if (g.phase !== 'fork') return;
  const c = g.current;
  g.coins += c.price; g.earned += c.price; g.banked++;
  note(g, `BANKED ${c.name} ${c.kg} kg — +${c.price.toLocaleString('en-US')}c (rung ${g.rung + 1}/5)`);
  g.current = null; g.rung = 0; g.liveBait = null; g.phase = 'idle';
  checkQuests(g);
}

export function feedItUp(g) {
  if (g.phase !== 'fork' || g.rung >= 4) return;
  const c = g.current;
  g.liveBait = { ...c, tier: c.tier ?? 2 };
  g.rung = Math.min(4, g.rung + 1); g.fedUp++;
  note(g, `FED UP ${c.name} ${c.kg} kg — now bait for rung ${g.rung + 1}/5 (x${LADDER[g.rung].mult}, escape ${Math.round(LADDER[g.rung].escape * 100)}%)`);
  g.current = null; g.phase = 'idle';
  checkQuests(g);
}

export function tick(g, dt, holding) {
  g.time += dt;
  if (g.phase === 'waiting') { g.waitT -= dt; if (g.waitT <= 0) { g.phase = 'bite'; g.biteT = 0.9; } }
  else if (g.phase === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) {
      g.phase = 'message'; g.messageT = 1.6; g.message = 'IT SPAT THE HOOK — too slow.';
      if (g.liveBait) breakLadder(g, 'Live bait lost with the bite.');
    }
  } else if (g.phase === 'reel') {
    const power = RODS[g.rod].power;
    if (holding) { g.progress += dt * 26 * power / (1 + g.rung); g.tension += dt * (34 + g.rung * 14); }
    else { g.tension -= dt * 46; g.progress -= dt * 4; }
    g.tension = Math.max(0, g.tension); g.progress = Math.max(0, g.progress);
    if (g.tension >= 100) {
      g.escaped++; g.phase = 'message'; g.messageT = 2;
      g.message = 'LINE SNAPPED at 100 tension — ladder broken, 0c.';
      note(g, `Line snapped on ${g.pending.name} — 0c`);
      g.rung = 0; g.liveBait = null; g.pending = null;
    } else if (g.progress >= 100) landFish(g);
  } else if (g.phase === 'message') {
    g.messageT -= dt; if (g.messageT <= 0) g.phase = 'idle';
  }
}

export function sleep(g) {
  g.day++; g.castsLeft = g.castsPerDay; g.phase = 'idle';
  note(g, `Day ${g.day} — ${g.castsPerDay} fresh casts. Goal ${g.goal.toLocaleString('en-US')}c by day 7.`);
}

// Cover / screenshot state: the fork moment, Pike in hand at rung 2,
// leviathan already circling above. Numbers match the title exactly.
export function coverState() {
  const g = newGame(7);
  g.rung = 1; g.phase = 'fork';
  g.current = { name: 'Pike', kg: 3.1, price: 1240, hue: 96, pattern: 2, predator: true, tier: 1, speciesId: 20 };
  g.liveBait = { name: 'Minnow', kg: 1.0, price: 413, hue: 45, pattern: 0, tier: 0 };
  g.seen = new Set(Array.from({ length: 41 }, (_, i) => i * 2));
  g.banked = 18; g.fedUp = 11; g.escaped = 3; g.bestKg = 27.9; g.earned = 31240;
  g.questDone = new Set([0, 1, 2, 3, 6, 7, 12]);
  g.log = [
    { day: 3, text: 'FED UP Roach 1.0 kg — now bait for rung 2/5 (x3, escape 15%)' },
    { day: 3, text: 'BANKED Bass 8.4 kg — +3,720c (rung 3/5)' },
    { day: 3, text: 'Escaped at rung 4: Catfish 25.2 kg — 0c' },
    { day: 2, text: 'BANKED Trout 2.2 kg — +940c (rung 2/5)' },
    { day: 2, text: 'Quest done: Feed up 3 times (+190c)' },
    { day: 2, text: 'FED UP Minnow 0.2 kg — now bait for rung 2/5 (x3, escape 15%)' },
    { day: 1, text: 'BANKED Perch 0.6 kg — +210c (rung 1/5)' },
  ];
  return g;
}

export { SPECIES, WATERS, BAITS, RODS, QUESTS, LEVIATHANS, LADDER };
