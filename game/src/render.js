// BAITLADDER render — the cover IS the fork moment of the real game:
// a size ladder of fish eating fish, both fork numbers on screen.
import { SPECIES, WATERS, BAITS, RODS, QUESTS, LEVIATHANS, LADDER, COUNTS } from './data.js';
import { forkNumbers } from './state.js';
import { drawFish, drawScene, drawDock, panel, text, labelPill, rr } from './art.js';

export const W = 1280, H = 720;
const fmt = n => n.toLocaleString('en-US');

function countsStrip(ctx) {
  ctx.fillStyle = '#06222e'; ctx.fillRect(0, 0, W, 38);
  text(ctx, 'BAITLADDER', 20, 20, 24, '#ffd23f');
  text(ctx, `${COUNTS.species} SPECIES · ${COUNTS.forms} FORMS · ${COUNTS.waters} WATERS · ${COUNTS.baits} BAITS · ${COUNTS.rods} RODS · ${COUNTS.quests} QUESTS · ${COUNTS.leviathans} LEVIATHANS`,
    1260, 20, 21, '#ffffff', 'right');
}

function thesis(ctx, y = 66, size = 54) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,40,55,.55)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 4;
  text(ctx, 'EVERY FISH YOU CATCH IS', W / 2, y, size, '#ffffff', 'center', 900);
  text(ctx, 'BAIT FOR A BIGGER ONE.', W / 2, y + size * 0.98, size, '#ff8a1e', 'center', 900);
  ctx.restore();
}

function eatArrow(ctx, x1, y1, x2, y2, badge, dx = 0, dy = -30) {
  ctx.save();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 34, x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 16, y2 - 4); ctx.lineTo(x2 - 6, y2 + 13); ctx.closePath(); ctx.fill();
  const mx = (x1 + x2) / 2 + dx, my = Math.min(y1, y2) + dy;
  ctx.beginPath(); ctx.arc(mx, my, 24, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, badge, mx, my + 1, 21, '#4a2c00', 'center', 900);
  ctx.restore();
}

function ladderChain(ctx, g) {
  const c = g.current || { name: 'Pike', kg: 3.1, price: 1240, hue: 96, pattern: 2 };
  const f = g.current ? forkNumbers(g) : { nextKg: 9.3, nextPrice: 3720 };
  const lev = LEVIATHANS[0];
  const bob = Math.sin(g.time * 1.6) * 5;

  // hook + line down to the minnow: rung 1, where every ladder starts
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(58, 300); ctx.quadraticCurveTo(150, 400, 252, 468 + bob); ctx.stroke();
  ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(246, 478 + bob, 11, 0.4, 4.4); ctx.stroke();

  drawFish(ctx, 172, 492 + bob, 142, 45, { flip: true, pattern: 0, tilt: -0.10 });
  drawFish(ctx, 418, 438 - bob, 258, c.hue, { mouth: 0.55, pattern: c.pattern, predator: true, tilt: -0.10 });
  drawFish(ctx, 688, 348 + bob, 338, 208, { mouth: 0.82, pattern: 1, predator: true, tilt: -0.08 });
  drawFish(ctx, 1038, 252 - bob, 502, lev.hue, { mouth: 1, pattern: 3, predator: true, tilt: -0.05 });

  eatArrow(ctx, 252, 462, 300, 442, '×3');
  eatArrow(ctx, 548, 404, 528, 366, '×3', 44, 6);
  eatArrow(ctx, 858, 314, 800, 278, '×27', 16, 34);

  labelPill(ctx, 'Minnow 0.2 kg · 40c', 172, 430, '#ffd23f');
  labelPill(ctx, `${c.name} ${c.kg} kg · ${fmt(c.price)}c — IN YOUR HAND`, 418, 330, '#7CFC9A');
  labelPill(ctx, `Bass ${f.nextKg} kg · ${fmt(f.nextPrice)}c — NEXT`, 688, 248, '#ffb03a');
  labelPill(ctx, `LEVIATHAN ${lev.kg} kg · ${fmt(lev.price)}c`, 1046, 158, '#ff5d5d');
}

