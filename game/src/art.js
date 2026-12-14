// BAITLADDER art — curved, gradient fish. No flat boxes, no plain
// circles as final art: every fish is a bezier body with a soft
// shadow, layered fins, scale arcs and (for predators) teeth.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  if (stroke) { rr(ctx, x, y, w, h, 14); ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}

export function text(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function labelPill(ctx, s, x, y, accent) {
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(s).width + 26;
  panel(ctx, x - w / 2, y - 17, w, 34, 'rgba(6,26,38,.92)', accent);
  text(ctx, s, x, y + 1, 19, '#ffffff', 'center');
  return w;
}

// One fish, drawn facing LEFT with mouth at x-len/2. flip mirrors it.
// mouth: 0 closed .. 1 wide open (about to eat the fish below).
export function drawFish(ctx, x, y, len, hue, opts = {}) {
  const { flip = false, mouth = 0, pattern = 0, predator = false, alpha = 1, tilt = 0 } = opts;
  const h = len * 0.34;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha;

  // soft shadow under the body
  ctx.save();
  ctx.translate(6, h * 0.62); ctx.scale(1, 0.32);
  const sh = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.52);
  sh.addColorStop(0, 'rgba(0,20,30,.5)'); sh.addColorStop(1, 'rgba(0,20,30,0)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, len * 0.52, 0, 7); ctx.fill();
  ctx.restore();

  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bodyGrad.addColorStop(0, `hsl(${hue} 72% 62%)`);
  bodyGrad.addColorStop(0.45, `hsl(${hue} 78% 44%)`);
  bodyGrad.addColorStop(1, `hsl(${hue} 80% 26%)`);
  const finGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  finGrad.addColorStop(0, `hsl(${(hue + 40) % 360} 85% 58%)`);
  finGrad.addColorStop(1, `hsl(${(hue + 40) % 360} 85% 34%)`);

  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.30, -h * 0.62, len * 0.12, -h * 0.58, len * 0.36, -h * 0.20);
    ctx.bezierCurveTo(len * 0.44, -h * 0.06, len * 0.44, h * 0.06, len * 0.36, h * 0.20);
    ctx.bezierCurveTo(len * 0.12, h * 0.58, -len * 0.30, h * 0.62, -len / 2, 0);
    ctx.closePath();
  };

  // tail fin (forked, curved)
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(len * 0.34, 0);
  ctx.bezierCurveTo(len * 0.48, -h * 0.55, len * 0.56, -h * 0.72, len * 0.60, -h * 0.78);
  ctx.bezierCurveTo(len * 0.52, -h * 0.28, len * 0.52, h * 0.28, len * 0.60, h * 0.78);
  ctx.bezierCurveTo(len * 0.56, h * 0.72, len * 0.48, h * 0.55, len * 0.34, 0);
  ctx.closePath(); ctx.fill();

  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -h * 0.46);
  ctx.bezierCurveTo(len * 0.08, -h * 0.95, len * 0.26, -h * 0.88, len * 0.32, -h * 0.30);
  ctx.bezierCurveTo(len * 0.16, -h * 0.42, len * 0.04, -h * 0.44, -len * 0.05, -h * 0.46);
  ctx.closePath(); ctx.fill();

  body(); ctx.fillStyle = bodyGrad; ctx.fill();
  ctx.strokeStyle = `hsl(${hue} 70% 18%)`; ctx.lineWidth = Math.max(1.5, len * 0.008); ctx.stroke();

  // pattern, clipped to the body
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = `hsla(${(hue + 160) % 360} 85% 72% / .55)`;
  if (pattern === 1) for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.translate(-len * 0.32 + i * len * 0.13, 0); ctx.rotate(0.35);
    ctx.fillRect(-len * 0.025, -h * 0.6, len * 0.05, h * 1.2); ctx.restore();
  } else if (pattern === 2) for (let i = 0; i < 26; i++) {
    const px = -len * 0.4 + ((i * 37) % 80) / 100 * len;
    const py = -h * 0.4 + ((i * 53) % 80) / 100 * h;
    ctx.beginPath(); ctx.arc(px, py, len * 0.022, 0, 7); ctx.fill();
  } else if (pattern === 3) for (let i = 0; i < 4; i++) {
    ctx.fillRect(-len * 0.36 + i * len * 0.2, -h * 0.6, len * 0.09, h * 1.2);
  }
  // scale arcs
  ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = Math.max(1, len * 0.006);
  const cols = Math.max(4, Math.round(len / 34));
  for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < cols; cI++) {
    ctx.beginPath();
    ctx.arc(-len * 0.3 + cI * (len * 0.62 / cols), -h * 0.28 + rI * h * 0.28, len * 0.045, 0.2, 2.6);
    ctx.stroke();
  }
  // belly highlight
  const belly = ctx.createLinearGradient(0, 0, 0, h / 2);
  belly.addColorStop(0, 'rgba(255,255,255,0)'); belly.addColorStop(1, 'rgba(255,255,255,.35)');
  ctx.fillStyle = belly; ctx.fillRect(-len / 2, 0, len, h / 2);
  ctx.restore();

  // pectoral fin
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, h * 0.18);
  ctx.bezierCurveTo(-len * 0.02, h * 0.55, len * 0.06, h * 0.62, len * 0.10, h * 0.58);
  ctx.bezierCurveTo(len * 0.02, h * 0.30, -len * 0.06, h * 0.16, -len * 0.16, h * 0.18);
  ctx.closePath(); ctx.fill();

  // gill curve
  ctx.strokeStyle = `hsl(${hue} 65% 20%)`; ctx.lineWidth = Math.max(1.5, len * 0.01);
  ctx.beginPath();
  ctx.moveTo(-len * 0.24, -h * 0.38);
  ctx.bezierCurveTo(-len * 0.14, -h * 0.1, -len * 0.14, h * 0.1, -len * 0.24, h * 0.38);
  ctx.stroke();

  // open mouth: dark wedge + teeth, jaw dropped toward the prey
  if (mouth > 0.05) {
    const open = mouth * h * 0.52;
    ctx.fillStyle = '#5d1020';
    ctx.beginPath();
    ctx.moveTo(-len / 2, -open * 0.35);
    ctx.bezierCurveTo(-len * 0.34, -open * 0.5, -len * 0.30, 0, -len * 0.34, open * 0.55);
    ctx.bezierCurveTo(-len * 0.42, open * 0.4, -len * 0.48, open * 0.25, -len / 2, open * 0.2);
    ctx.closePath(); ctx.fill();
    if (predator) {
      ctx.fillStyle = '#fff8e6';
      const teeth = Math.max(4, Math.round(len / 42));
      for (let i = 0; i < teeth; i++) {
        const tx = -len / 2 + (i + 0.5) * (len * 0.17 / teeth);
        const th = h * 0.13 * (1 - i / (teeth + 2));
        ctx.beginPath(); ctx.moveTo(tx - len * 0.012, -open * 0.32); ctx.lineTo(tx + len * 0.012, -open * 0.32); ctx.lineTo(tx, -open * 0.32 + th); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(tx - len * 0.012, open * 0.5); ctx.lineTo(tx + len * 0.012, open * 0.5); ctx.lineTo(tx, open * 0.5 - th); ctx.closePath(); ctx.fill();
      }
    }
  } else {
    ctx.strokeStyle = `hsl(${hue} 65% 18%)`; ctx.lineWidth = Math.max(1.5, len * 0.009);
    ctx.beginPath(); ctx.moveTo(-len / 2, 0);
    ctx.bezierCurveTo(-len * 0.44, h * 0.08, -len * 0.40, h * 0.08, -len * 0.36, h * 0.04); ctx.stroke();
  }

  // eye
  const er = Math.max(2.5, len * 0.028);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-len * 0.34, -h * 0.16, er * 1.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#10202c'; ctx.beginPath(); ctx.arc(-len * 0.35, -h * 0.16, er, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-len * 0.36, -h * 0.20, er * 0.38, 0, 7); ctx.fill();

  ctx.restore();
}

