// Shot staging — real game state, reached through the game's own systems.
import { SPECIES, FORMS } from './data.js';
import {
  newGame, bankFish, releaseFish, noteCatch, travelTo, buyRod, buyBait, startFight,
} from './state.js';

function seasoned() {
  const s = newGame(7);
  s.day = 4;
  s.coins = 3840;
  s.earnedTotal = 9640;
  s.earnedToday = 2210;
  s.castsLeft = 5;
  s.multStep = 3; // x8 held
  s.ownedRods.add(5); s.rodIndex = 5;
  s.ownedBaits.add(7); s.baitIndex = 7;
  for (let i = 0; i < 8; i++) s.unlockedSpots.add(i);
  s.spotIndex = 3;
  s.spotsFished = new Set([0, 1, 2, 3, 4]);
  // a real history: banked and released through the game's own fork
  const history = [
    [0, 'bank'], [2, 'grow'], [6, 'grow'], [11, 'bank'], [16, 'grow'],
    [20, 'bank'], [26, 'grow'], [31, 'bank'], [35, 'grow'], [40, 'bank'],
  ];
  for (const [idx, action] of history) {
    const sp = SPECIES[idx];
    const fish = { ...sp, form: FORMS[1], kg: Math.round(sp.baseKg * 11) / 10, legendName: null, timesReleased: 0, returning: false, fight: 20 };
    noteCatch(s, fish);
    if (action === 'bank') bankFish(s, fish); else releaseFish(s, fish);
  }
  s.multStep = 3;
  s.day = 4;
  s.castsLeft = 5;
  s.earnedToday = 2210;
  return s;
}

export function stageShot(name) {
  const s = seasoned();
  const view = { t: 2.4, fight: null, codexPage: 0, codexSel: 6 };
  if (name === 'cover') {
    // peak moment: a returned legend mid-fight, fork panel live at x8
    const sp = SPECIES[6]; // Lantern Koi
    const fish = {
      ...sp, form: FORMS[2], kg: 6.2, legendName: 'Old Amber',
      timesReleased: 2, returning: true, fight: 62,
    };
    s.current = fish;
    s.phase = 'fight';
    view.fight = startFight(s, fish);
    view.fight.tension = 78;
    view.fight.distance = 34;
    s.message = 'Old Amber, released twice, back at 6.2 kg — bank her at x8, or let her grow to 12.4 kg?';
  } else if (name === 'map') {
    s.screen = 'map';
    s.released = [
      { name: 'Old Amber', species: 'Lantern Koi', kg: 6.2, timesReleased: 2, homeSpot: 3, returnsDay: 4 },
      { name: 'Mother Moon', species: 'Moon Perch', kg: 2.6, timesReleased: 1, homeSpot: 8, returnsDay: 5 },
    ];
  } else if (name === 'codex') {
    s.screen = 'codex';
    view.codexPage = 0;
    view.codexSel = 6;
    for (let i = 0; i < 14; i++) s.speciesCaught.add(SPECIES[i].name);
  } else if (name === 'ledger') {
    s.screen = 'ledger';
    s.log = s.log.filter((l) => l.day === 4 || true).slice(-8).map((l) => ({ ...l, day: 4 }));
    s.released = [
      { name: 'Old Amber', species: 'Lantern Koi', kg: 6.2, timesReleased: 2, homeSpot: 3, returnsDay: 5 },
      { name: 'Captain Silt', species: 'Mossback Catfish', kg: 8.4, timesReleased: 1, homeSpot: 3, returnsDay: 5 },
      { name: 'Mother Moon', species: 'Moon Perch', kg: 2.6, timesReleased: 1, homeSpot: 8, returnsDay: 5 },
    ];
  }
  return { state: s, view };
}