function tutorialStrip(ctx, g) {
  panel(ctx, 20, 542, 1240, 36, 'rgba(6,34,46,.94)', '#2fa8c9');
  const steps = ['1 CAST', '2 HOOK', '3 BANK or FEED UP', '4 CLIMB THE LADDER'];
  steps.forEach((s, i) => text(ctx, s, 44 + i * 238, 561, 21, i === 2 ? '#ffd23f' : '#ffffff'));
  text(ctx, `RUNG ${g.rung + 1}/5 · LADDER ×${LADDER[g.rung].mult}`, 1240, 561, 21, '#7CFC9A', 'right', 900);
}

function statFooter(ctx, g) {
  ctx.fillStyle = '#06222e'; ctx.fillRect(0, 684, W, 36);
  text(ctx, `${fmt(g.coins)}c · DAY ${g.day}/7 · CASTS ${g.castsLeft}/${g.castsPerDay} · GOAL ${fmt(g.goal)}c · BANKED ${g.banked} · FED ${g.fedUp} · ESCAPED ${g.escaped} · BEST ${g.bestKg} kg · ${WATERS[g.water].name} · [M] MAP [C] CODEX [L] LEDGER`,
    W / 2, 703, 16.5, '#cfeef7', 'center');
}

function forkPanels(ctx, g) {
  const f = forkNumbers(g);
  panel(ctx, 20, 586, 606, 90, '#0d5c2e', '#7CFC9A');
  text(ctx, 'BANK IT  [B]', 44, 614, 34, '#ffffff', 'left', 900);
  text(ctx, `${fmt(f.bank)}c SAFE`, 602, 614, 34, '#7CFC9A', 'right', 900);
  text(ctx, 'Yours forever. Ladder resets to ×1.', 44, 652, 20, '#d8ffe2');

  panel(ctx, 654, 586, 606, 90, '#7a2d05', '#ffb03a');
  text(ctx, 'FEED IT UP  [F]', 678, 614, 34, '#ffffff', 'left', 900);
  text(ctx, `×3 → ${f.nextKg} kg`, 1236, 614, 34, '#ffd23f', 'right', 900);
  text(ctx, `Escape ${Math.round(f.escape * 100)}% · next ${fmt(f.nextPrice)}c · ladder ×${f.nextMult} · tears free = 0c`,
    678, 652, 20, '#ffe8cf');
}

function promptPanel(ctx, g) {
  panel(ctx, 20, 586, 1240, 90, 'rgba(6,34,46,.95)', '#ffd23f');
  const lines = {
    idle: g.liveBait
      ? [`${g.liveBait.name} ${g.liveBait.kg} kg is swimming on your hook — CAST [SPACE] for a fish 3× bigger`,
         `Rung ${g.rung + 1}/5 · ladder ×${LADDER[g.rung].mult} · escape ${Math.round(LADDER[g.rung].escape * 100)}% · banked value at risk: ${fmt(g.liveBait.price)}c`]
      : [`CAST [SPACE] — catch a bait fish, then feed it up the ladder`,
         `${WATERS[g.water].name} · ${RODS[g.rod].name} · bait: ${BAITS[g.bait].name} · [1-9] waters · [Q/W] rod · [A/S] bait`],
    waiting: ['The live bait is swimming… wait for the dip.', 'Hook too soon and you pull it away.'],
    bite: ['IT BITES! HOOK [SPACE] NOW!', `Escape chance this rung: ${Math.round(LADDER[g.rung].escape * 100)}%`],
    reel: [`REEL — hold [SPACE] to gain line, ease off before tension hits 100`,
           `Progress ${Math.floor(g.progress)}% · tension ${Math.floor(g.tension)}/100`],
    message: [g.message, 'The ladder remembers. Cast again.'],
  }[g.phase] || ['', ''];
  text(ctx, lines[0], W / 2, 618, 27, '#ffffff', 'center', 900);
  text(ctx, lines[1], W / 2, 654, 20, '#ffd23f', 'center');
  if (g.phase === 'reel') {
    rr(ctx, 340, 632, 600, 12, 6); ctx.fillStyle = '#123c4e'; ctx.fill();
    rr(ctx, 340, 632, 600 * Math.min(1, g.tension / 100), 12, 6);
    ctx.fillStyle = g.tension > 75 ? '#ff5d5d' : '#ffd23f'; ctx.fill();
  }
}

