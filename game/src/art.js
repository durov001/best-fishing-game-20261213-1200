// GROWPOND art — layered code-drawn illustration, paper-ephemera palette.
// Sky gradient -> far hills -> tree line -> water -> subject -> foreground.

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

export function drawScene(ctx, W, H, water, t, opts = {}) {
  const horizon = H * 0.42;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, water.sky[0]);
  sky.addColorStop(1, water.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 2);
  // sun / moon glow
  const sx = W * 0.78, sy = H * 0.16;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  glow.addColorStop(0, 'rgba(255,244,200,0.95)');
  glow.addColorStop(0.25, 'rgba(255,230,160,0.45)');
  glow.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 6.29); ctx.fill();
  // far hills
  ctx.fillStyle = shade(water.deep, 46);
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, horizon - 46 - 34 * Math.sin(x * 0.004 + 1.2) - 18 * Math.sin(x * 0.011));
  }
  ctx.lineTo(W, horizon); ctx.closePath(); ctx.fill();
  // tree line silhouettes
  ctx.fillStyle = shade(water.deep, 18);
  for (let i = 0; i < 26; i++) {
    const x = (i / 25) * W + Math.sin(i * 7.3) * 14;
    const h = 44 + 30 * Math.abs(Math.sin(i * 3.1));
    pine(ctx, x, horizon + 4, h);
  }
  // water
  const wat = ctx.createLinearGradient(0, horizon, 0, H);
  wat.addColorStop(0, water.mid);
  wat.addColorStop(0.35, shade(water.mid, -22));
  wat.addColorStop(1, water.deep);
  ctx.fillStyle = wat;
  ctx.fillRect(0, horizon, W, H - horizon);
  // sun path on water
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(sx - 26, horizon);
  ctx.lineTo(sx + 26, horizon);
  ctx.lineTo(sx + 110, H);
  ctx.lineTo(sx - 110, H);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // ripple lines
  ctx.strokeStyle = water.foam;
  for (let i = 0; i < 46; i++) {
    const y = horizon + 14 + ((i * 53) % (H - horizon - 30));
    const x = ((i * 197 + Math.sin(t * 0.7 + i) * 9) % W + W) % W;
    const len = 26 + (i % 5) * 17;
    ctx.globalAlpha = 0.1 + 0.16 * ((i * 7) % 10) / 10;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // lily pads + flowers
  for (let i = 0; i < 9; i++) {
    const x = 70 + ((i * 149) % (W - 140));
    const y = horizon + 70 + ((i * 83) % (H - horizon - 130));
    lilyPad(ctx, x, y, 20 + (i % 3) * 7, i % 3 === 0);
  }
  // foreground reeds
  reeds(ctx, 26, H, 1, t);
  reeds(ctx, W - 30, H, -1, t + 2);
  if (opts.vignette !== false) {
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, 'rgba(10,16,24,0)');
    v.addColorStop(1, 'rgba(10,16,24,0.34)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }
}

function pine(ctx, x, baseY, h) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.lineTo(x - h * 0.3, baseY);
  ctx.lineTo(x + h * 0.3, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 2, baseY - 4, 4, 8);
}

function lilyPad(ctx, x, y, r, flower) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.42);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.arc(3, 5, r, 0, 6.29); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
  g.addColorStop(0, '#5da860');
  g.addColorStop(1, '#2e6b3e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, 0.5, 5.9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (flower) {
    ctx.fillStyle = '#f2a7c3';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 6, y - 4 + Math.sin(a) * 3, 6, 3.4, a, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = '#f7d154';
    ctx.beginPath(); ctx.arc(x, y - 4, 3.4, 0, 6.29); ctx.fill();
  }
}

function reeds(ctx, x, baseY, dir, t) {
  ctx.strokeStyle = '#2e5a3a';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const rx = x + dir * i * 9;
    const h = 92 + (i % 4) * 26;
    const sway = Math.sin(t * 1.3 + i * 1.7) * 6;
    ctx.lineWidth = 4.5 - (i % 3);
    ctx.beginPath();
    ctx.moveTo(rx, baseY);
    ctx.quadraticCurveTo(rx + sway * 0.4, baseY - h * 0.6, rx + sway, baseY - h);
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = '#7a4a2a';
      ctx.beginPath();
      ctx.ellipse(rx + sway, baseY - h - 12, 4.5, 15, sway * 0.02, 0, 6.29);
      ctx.fill();
    }
  }
}