export function drawScene(ctx, W, H, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.42);
  sky.addColorStop(0, '#7fd4f2'); sky.addColorStop(1, '#d8f4e8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.42);
  // sun with halo
  const sun = ctx.createRadialGradient(W * 0.88, 86, 6, W * 0.88, 86, 130);
  sun.addColorStop(0, 'rgba(255,236,160,.95)'); sun.addColorStop(0.25, 'rgba(255,220,110,.55)'); sun.addColorStop(1, 'rgba(255,220,110,0)');
  ctx.fillStyle = sun; ctx.fillRect(W * 0.88 - 140, -50, 280, 280);
  // layered hills
  for (const [base, amp, col] of [[0.40, 46, '#5da873'], [0.42, 30, '#3f8a5f']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H * base);
    for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, H * base - amp - Math.sin(x * 0.011 + base * 40) * 16, x + 80, H * base);
    ctx.lineTo(W, H * 0.44); ctx.lineTo(0, H * 0.44); ctx.closePath(); ctx.fill();
  }
  // water
  const water = ctx.createLinearGradient(0, H * 0.42, 0, H);
  water.addColorStop(0, '#2fa8c9'); water.addColorStop(0.35, '#17779e'); water.addColorStop(1, '#0a3d5c');
  ctx.fillStyle = water; ctx.fillRect(0, H * 0.42, W, H * 0.58);
  // light rays + surface sparkle
  ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#eaffff';
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 200 + Math.sin(t * 0.7 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x, H * 0.43); ctx.lineTo(x + 46, H * 0.43); ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = (i * 173) % W, y = H * 0.435 + (i % 4) * 7;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 4, x + 34, y); ctx.stroke();
  }
  // reeds at both edges
  ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const edgeX of [14, 34, 54, W - 18, W - 40, W - 62]) {
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(t * 1.3 + edgeX + i) * 6;
      ctx.beginPath(); ctx.moveTo(edgeX + i * 7, H * 0.52);
      ctx.quadraticCurveTo(edgeX + i * 7 + sway, H * 0.40, edgeX + i * 7 + sway * 1.6, H * 0.30 - i * 14);
      ctx.stroke();
    }
  }
  // bubbles
  ctx.strokeStyle = 'rgba(220,250,255,.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = (i * 211) % W, y = H * 0.5 + ((i * 97 + t * 22) % (H * 0.42));
    ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 4), 0, 7); ctx.stroke();
  }
}

export function drawDock(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,20,30,.35)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 34, w / 2, 12, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const px = x + i * (w / 6);
    const g = ctx.createLinearGradient(px, y, px, y + 22);
    g.addColorStop(0, '#a9713f'); g.addColorStop(1, '#7c4f27');
    ctx.fillStyle = g; rr(ctx, px + 2, y, w / 6 - 4, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,15,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + 16, y + 18, 14, 46); ctx.fillRect(x + w - 30, y + 18, 14, 46);
  ctx.restore();
}