function pond(ctx, g) {
  drawScene(ctx, W, H, g.time);
  countsStrip(ctx);
  thesis(ctx);
  drawDock(ctx, 8, 508, 250);
  ladderChain(ctx, g);
  tutorialStrip(ctx, g);
  if (g.phase === 'fork') forkPanels(ctx, g); else promptPanel(ctx, g);
  statFooter(ctx, g);
}

function header(ctx, title, sub) {
  drawScene(ctx, W, H, 1.2);
  ctx.fillStyle = 'rgba(4,30,44,.72)'; ctx.fillRect(0, 38, W, H - 38);
  countsStrip(ctx);
  text(ctx, title, 24, 72, 40, '#ffffff', 'left', 900);
  text(ctx, sub, 1256, 72, 21, '#ffd23f', 'right');
}

function mapScreen(ctx, g) {
  header(ctx, '18 WATERS — climb anywhere', 'every water hides a bigger mouth · [1-9,0] travel · [Esc] pond');
  WATERS.forEach((w, i) => {
    const x = 20 + (i % 6) * 208, y = 104 + Math.floor(i / 6) * 148;
    const open = g.coins + g.earned >= w.unlock;
    panel(ctx, x, y, 196, 136, i === g.water ? '#0d5c2e' : 'rgba(8,44,62,.95)', i === g.water ? '#7CFC9A' : '#2fa8c9');
    text(ctx, `${i + 1}. ${w.name}`, x + 12, y + 22, 16, '#ffffff', 'left', 900);
    drawFish(ctx, x + 98, y + 56, 112, (i * 53) % 360, { pattern: i % 4, predator: i > 8, mouth: i > 8 ? 0.6 : 0 });
    text(ctx, `${w.depth} m · ${w.kind} · ${w.species} sp.`, x + 12, y + 90, 15.5, '#cfeef7');
    text(ctx, w.leviathan >= 0 ? `LEV: ${LEVIATHANS[w.leviathan].name} ${LEVIATHANS[w.leviathan].kg} kg` : 'no leviathan — yet',
      x + 12, y + 108, 11.5, w.leviathan >= 0 ? '#ff9d9d' : '#8fb8c7');
    text(ctx, open ? (i === g.water ? '★ YOU ARE HERE' : 'OPEN — press ' + ((i + 1) % 10)) : `unlock at ${fmt(w.unlock)}c earned`,
      x + 184, y + 124, 13, open ? '#7CFC9A' : '#ffb03a', 'right');
  });
  panel(ctx, 20, 556, 1240, 76, 'rgba(6,34,46,.95)', '#ffd23f');
  text(ctx, `ROD ${g.rod + 1}/24: ${RODS[g.rod].name} (power ${RODS[g.rod].power.toFixed(1)}, holds ${fmt(RODS[g.rod].maxKg)} kg)   ·   BAIT ${g.bait + 1}/40: ${BAITS[g.bait].name} (luck ×${BAITS[g.bait].luck.toFixed(2)})`,
    W / 2, 582, 21, '#ffffff', 'center', 900);
  text(ctx, '24 rods and 40 baits in the tackle box — the best bait is always your last catch. [Q/W] rod · [A/S] bait · [N] sleep to tomorrow',
    W / 2, 614, 19, '#ffd23f', 'center');
  statFooter(ctx, g);
}

