// GROWPOND render — cover is a poster: stat bar, thesis banner, tutorial
// strip, BANK-vs-GROW payoff panel, labels on every entity, volume tiles.

import { SPECIES, FORMS, SPOTS, BAITS, RODS, QUESTS, WATERS, COUNTS, SEASON_GOAL } from './data.js';
import { multiplier, spot, bait, rod, waterOf, fishValue, questProgress } from './state.js';
import { drawScene, drawAngler, drawFish, drawSplash, drawBobber, shade } from './art.js';

export const W = 1280;
export const H = 720;
const INK = '#16222e';
const CREAM = '#f7efdb';
const GOLD = '#f2c14e';
const NAVY = 'rgba(16,28,42,0.92)';

export function panel(ctx, x, y, w, h, fill = NAVY, stroke = 'rgba(242,193,78,0.55)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill(); ctx.stroke();
}

export function text(ctx, str, x, y, size, color = '#fff', align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function label(ctx, str, x, y, color = GOLD) {
  ctx.font = "800 15px Georgia, serif";
  const w = ctx.measureText(str).width + 22;
  panel(ctx, x - w / 2, y - 14, w, 28, 'rgba(16,28,42,0.88)');
  text(ctx, str, x, y + 1, 15, color, 'center');
}

function statBar(ctx, s) {
  panel(ctx, 14, 12, W - 28, 52);
  text(ctx, 'GROWPOND', 32, 39, 27, GOLD);
  const items = [
    [`DAY ${s.day}/7`, 262], [`CASTS ${s.castsLeft}/12`, 372],
    [`${s.coins.toLocaleString()}c`, 492], [`EARNED ${s.earnedTotal.toLocaleString()}/${SEASON_GOAL.toLocaleString()}c`, 700],
    [`x${multiplier(s)}`, 900],
  ];
  for (const [str, x] of items) text(ctx, str, x, 39, 19, '#fff', 'center');
  text(ctx, 'MAP [M]  CODEX [C]  LEDGER [L]  SHOP [S]', W - 32, 39, 15.5, '#bcd4e8', 'right');
}

function thesisBanner(ctx, s) {
  panel(ctx, 300, 76, 680, 74, 'rgba(247,239,219,0.96)', GOLD);
  text(ctx, 'LET IT GO AND IT GROWS', W / 2, 102, 34, INK, 'center', 900);
  text(ctx, 'released fish return tomorrow twice the fish — banking pays x' + multiplier(s) + ' and resets it',
    W / 2, 132, 16.5, '#5a4a2a', 'center', 700);
}

function tutorialStrip(ctx) {
  panel(ctx, 150, 158, 980, 34, 'rgba(16,28,42,0.88)');
  text(ctx, 'HOW TO PLAY   1 CAST to the rings   2 HOOK when it dips   3 REEL — ease off when it sings   4 BANK IT or LET IT GROW',
    W / 2, 176, 16.5, '#ffe9a8', 'center');
}

function volumeTiles(ctx) {
  const tiles = [
    [COUNTS.species, 'SPECIES'], [COUNTS.forms, 'SIZE FORMS'], [COUNTS.spots, 'SPOTS'],
    [COUNTS.baits, 'BAITS'], [COUNTS.rods, 'RODS'], [COUNTS.quests, 'QUESTS'],
    [COUNTS.waters, 'WATERS'], [COUNTS.days, 'DAYS'], [COUNTS.casts, 'CASTS A DAY'],
  ];
  const tw = (W - 28 - (tiles.length - 1) * 8) / tiles.length;
  tiles.forEach(([n, name], i) => {
    const x = 14 + i * (tw + 8);
    panel(ctx, x, H - 62, tw, 48);
    text(ctx, String(n), x + tw / 2, H - 46, 24, GOLD, 'center', 900);
    text(ctx, name, x + tw / 2, H - 24, 12.5, '#bcd4e8', 'center');
  });
}

function controlsLine(ctx, str) {
  text(ctx, str, W / 2, H - 76, 15, 'rgba(255,255,255,0.92)', 'center');
}

// The fork panel: both numbers, always visible once a fish is on.
function forkPanel(ctx, s, fish) {
  const x = W - 356, y = 204;
  panel(ctx, x, y, 342, 196);
  text(ctx, 'THE FORK — EVERY CATCH', x + 171, y + 24, 17, GOLD, 'center');
  const bank = fishValue(fish) * multiplier(s);
  panel(ctx, x + 14, y + 44, 314, 62, 'rgba(46,107,62,0.92)', '#8ad8a8');
  text(ctx, `BANK IT  [B]   ${bank.toLocaleString()}c`, x + 171, y + 68, 24, '#fff', 'center', 900);
  text(ctx, `pays x${multiplier(s)} now · multiplier resets to x1`, x + 171, y + 94, 14.5, '#d8f0dc', 'center', 700);
  panel(ctx, x + 14, y + 116, 314, 62, 'rgba(122,74,30,0.95)', GOLD);
  const nextMult = Math.min(8, multiplier(s) * 2);
  text(ctx, `LET IT GROW  [G]   ${(fish.kg * 2).toFixed(1)} kg`, x + 171, y + 140, 24, '#fff', 'center', 900);
  text(ctx, `returns tomorrow twice the fish · multiplier x${nextMult}`, x + 171, y + 166, 14.5, '#ffe9a8', 'center', 700);
}

function tensionMeter(ctx, s, fight) {
  const x = 400, y = 548, w = 420;
  panel(ctx, x - 14, y - 40, w + 28, 92);
  text(ctx, 'LINE TENSION', x, y - 20, 16, GOLD);
  text(ctx, `${Math.round(fight.tension)} / 100 — snaps at 100`, x + w, y - 20, 16, '#fff', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y - 6, w, 20, 10); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#5da860'); grad.addColorStop(0.65, GOLD); grad.addColorStop(1, '#d83a3a');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y - 6, Math.min(w, w * fight.tension / 100), 20, 10); ctx.fill();
  text(ctx, `DISTANCE ${Math.max(0, Math.round(fight.distance))} m`, x, y + 30, 16, '#bcd4e8');
  text(ctx, fight.tension > 74 ? 'EASE OFF — THE LINE IS SINGING!' : 'HOLD [SPACE] TO REEL',
    x + w, y + 30, 16, fight.tension > 74 ? '#ff9a8a' : '#8ad8a8', 'right');
}

export function drawPond(ctx, s, view) {
  const water = waterOf(s);
  drawScene(ctx, W, H, water, view.t);
  const bend = view.fight ? Math.min(1, view.fight.tension / 100) : 0.12;
  const { tipX, tipY } = drawAngler(ctx, 196, 512, 1.06, bend, view.t);
  label(ctx, `${spot(s).name.toUpperCase()} · ${water.name} · DEPTH ${spot(s).depth}`, 196, 560, '#bcd4e8');
  label(ctx, `YOU · ${rod(s).name.toUpperCase()} · STR ${rod(s).strength}`, 196, 600);

  // cast rings (only while choosing a cast)
  if (s.phase === 'idle' || s.phase === 'waiting' || s.phase === 'bite') {
    for (let i = 0; i < 3; i++) {
      const rx = 560 + i * 190, ry = 500 + (i % 2) * 44;
      ctx.strokeStyle = 'rgba(255,233,168,0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(rx, ry, 52, 15, 0, 0, 6.29); ctx.stroke();
      label(ctx, ['SHALLOW', 'DEEP', 'LEGEND'][i], rx, ry + 34, '#ffe9a8');
    }
  }

  const fish = view.fight?.fish || s.current;
  if (fish && (s.phase === 'fight' || s.phase === 'choice')) {
    const fx = 700, fy = 392;
    const len = Math.min(430, 190 + fish.kg * 30);
    drawSplash(ctx, fx, fy + 66, 1.5, view.t);
    drawFish(ctx, fx, fy, len, fish.color, -0.42, { crown: fish.form.id === 'legend' });
    // line from rod tip to fish mouth
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + fx) / 2, Math.min(tipY, fy) - 60, fx + len * 0.42, fy - 30);
    ctx.stroke();
    const name = fish.legendName ? `${fish.legendName.toUpperCase()} — ${fish.name.toUpperCase()}` : fish.name.toUpperCase();
    label(ctx, `${name} · ${fish.form.name} · ${fish.kg.toFixed(1)} kg · ${fishValue(fish)}c`, fx, fy - 128);
    if (fish.returning) label(ctx, `RELEASED ${fish.timesReleased}x — IT GREW!`, fx, fy - 164, '#8ad8a8');
    forkPanel(ctx, s, fish);
    if (view.fight) tensionMeter(ctx, s, view.fight);
  } else if (s.phase === 'waiting' || s.phase === 'bite') {
    const bx = view.bobberX || 750, by = view.bobberY || 500;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + bx) / 2, tipY + 30, bx, by - 18);
    ctx.stroke();
    drawBobber(ctx, bx, by, s.phase === 'bite' ? 9 : Math.sin(view.t * 3) * 3);
    if (s.phase === 'bite') label(ctx, 'IT DIPS — HOOK! [SPACE]', bx, by - 66, '#ff9a8a');
    else label(ctx, `${bait(s).name.toUpperCase()} IN THE WATER…`, bx, by - 56, '#bcd4e8');
  } else {
    // idle: a shadow fish cruising, released legends listed
    drawFish(ctx, 820 + Math.sin(view.t * 0.6) * 60, 560, 240, 'rgba(18,40,52,0.55)', 0.04);
    if (s.released.length) {
      panel(ctx, W - 356, 204, 342, 44 + s.released.length * 30);
      text(ctx, 'GROWING IN THE POND', W - 185, 228, 17, GOLD, 'center');
      s.released.slice(0, 5).forEach((r, i) => {
        text(ctx, `${r.name} — ${r.kg.toFixed(1)} kg, back day ${r.returnsDay}`,
          W - 185, 258 + i * 30, 15.5, '#fff', 'center', 700);
      });
    }
  }

  statBar(ctx, s);
  thesisBanner(ctx, s);
  tutorialStrip(ctx);
  panel(ctx, 14, 204, 300, 104);
  text(ctx, 'POND MULTIPLIER', 164, 228, 16, GOLD, 'center');
  [1, 2, 4, 8].forEach((m, i) => {
    const x = 44 + i * 68;
    panel(ctx, x, 246, 58, 40, m === multiplier(s) ? 'rgba(242,193,78,0.95)' : 'rgba(255,255,255,0.12)');
    text(ctx, 'x' + m, x + 29, 267, 22, m === multiplier(s) ? INK : '#bcd4e8', 'center', 900);
  });
  text(ctx, 'each release steps it up', 164, 300, 14, '#bcd4e8', 'center', 700);
  controlsLine(ctx, s.message);
  volumeTiles(ctx);
}

