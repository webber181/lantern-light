// Small canvas painting helpers shared by the scene, lamp, character and HUD painters.
export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

export function rad(ctx, x, y, r, stops, r0 = 0) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

/** Horizontal brass shading across [x0, x1]. */
export const brass = (ctx, x0, x1) => lin(ctx, x0, 0, x1, 0, ['#5e3d14', '#c88f3a', '#ffe3a0', '#b07a2c', '#4a2f10']);

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, pts, fill, stroke, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function line(ctx, x0, y0, x1, y1, stroke, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/** Text with a soft dark halo so it reads over any part of the scene. */
export function haloText(ctx, text, x, y, fill, halo = 'rgba(0,0,0,0.75)', blur = 6) {
  ctx.save();
  ctx.shadowColor = halo;
  ctx.shadowBlur = blur;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A gear wheel outline centred on x, y. */
export function gear(ctx, x, y, r, teeth, angle, fill) {
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = angle + (i / (teeth * 2)) * Math.PI * 2;
    const rr2 = i % 2 ? r : r * 0.8;
    const a2 = a + Math.PI / (teeth * 2);
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
    ctx.lineTo(x + Math.cos(a2) * rr2, y + Math.sin(a2) * rr2);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ellipse(ctx, x, y, r * 0.28, r * 0.28, 'rgba(30,18,6,0.85)');
}