function codexScreen(ctx, g) {
  header(ctx, '96 SPECIES · 288 FORMS', `seen ${g.seen.size}/96 · juvenile / adult / leviathan-form · [Esc] pond`);
  SPECIES.forEach((s, i) => {
    const x = 16 + (i % 12) * 104, y = 100 + Math.floor(i / 12) * 68;
    const seen = g.seen.has(i);
    panel(ctx, x, y, 98, 62, seen ? 'rgba(10,58,80,.95)' : 'rgba(10,34,48,.8)', seen ? '#2fa8c9' : '#1d4a5e');
    drawFish(ctx, x + 49, y + 22, 62, s.hue, { pattern: s.pattern, predator: s.predator, alpha: seen ? 1 : 0.3 });
    text(ctx, seen ? s.name : '???', x + 49, y + 46, 12.5, '#ffffff', 'center', 800);
    text(ctx, `${s.forms[0].kg}→${s.forms[2].kg} kg`, x + 49, y + 58, 11, '#9fd8ea', 'center');
  });
  panel(ctx, 16, 646, 1248, 38, '#4a0d16', '#ff5d5d');
  text(ctx, '9 LEVIATHANS: ' + LEVIATHANS.slice(0, 5).map(l => `${l.name} ${l.kg} kg`).join(' · '), W / 2, 658, 15, '#ffd9d9', 'center', 900);
  text(ctx, LEVIATHANS.slice(5).map(l => `${l.name} ${l.kg} kg`).join(' · ') + ' — rung 5 of every ladder', W / 2, 676, 15, '#ffb3b3', 'center', 900);
}

function ledgerScreen(ctx, g) {
  header(ctx, 'THE LEDGER — banked, fed, escaped', `${COUNTS.quests} quests · day ${g.day}/7 · goal ${fmt(g.goal)}c · [Esc] pond`);
  const stats = [
    ['COINS', fmt(g.coins) + 'c'], ['EARNED', fmt(g.earned) + 'c'], ['BANKED', g.banked],
    ['FED UP', g.fedUp], ['ESCAPED', g.escaped], ['BEST FISH', g.bestKg + ' kg'],
    ['SPECIES SEEN', `${g.seen.size}/96`], ['QUESTS DONE', `${g.questDone.size}/48`],
  ];
  stats.forEach(([k, v], i) => {
    const x = 20 + (i % 4) * 196, y = 104 + Math.floor(i / 4) * 84;
    panel(ctx, x, y, 184, 72, 'rgba(8,44,62,.95)', '#2fa8c9');
    text(ctx, k, x + 92, y + 20, 15, '#9fd8ea', 'center');
    text(ctx, String(v), x + 92, y + 48, 27, '#ffffff', 'center', 900);
  });
  panel(ctx, 20, 284, 780, 348, 'rgba(6,34,46,.95)', '#ffd23f');
  text(ctx, 'LADDER LOG — every fork, remembered', 44, 310, 21, '#ffd23f', 'left', 900);
  g.log.slice(0, 7).forEach((e, i) =>
    text(ctx, `Day ${e.day}  ${e.text}`, 44, 342 + i * 27, 17.5, i === 0 ? '#ffffff' : '#cfeef7'));
  text(ctx, 'THE LADDER: rung 1 ×1 esc 0% → rung 2 ×3 esc 15% → rung 3 ×9 esc 25%', 44, 552, 17, '#ffd23f', 'left', 900);
  text(ctx, 'rung 4 ×27 esc 38% → rung 5 LEVIATHAN esc 52% · tears free = 0c', 44, 584, 17, '#ffb03a', 'left', 900);
  panel(ctx, 820, 104, 440, 528, 'rgba(6,34,46,.95)', '#7CFC9A');
  text(ctx, 'QUESTS — next 12 of 48', 844, 130, 21, '#7CFC9A', 'left', 900);
  QUESTS.filter(q => !g.questDone.has(q.id)).slice(0, 12).forEach((q, i) => {
    text(ctx, `${q.id + 1}. ${q.title}`, 844, 164 + i * 36, 17.5, '#ffffff');
    text(ctx, `+${fmt(q.reward)}c`, 1236, 164 + i * 36, 17.5, '#ffd23f', 'right', 900);
  });
  text(ctx, `${g.questDone.size} done · ${48 - g.questDone.size} to go`, 844, 606, 17, '#9fd8ea');
  statFooter(ctx, g);
}

export function render(ctx, g) {
  if (g.screen === 'map') mapScreen(ctx, g);
  else if (g.screen === 'codex') codexScreen(ctx, g);
  else if (g.screen === 'ledger') ledgerScreen(ctx, g);
  else pond(ctx, g);
}
