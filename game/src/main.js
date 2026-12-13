// GROWPOND main — cast, hook, reel fight, then the fork: BANK or LET IT GROW.
import { SPOTS, BAITS, RODS } from './data.js';
import {
  newGame, rollCatch, startFight, fightTick, bankFish, releaseFish,
  noteCatch, endDay, buyBait, buyRod, travelTo, multiplier,
} from './state.js';
import { draw, W, H } from './render.js';
import { stageShot } from './shots.js';
import { blip } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

let s = newGame(7);
const view = { t: 0, fight: null, bobberX: 750, bobberY: 500, codexPage: 0, codexSel: 6 };
let biteTimer = 0;
let castTarget = 1; // ring index 0 shallow, 1 deep, 2 legend
const RINGS = [[560, 500], [750, 544], [940, 500]];

const params = new URLSearchParams(location.search);
if (params.get('shot')) {
  const staged = stageShot(params.get('shot'));
  s = staged.state;
  Object.assign(view, staged.view);
}

function cast() {
  if (s.phase !== 'idle' || s.screen !== 'pond') return;
  if (s.castsLeft <= 0) {
    s.message = 'No casts left today — [N] sleep, the released ones grow overnight.';
    return;
  }
  s.castsLeft -= 1;
  s.phase = 'waiting';
  [view.bobberX, view.bobberY] = RINGS[castTarget];
  biteTimer = 90 + Math.floor(s.rng() * 150) - castTarget * 18;
  s.message = 'Cast out. Watch the bobber…';
  blip(520, 0.08);
}

function hook() {
  if (s.phase === 'bite') {
    const fish = rollCatch(s);
    s.current = fish;
    view.fight = startFight(s, fish);
    s.phase = 'fight';
    s.stats.hooked += 1;
    s.stats.hookStreak += 1;
    s.stats.bestHookStreak = Math.max(s.stats.bestHookStreak, s.stats.hookStreak);
    s.message = `${fish.legendName || fish.name} on! Hold [SPACE] to reel, ease off when it sings.`;
    blip(880, 0.12);
  } else if (s.phase === 'waiting') {
    s.phase = 'idle';
    s.stats.hookStreak = 0;
    s.message = 'Too soon — you pulled the bait away. Cast again.';
    blip(220, 0.1);
  }
}

function resolveFight(result) {
  const fish = view.fight.fish;
  view.fight = null;
  if (result === 'snapped') {
    s.phase = 'idle';
    s.current = null;
    s.stats.snapped += 1;
    s.stats.snappedToday += 1;
    s.stats.hookStreak = 0;
    s.message = `The line snapped — ${fish.legendName || fish.name} (${fish.kg.toFixed(1)} kg) is gone. Stronger rod, gentler hands.`;
    blip(160, 0.25);
    return;
  }
  noteCatch(s, fish);
  s.phase = 'choice';
  s.message = `Landed! ${fish.legendName || fish.name}, ${fish.kg.toFixed(1)} kg. BANK IT [B] or LET IT GROW [G]?`;
  blip(1180, 0.16);
}

function choose(action) {
  if (s.phase !== 'choice' || !s.current) return;
  if (action === 'bank') bankFish(s, s.current);
  else releaseFish(s, s.current);
  s.current = null;
  s.phase = 'idle';
  blip(action === 'bank' ? 990 : 660, 0.14);
  if (s.castsLeft <= 0) s.message += ' Day done — [N] sleep.';
}

function sleep() {
  if (s.seasonOver) return;
  endDay(s);
  s.phase = 'idle';
  s.current = null;
  view.fight = null;
  if (!s.seasonOver) {
    const back = s.released.filter((r) => r.returnsDay <= s.day);
    s.message = back.length
      ? `Day ${s.day}. ${back.map((r) => `${r.name} (${r.kg.toFixed(1)} kg)`).join(', ')} back in the pond — twice the fish.`
      : `Day ${s.day} of 7. Multiplier x${multiplier(s)} held overnight.`;
  }
}

