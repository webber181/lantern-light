// The storm outside: dusk sky, drifting clouds, lightning, the sea, Gull Rock, the fishing boat
// and the rain, painted into any window rectangle (the glazing, the side window, the inset view).
import { BOAT_SECONDS } from './config.js';
import { hash01 } from './rng.js';
import { ellipse, lin, line, poly, rad } from './paint.js';

export function makeClouds(rng) {
  const out = [];
  for (let i = 0; i < 26; i++) out.push({ x: rng(), y: rng() * 0.55, r: 0.06 + rng() * 0.1, k: rng() });
  return out;
}

/** Boat progress 0..1 toward the rocks, and how far it has turned away once the lamp is lit. */
export function boatState(s) {
  const p = Math.min(1, s.time / BOAT_SECONDS);
  const away = s.f.lit ? Math.min(1, (s.anim - (s.litAnim ?? s.anim)) / 6) : 0;
  return { p, away };
}

function drawBoat(ctx, x, y, sc, t, dir, away) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.7) * 2 * sc);
  ctx.rotate(Math.sin(t * 1.3) * 0.08);
  ctx.scale(sc * dir, sc);
  poly(ctx, [-26, -4, 26, -4, 18, 8, -20, 8], '#0d0d14');
  poly(ctx, [-6, -4, -6, -16, 10, -16, 12, -4], '#15161f');
  line(ctx, -14, -4, -14, -38, '#0d0d14', 2);
  line(ctx, -14, -36, 14, -8, 'rgba(20,20,30,0.8)', 1);
  ctx.fillStyle = '#ffd86a';
  ctx.fillRect(-2, -13, 4, 4);
  ctx.fillRect(4, -13, 4, 4);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ellipse(ctx, x + 2 * sc * dir, y - 11 * sc, 14 * sc, 10 * sc, rad(ctx, x + 2 * sc * dir, y - 11 * sc, 14 * sc, ['rgba(255,210,110,0.7)', 'rgba(255,180,60,0)']));
  ellipse(ctx, x - 14 * sc * dir, y - 38 * sc, 6 * sc, 6 * sc, rad(ctx, x - 14 * sc * dir, y - 38 * sc, 6 * sc, [away ? 'rgba(90,255,140,0.9)' : 'rgba(255,70,60,0.9)', 'rgba(255,60,60,0)']));
  ctx.restore();
  if (away) {
    ctx.beginPath();
    ctx.moveTo(x - 20 * sc * dir, y + 6 * sc);
    ctx.quadraticCurveTo(x - 60 * sc * dir, y + 12 * sc, x - 120 * sc * dir, y + 2 * sc);
    ctx.strokeStyle = `rgba(220,235,240,${0.6 * away})`;
    ctx.lineWidth = 2 * sc;
    ctx.stroke();
  }
}

function drawRock(ctx, x, y, sc, t) {
  poly(ctx, [x - 60 * sc, y + 6 * sc, x - 34 * sc, y - 20 * sc, x - 10 * sc, y - 34 * sc, x + 12 * sc, y - 18 * sc,
    x + 30 * sc, y - 26 * sc, x + 60 * sc, y + 6 * sc], '#07090f');
  poly(ctx, [x - 34 * sc, y - 20 * sc, x - 10 * sc, y - 34 * sc, x - 4 * sc, y - 22 * sc], 'rgba(120,130,150,0.35)');
  for (let i = 0; i < 3; i++) {
    const a = (Math.sin(t * 2 + i * 2.1) + 1) / 2;
    ellipse(ctx, x + (i - 1) * 34 * sc, y + 4 * sc, (20 + a * 16) * sc, (3 + a * 4) * sc, `rgba(230,240,245,${0.35 + a * 0.4})`);
  }
  for (let i = 0; i < 3; i++) line(ctx, x - 16 * sc + i * 8 * sc, y - 30 * sc, x - 12 * sc + i * 8 * sc, y - 33 * sc, '#e8e8e0', 1.5 * sc);
}

/**
 * The storm seen through window rectangle r. `zoom` scales boat and rock (1 for the glazing).
 * `boat` false hides boat and rock (the side window looks the other way).
 */