export function drawMap(ctx, s, view) {
  const water = WATERS[2];
  drawScene(ctx, W, H, water, view.t);
  ctx.fillStyle = 'rgba(10,18,30,0.45)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'YOUR POND, YOUR LEGENDS', W / 2, 58, 42, GOLD, 'center', 900);
  text(ctx, `SPOTS UNLOCK AS THE SEASON EARNS · EARNED ${s.earnedTotal.toLocaleString()}c · ${s.unlockedSpots.size} OF 12 OPEN`,
    W / 2, 98, 18, '#fff', 'center');
  // winding route connecting the spots
  ctx.strokeStyle = 'rgba(242,193,78,0.5)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  SPOTS.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 120 + col * 196 + (row ? 40 : 0);
    const y = 196 + row * 196 + Math.sin(i * 1.4) * 22;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  // spot tiles
  SPOTS.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 120 + col * 196 + (row ? 40 : 0);
    const y = 196 + row * 196 + Math.sin(i * 1.4) * 22;
    const unlocked = s.unlockedSpots.has(i) || s.earnedTotal >= sp.unlock;
    const here = i === s.spotIndex;
    const w = WATERS.find((ww) => ww.id === sp.water);
    panel(ctx, x - 82, y - 62, 164, 124,
      here ? 'rgba(242,193,78,0.96)' : unlocked ? NAVY : 'rgba(16,28,42,0.62)',
      here ? '#fff' : undefined);
    drawFish(ctx, x, y - 26, 92, unlocked ? SPECIES[i * 4 % 48].color : '#3a4a5a', 0);
    text(ctx, sp.name.toUpperCase(), x, y + 16, 15.5, here ? INK : '#fff', 'center', 900);
    text(ctx, `${w.name} · DEPTH ${sp.depth}`, x, y + 38, 13, here ? '#5a4a2a' : '#bcd4e8', 'center', 700);
    const growing = s.released.filter((r) => r.homeSpot === i);
    if (here) text(ctx, 'YOU ARE HERE', x, y + 56, 13, '#7a2a1e', 'center', 900);
    else if (!unlocked) text(ctx, `UNLOCKS AT ${sp.unlock.toLocaleString()}c EARNED`, x, y + 56, 12.5, '#ff9a8a', 'center');
    else if (growing.length) text(ctx, `${growing[0].name.toUpperCase()} GROWING HERE`, x, y + 56, 12.5, '#8ad8a8', 'center');
    else text(ctx, `[${i + 1}] SAIL HERE`, x, y + 56, 13, GOLD, 'center');
  });
  controlsLine(ctx, 'Click a spot or press 1–9, 0, -, = · [M] back to the pond · released fish grow where you let them go');
  volumeTiles(ctx);
}