const keys = {};
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys[e.code] = true;
  const k = e.key.toLowerCase();
  if (e.code === 'Space') {
    e.preventDefault();
    if (s.phase === 'idle') cast();
    else if (s.phase === 'waiting' || s.phase === 'bite') hook();
  }
  if (k === 'b') choose('bank');
  if (k === 'g') choose('grow');
  if (k === 'n' && s.screen === 'pond') sleep();
  if (k === 'n' && s.screen === 'ledger') { sleep(); s.screen = 'pond'; }
  if (k === 'm') s.screen = s.screen === 'map' ? 'pond' : 'map';
  if (k === 'c') s.screen = s.screen === 'codex' ? 'pond' : 'codex';
  if (k === 'l') s.screen = s.screen === 'ledger' ? 'pond' : 'ledger';
  if (k === 's') s.screen = s.screen === 'shop' ? 'pond' : 'shop';
  if (k === 'escape') s.screen = 'pond';
  if (k === 'r' && s.seasonOver) { s = newGame(7 + Math.floor(Math.random() * 999)); view.fight = null; }
  if (s.screen === 'map') {
    const idx = '1234567890-='.indexOf(k);
    if (idx >= 0 && idx < SPOTS.length) travelTo(s, idx);
  }
  if (s.screen === 'codex') {
    if (e.key === 'ArrowRight') view.codexPage = (view.codexPage + 1) % 3;
    if (e.key === 'ArrowLeft') view.codexPage = (view.codexPage + 2) % 3;
  }
  if (s.screen === 'pond' && s.phase === 'idle') {
    if (e.key === 'ArrowLeft') castTarget = Math.max(0, castTarget - 1);
    if (e.key === 'ArrowRight') castTarget = Math.min(2, castTarget + 1);
  }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (W / rect.width);
  const y = (e.clientY - rect.top) * (H / rect.height);
  if (s.screen === 'map') {
    SPOTS.forEach((sp, i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const tx = 120 + col * 196 + (row ? 40 : 0);
      const ty = 196 + row * 196 + Math.sin(i * 1.4) * 22;
      if (Math.abs(x - tx) < 82 && Math.abs(y - ty) < 62) travelTo(s, i);
    });
    return;
  }
  if (s.screen === 'shop') {
    RODS.forEach((r, i) => {
      const tx = 40 + (i % 8) * 152, ty = 150 + Math.floor(i / 8) * 118;
      if (x > tx && x < tx + 142 && y > ty && y < ty + 106) buyRod(s, i);
    });
    BAITS.forEach((b, i) => {
      const tx = 40 + (i % 8) * 152, ty = 422 + Math.floor(i / 8) * 78;
      if (x > tx && x < tx + 142 && y > ty && y < ty + 68) buyBait(s, i);
    });
    return;
  }
  if (s.screen === 'codex') {
    for (let i = 0; i < 16; i++) {
      const tx = 40 + (i % 8) * 118, ty = 150 + Math.floor(i / 8) * 168;
      if (x > tx && x < tx + 108 && y > ty && y < ty + 156) view.codexSel = view.codexPage * 16 + i;
    }
    return;
  }
  if (s.screen !== 'pond') return;
  if (s.phase === 'choice') {
    if (x > W - 342 && x < W - 28 && y > 248 && y < 310) choose('bank');
    else if (x > W - 342 && x < W - 28 && y > 320 && y < 382) choose('grow');
    return;
  }
  if (s.phase === 'idle') {
    RINGS.forEach(([rx, ry], i) => {
      if (Math.abs(x - rx) < 90 && Math.abs(y - ry) < 60) castTarget = i;
    });
    cast();
  } else if (s.phase === 'waiting' || s.phase === 'bite') hook();
});

let frame = 0;
function loop() {
  frame += 1;
  view.t = frame / 60;
  if (!params.get('shot')) {
    if (s.phase === 'waiting' && --biteTimer <= 0) {
      s.phase = 'bite';
      biteTimer = 55;
      s.message = 'IT DIPS — HOOK! [SPACE]';
      blip(1320, 0.07);
    } else if (s.phase === 'bite' && --biteTimer <= 0) {
      s.phase = 'idle';
      s.stats.hookStreak = 0;
      s.message = 'It took the bait and left. Cast again.';
    }
    if (s.phase === 'fight' && view.fight && frame % 3 === 0) {
      const result = fightTick(s, view.fight, !!keys.Space);
      if (result !== 'fighting') resolveFight(result);
    }
  }
  draw(ctx, s, view);
  requestAnimationFrame(loop);
}
loop();