// The angler on the jetty, rod bent by `bend` (0..1).
export function drawAngler(ctx, x, y, scale, bend, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // jetty planks
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(-96, 0, 150, 12);
  ctx.fillStyle = '#7d5836';
  for (let i = 0; i < 6; i++) ctx.fillRect(-96 + i * 25, 0, 22, 12);
  ctx.fillStyle = '#54382';
  ctx.fillStyle = '#543822';
  ctx.fillRect(-84, 12, 12, 66);
  ctx.fillRect(30, 12, 12, 66);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(-8, 3, 40, 6, 0, 0, 6.29); ctx.fill();
  // legs + boots
  ctx.fillStyle = '#3a4a5a';
  ctx.fillRect(-22, -52, 15, 52);
  ctx.fillRect(-2, -52, 15, 52);
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-25, -8, 20, 8);
  ctx.fillRect(-4, -8, 20, 8);
  // coat (curved silhouette, gradient)
  const coat = ctx.createLinearGradient(-34, -130, 30, -40);
  coat.addColorStop(0, '#c86a2e');
  coat.addColorStop(1, '#9a4a1e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -44);
  ctx.quadraticCurveTo(-38, -96, -24, -124);
  ctx.quadraticCurveTo(0, -138, 24, -124);
  ctx.quadraticCurveTo(36, -92, 28, -44);
  ctx.quadraticCurveTo(0, -36, -30, -44);
  ctx.closePath(); ctx.fill();
  // scarf
  ctx.fillStyle = '#b83a3a';
  ctx.beginPath();
  ctx.ellipse(0, -126, 17, 8, 0, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -122);
  ctx.quadraticCurveTo(-30 + Math.sin(t * 2.2) * 4, -100, -24, -82);
  ctx.lineTo(-10, -86);
  ctx.quadraticCurveTo(-12, -104, -6, -120);
  ctx.closePath(); ctx.fill();
  // head + hat + beard
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(2, -142, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.moveTo(-8, -134);
  ctx.quadraticCurveTo(4, -112, 16, -134);
  ctx.quadraticCurveTo(4, -126, -8, -134);
  ctx.fill();
  ctx.fillStyle = '#5a6b3a';
  ctx.beginPath(); ctx.ellipse(2, -156, 27, 7, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-15, -156);
  ctx.quadraticCurveTo(-13, -178, 2, -180);
  ctx.quadraticCurveTo(18, -178, 19, -156);
  ctx.closePath(); ctx.fill();
  // arms to rod handle
  ctx.strokeStyle = '#a85a28';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, -112); ctx.quadraticCurveTo(44, -104, 58, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -98); ctx.quadraticCurveTo(38, -92, 50, -80); ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(58, -88, 7, 0, 6.29); ctx.fill();
  // rod, bent
  const tipX = 58 + 196 - bend * 66;
  const tipY = -88 - 148 + bend * 74;
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(46, -78);
  ctx.quadraticCurveTo(58 + 110, -88 - 128 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(46, -78);
  ctx.quadraticCurveTo(58 + 110, -88 - 128 + bend * 30, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c8a13a';
  ctx.beginPath(); ctx.arc(66, -76, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.beginPath(); ctx.arc(66, -76, 4, 0, 6.29); ctx.fill();
  ctx.restore();
  return { tipX: x + tipX * scale, tipY: y + tipY * scale };
}

// A fish, curved silhouette with gradient, scales, fins. angle in radians.
export function drawFish(ctx, x, y, len, color, angle, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const h = len * 0.34;
  // tail
  ctx.fillStyle = shade(color, -34);
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -h * 0.85, -len * 0.62, -h * 0.2);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.62, h * 0.2);
  ctx.quadraticCurveTo(-len * 0.66, h * 0.85, -len * 0.42, 0);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, shade(color, 44));
  g.addColorStop(0.45, color);
  g.addColorStop(1, shade(color, -52));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.18, -h, len * 0.22, -h * 0.72);
  ctx.quadraticCurveTo(len * 0.5, -h * 0.3, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.5, h * 0.34, len * 0.2, h * 0.74);
  ctx.quadraticCurveTo(-len * 0.2, h, -len * 0.46, 0);
  ctx.closePath(); ctx.fill();
  // belly light
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.42, len * 0.34, h * 0.34, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
  // scales arcs
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(1.4, len * 0.008);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      ctx.arc(-len * 0.28 + i * len * 0.13, -h * 0.4 + j * h * 0.4, len * 0.055, -0.6, 2.2);
      ctx.stroke();
    }
  }
  // dorsal + pectoral fins
  ctx.fillStyle = shade(color, -22);
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.82);
  ctx.quadraticCurveTo(len * 0.04, -h * 1.35, len * 0.18, -h * 0.66);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.72, -len * 0.12, -h * 0.82);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.3);
  ctx.quadraticCurveTo(len * 0.02, h * 0.95, -len * 0.08, h * 0.88);
  ctx.quadraticCurveTo(len * 0.04, h * 0.5, len * 0.16, h * 0.3);
  ctx.fill();
  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,40,0.4)';
  ctx.lineWidth = Math.max(2, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.62, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.22, len * 0.045, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#16222e';
  ctx.beginPath(); ctx.arc(len * 0.395, -h * 0.22, len * 0.026, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.beginPath();
  ctx.arc(len * 0.47, h * 0.12, len * 0.05, 0.4, 2.4);
  ctx.stroke();
  if (opts.crown) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    const cx = len * 0.3, cy = -h * 0.95;
    ctx.moveTo(cx - 16, cy);
    ctx.lineTo(cx - 16, cy - 16); ctx.lineTo(cx - 6, cy - 6);
    ctx.lineTo(cx, cy - 20); ctx.lineTo(cx + 6, cy - 6);
    ctx.lineTo(cx + 16, cy - 16); ctx.lineTo(cx + 16, cy);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawSplash(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(240,250,255,0.9)';
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = 0.75 - i * 0.2;
    ctx.lineWidth = 3 - i * 0.7;
    ctx.beginPath();
    ctx.ellipse(0, 0, (34 + i * 30 + Math.sin(t * 6 + i) * 4) * scale, (9 + i * 8) * scale, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#eaf6ff';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI - Math.PI;
    const d = (26 + ((i * 37) % 46)) * scale;
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d * 0.72 - ((i * 23) % 30) * scale;
    ctx.beginPath();
    ctx.arc(dx, dy, (2 + (i % 3)) * scale, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = '#d83a3a';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-1.5, -20, 3, 12);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(0, -22, 4, 0, 6.29); ctx.fill();
  ctx.restore();
}