export function drawCodex(ctx, s, view) {
  drawScene(ctx, W, H, WATERS[1], view.t);
  ctx.fillStyle = 'rgba(10,18,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `CODEX · ${COUNTS.species} SPECIES · ${COUNTS.forms} SIZE FORMS`, 40, 56, 40, GOLD, 'left', 900);
  text(ctx, `CAUGHT ${s.speciesCaught.size} OF ${COUNTS.species}`, W - 40, 56, 22, '#fff', 'right');
  const tabs = ['SPECIES 48', 'SPOTS 12', 'BAITS 24', 'RODS 16', 'QUESTS 36'];
  tabs.forEach((tab, i) => {
    const x = 40 + i * 218;
    panel(ctx, x, 88, 202, 44, i === 0 ? 'rgba(242,193,78,0.96)' : NAVY);
    text(ctx, tab, x + 101, 111, 19, i === 0 ? INK : '#fff', 'center', 900);
  });
  // species grid 8 x 2 (page 1 of 3 waters shown by selection)
  const page = view.codexPage || 0;
  const list = SPECIES.slice(page * 16, page * 16 + 16);
  list.forEach((sp, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 40 + col * 118, y = 150 + row * 168;
    const caught = s.speciesCaught.has(sp.name);
    panel(ctx, x, y, 108, 156, 'rgba(247,239,219,0.96)', 'rgba(90,74,42,0.6)');
    drawFish(ctx, x + 54, y + 48, 88, caught ? sp.color : '#9aa5a0', 0);
    text(ctx, sp.name.toUpperCase(), x + 54, y + 96, sp.name.length > 13 ? 10.5 : 12.5, INK, 'center', 900);
    text(ctx, `${sp.baseKg} kg · ${sp.baseCoins}c`, x + 54, y + 116, 13, '#5a4a2a', 'center', 700);
    text(ctx, caught ? 'IN THE LOG ✓' : 'NOT CAUGHT YET', x + 54, y + 136, 12, caught ? '#2e6b3e' : '#8a7a62', 'center');
  });
  // detail panel: the three forms of the selected species
  const sel = SPECIES[view.codexSel ?? 6];
  panel(ctx, 40, 500, W - 80, 118);
  text(ctx, sel.name.toUpperCase(), 70, 532, 26, GOLD, 'left', 900);
  FORMS.forEach((f, i) => {
    const x = 400 + i * 240;
    drawFish(ctx, x, 540, 100 + i * 30, sel.color, 0, { crown: i === 2 });
    text(ctx, `${f.name} · ${(sel.baseKg * f.weightMul).toFixed(1)} kg · ${Math.round(sel.baseCoins * f.valueMul)}c`,
      x, 592, 16, '#fff', 'center');
  });
  text(ctx, 'LET IT GO → RETURNS x2', W - 70, 532, 17, '#8ad8a8', 'right');
  controlsLine(ctx, '[←→] water page · click a species · [C] back to the pond');
  volumeTiles(ctx);
}

