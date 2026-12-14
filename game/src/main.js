// BAITLADDER main — input, loop, screens. SPACE casts/hooks/reels,
// B banks, F feeds it up. That fork is the entire game.
import { newGame, cast, hook, bankIt, feedItUp, tick, sleep, WATERS, RODS, BAITS } from './state.js';
import { render } from './render.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let g = shot ? shotState(shot) : newGame();
let holding = false;

function press() {
  if (g.screen !== 'pond') return;
  if (g.phase === 'idle') cast(g);
  else if (g.phase === 'waiting' || g.phase === 'bite') hook(g);
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!holding) press(); holding = true; }
  else if (k === 'b') bankIt(g);
  else if (k === 'f') feedItUp(g);
  else if (k === 'm') g.screen = 'map';
  else if (k === 'c') g.screen = 'codex';
  else if (k === 'l') g.screen = 'ledger';
  else if (k === 'escape') g.screen = 'pond';
  else if (k === 'n') { sleep(g); g.screen = 'pond'; }
  else if (k === 'r' && g.day > 7) g = newGame();
  else if (k === 'q') g.rod = (g.rod + RODS.length - 1) % RODS.length;
  else if (k === 'w') g.rod = (g.rod + 1) % RODS.length;
  else if (k === 'a') g.bait = (g.bait + BAITS.length - 1) % BAITS.length;
  else if (k === 's') g.bait = (g.bait + 1) % BAITS.length;
  else if (/^[0-9]$/.test(k)) {
    const idx = k === '0' ? 9 : Number(k) - 1;
    if (g.coins + g.earned >= WATERS[idx].unlock) { g.water = idx; g.screen = 'pond'; }
  }
});
addEventListener('keyup', e => { if (e.key === ' ') holding = false; });
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 1280;
  const y = (e.clientY - r.top) / r.height * 720;
  if (g.phase === 'fork' && y > 586) { if (x < 640) bankIt(g); else feedItUp(g); return; }
  holding = true; press();
});
addEventListener('pointerup', () => { holding = false; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) tick(g, dt, holding);
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