export function drawOutside(ctx, r, s, clouds, zoom = 1, boat = true) {
  const t = s.anim, hz = r.y + r.h * 0.7;
  const lit = s.f.lit;
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = lin(ctx, 0, r.y, 0, hz, ['#120f2c', '#2b2050', '#5a3462', '#b4583e', '#e98c4c']);
  ctx.fillRect(r.x, r.y, r.w, hz - r.y);
  for (const c of clouds) {
    const cx = r.x + (((c.x + t * 0.004 * (0.5 + c.k)) % 1.2) - 0.1) * r.w;
    const cy = r.y + c.y * r.h, cr = c.r * r.w * (zoom > 1 ? 0.8 : 1.2);
    ellipse(ctx, cx, cy, cr * 1.8, cr * 0.6, rad(ctx, cx, cy + cr * 0.3, cr * 1.6, [`rgba(${40 + c.k * 30},${30 + c.k * 20},${60 + c.k * 30},0.95)`, 'rgba(24,18,44,0)']));
  }
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(220,225,255,${s.flash * 0.55})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  // sea, with rows of moving swell and a band of sea mist on the horizon
  ctx.fillStyle = lin(ctx, 0, hz, 0, r.y + r.h, ['#2d3a52', '#14202e', '#081018']);
  ctx.fillRect(r.x, hz, r.w, r.y + r.h - hz);
  for (let row = 0; row < 9; row++) {
    const yy = hz + 4 + row * row * 1.6 * zoom, len = (8 + row * 4) * zoom;
    for (let i = 0; i < 14; i++) {
      const xx = r.x + ((hash01(row * 31 + i) * r.w + t * (10 + row * 4)) % r.w);
      line(ctx, xx, yy, xx + len, yy, `rgba(150,180,200,${0.12 + row * 0.03})`, 1 + row * 0.15);
    }
  }
  const { p, away } = boatState(s);
  ctx.fillStyle = lin(ctx, 0, hz - 26 * zoom, 0, hz + 14 * zoom, ['rgba(190,160,190,0)', 'rgba(200,170,190,0.22)', 'rgba(150,150,180,0)']);
  ctx.fillRect(r.x, hz - 26 * zoom, r.w, 40 * zoom);
  if (boat) {
    const big = zoom > 1.5, from = big ? 0.92 : 0.95, to = big ? 0.44 : 0.82;
    drawRock(ctx, r.x + r.w * (big ? 0.3 : 0.78), hz + 6 * zoom, zoom * 0.9, t);
    const bx = r.x + r.w * (from + (to - from) * p - 0.03 * away), by = hz + (4 + p * 10 - away * 5) * zoom;
    drawBoat(ctx, bx, by, zoom * (0.7 + p * 0.5 - away * 0.15), t, away > 0.25 ? 1 : -1, away);
  }
  if (lit) {
    // the beam sweeping over the water
    const sweep = (Math.sin(t * 0.9) + 1) / 2;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rad(ctx, r.x + r.w * sweep, hz + r.h * 0.1, r.w * 0.5, ['rgba(255,220,140,0.45)', 'rgba(255,200,120,0)']);
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
  }
  // rain outside: a fine far layer and a heavier near one
  for (let i = 0; i < 110 * zoom; i++) {
    const near = i % 3 === 0, sp = near ? 900 : 520;
    const rx = r.x + ((hash01(i) * r.w + t * sp * 0.3) % r.w);
    const ry = r.y + ((hash01(i + 999) * r.h + t * sp) % r.h);
    line(ctx, rx, ry, rx - (near ? 6 : 3), ry + (near ? 20 : 10), `rgba(190,205,235,${near ? 0.38 : 0.2})`, near ? 1.2 : 0.8);
  }
  ctx.restore();
}

/** Rain on the glass itself: droplets that slide and streaks, over the window rectangle. */
export function drawGlassRain(ctx, r, t, n) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  for (let i = 0; i < n; i++) {
    const x = r.x + hash01(i * 7 + 3) * r.w;
    const sp = 6 + hash01(i * 5) * 40;
    const y = r.y + ((hash01(i * 11) * r.h + t * sp) % r.h);
    const d = 1.5 + hash01(i * 13) * 2.5;
    ellipse(ctx, x, y, d, d * 1.3, 'rgba(200,215,240,0.28)');
    ellipse(ctx, x - d * 0.3, y - d * 0.4, d * 0.4, d * 0.4, 'rgba(255,255,255,0.55)');
    if (sp > 34) line(ctx, x, y - d, x, y - d - sp * 0.9, 'rgba(200,215,240,0.16)', d * 0.7);
  }
  ctx.fillStyle = 'rgba(120,140,190,0.08)';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // glass sheen: two faint diagonal reflections and misting along the sill
  for (const k of [0.18, 0.62]) {
    const x = r.x + r.w * k;
    poly(ctx, [x, r.y, x + r.w * 0.08, r.y, x - r.w * 0.06, r.y + r.h, x - r.w * 0.12, r.y + r.h], 'rgba(200,215,255,0.05)');
  }
  ctx.fillStyle = lin(ctx, 0, r.y + r.h * 0.8, 0, r.y + r.h, ['rgba(170,180,210,0)', 'rgba(170,180,210,0.16)']);
  ctx.fillRect(r.x, r.y + r.h * 0.8, r.w, r.h * 0.2);
  ctx.restore();
}