export function drawLedger(ctx, s, view) {
  drawScene(ctx, W, H, WATERS[0], view.t);
  ctx.fillStyle = 'rgba(10,18,30,0.55)';
  ctx.fillRect(0, 0, W, H);
  const today = s.log.filter((l) => l.day === s.day);
  const bankedToday = today.filter((l) => l.action === 'BANKED');
  text(ctx, `DAY ${s.day} LEDGER — WHAT THE DAY WAS WORTH`, W / 2, 56, 38, GOLD, 'center', 900);
  text(ctx, `EARNED TODAY ${s.earnedToday.toLocaleString()}c · SEASON ${s.earnedTotal.toLocaleString()} / ${SEASON_GOAL.toLocaleString()}c · MULTIPLIER x${multiplier(s)} HELD`,
    W / 2, 94, 19, '#fff', 'center');
  // left: today's catches
  panel(ctx, 40, 122, 560, 420, 'rgba(247,239,219,0.97)', 'rgba(90,74,42,0.6)');
  text(ctx, 'TODAY AT THE POND', 320, 150, 22, INK, 'center', 900);
  if (!today.length) text(ctx, 'No casts yet today. The pond is waiting.', 320, 210, 17, '#5a4a2a', 'center', 700);
  today.slice(-11).forEach((l, i) => {
    const y = 188 + i * 32;
    text(ctx, l.name, 70, y, 16.5, INK, 'left', 800);
    text(ctx, `${l.kg.toFixed(1)} kg`, 292, y, 15.5, '#5a4a2a', 'right', 700);
    if (l.action === 'BANKED') text(ctx, `BANKED +${l.coins.toLocaleString()}c (x${l.mult})`, 570, y, 16, '#2e6b3e', 'right', 900);
    else text(ctx, `RELEASED → ${l.returnsKg.toFixed(1)} kg tomorrow`, 570, y, 15.5, '#9a5a1e', 'right', 900);
  });
  // right: growing legends + quests
  panel(ctx, 632, 122, 608, 200);
  text(ctx, 'GROWING IN THE POND — BACK TOMORROW, TWICE THE FISH', 936, 150, 18, GOLD, 'center');
  if (!s.released.length) text(ctx, 'Nothing growing yet. Let one go.', 936, 200, 17, '#bcd4e8', 'center', 700);
  s.released.slice(0, 4).forEach((r, i) => {
    const y = 198 + i * 34;
    const sp = SPECIES.find((x) => x.name === r.species);
    drawFish(ctx, 700, y, 84, sp.color, 0, { crown: true });
    text(ctx, `${r.name} — ${r.species}`, 760, y, 17, '#fff', 'left', 800);
    text(ctx, `${r.kg.toFixed(1)} kg · day ${r.returnsDay}`, 1210, y, 17, '#8ad8a8', 'right');
  });
  panel(ctx, 632, 338, 608, 204);
  text(ctx, `QUESTS DONE ${s.questsDone.size} OF ${COUNTS.quests}`, 936, 366, 18, GOLD, 'center');
  QUESTS.map((q, i) => ({ q, i })).filter(({ i }) => !s.questsDone.has(i)).slice(0, 4).forEach(({ q }, i) => {
    const y = 402 + i * 34;
    text(ctx, q.name, 662, y, 16.5, '#fff', 'left', 700);
    text(ctx, `${Math.min(questProgress(s, q), q.target)} / ${q.target} · +${q.reward}c`, 1210, y, 16.5, GOLD, 'right');
  });
  controlsLine(ctx, bankedToday.length
    ? `[N] sleep — tomorrow the released ones return twice the fish · [L] back to the pond`
    : '[N] sleep to tomorrow · [L] back to the pond');
  volumeTiles(ctx);
}

export function drawShop(ctx, s, view) {
  drawScene(ctx, W, H, WATERS[0], view.t);
  ctx.fillStyle = 'rgba(10,18,30,0.6)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'THE TACKLE SHOP', W / 2, 54, 40, GOLD, 'center', 900);
  text(ctx, `PURSE ${s.coins.toLocaleString()}c · ROD ${rod(s).name.toUpperCase()} (STR ${rod(s).strength}) · BAIT ${bait(s).name.toUpperCase()} (LUCK x${bait(s).luck})`,
    W / 2, 92, 18, '#fff', 'center');
  text(ctx, 'RODS — strength holds bigger legends', 60, 132, 19, GOLD, 'left');
  RODS.forEach((r, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 40 + col * 152, y = 150 + row * 118;
    const owned = s.ownedRods.has(i), equipped = i === s.rodIndex;
    panel(ctx, x, y, 142, 106, equipped ? 'rgba(242,193,78,0.96)' : NAVY);
    text(ctx, r.name.toUpperCase(), x + 71, y + 26, 13.5, equipped ? INK : '#fff', 'center', 900);
    text(ctx, `STR ${r.strength}`, x + 71, y + 52, 17, equipped ? INK : GOLD, 'center', 900);
    text(ctx, owned ? (equipped ? 'IN HAND' : 'OWNED — EQUIP') : `${r.price.toLocaleString()}c`,
      x + 71, y + 80, 14, equipped ? '#7a2a1e' : owned ? '#8ad8a8' : '#bcd4e8', 'center');
  });
  text(ctx, 'BAITS — luck draws rarer, bigger fish', 60, 404, 19, GOLD, 'left');
  BAITS.forEach((b, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 40 + col * 152, y = 422 + row * 78;
    const owned = s.ownedBaits.has(i), equipped = i === s.baitIndex;
    panel(ctx, x, y, 142, 68, equipped ? 'rgba(242,193,78,0.96)' : NAVY);
    text(ctx, b.name.toUpperCase(), x + 71, y + 20, 12.5, equipped ? INK : '#fff', 'center', 900);
    text(ctx, `LUCK x${b.luck}`, x + 71, y + 40, 14, equipped ? INK : GOLD, 'center');
    text(ctx, owned ? (equipped ? 'ON THE HOOK' : 'OWNED') : `${b.price.toLocaleString()}c`,
      x + 71, y + 58, 12.5, equipped ? '#7a2a1e' : owned ? '#8ad8a8' : '#bcd4e8', 'center');
  });
  controlsLine(ctx, 'Click to buy / equip · [S] back to the pond · bank at x8 to afford the good rods');
  volumeTiles(ctx);
}

export function drawSeasonEnd(ctx, s, view) {
  drawScene(ctx, W, H, WATERS[2], view.t);
  ctx.fillStyle = 'rgba(10,18,30,0.5)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, s.won ? 'SEASON WON — THE POND PROVIDED' : 'SEASON OVER — THE POND REMEMBERS',
    W / 2, 120, 46, GOLD, 'center', 900);
  text(ctx, `EARNED ${s.earnedTotal.toLocaleString()}c OF ${SEASON_GOAL.toLocaleString()}c · ${s.stats.banked} BANKED · ${s.stats.released} RELEASED · BIGGEST ${s.stats.biggestKg.toFixed(1)} kg`,
    W / 2, 170, 21, '#fff', 'center');
  const grand = SPECIES[47];
  drawSplash(ctx, W / 2, 470, 2, view.t);
  drawFish(ctx, W / 2, 380, 460, grand.color, -0.3, { crown: true });
  label(ctx, 'THE GRANDFATHER · 9.6 kg · STILL GROWING', W / 2, 258);
  panel(ctx, W / 2 - 320, 520, 640, 92);
  text(ctx, s.won
    ? 'You let them go, they grew, and the pond paid you back.'
    : 'Bank later, grow longer — the multiplier is the money.',
    W / 2, 552, 20, '#ffe9a8', 'center', 800);
  text(ctx, '[R] fish a new season', W / 2, 588, 18, '#fff', 'center');
  volumeTiles(ctx);
}

export function draw(ctx, s, view) {
  if (s.screen === 'map') return drawMap(ctx, s, view);
  if (s.screen === 'codex') return drawCodex(ctx, s, view);
  if (s.screen === 'ledger') return drawLedger(ctx, s, view);
  if (s.screen === 'shop') return drawShop(ctx, s, view);
  if (s.screen === 'season-end') return drawSeasonEnd(ctx, s, view);
  return drawPond(ctx, s, view);
}
