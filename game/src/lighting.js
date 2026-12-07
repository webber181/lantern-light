// Room lighting: a shade layer darkens the painted room toward a stormy night, with holes cut
// for each light (candle, stove, window glow, the lamp once lit), then warm glows are added.
import { GLAZING, H, LENS, W } from './config.js';
import { rad } from './paint.js';

function hole(c, x, y, r, a) {
  c.fillStyle = rad(c, x, y, r, [`rgba(0,0,0,${a})`, `rgba(0,0,0,${a * 0.5})`, 'rgba(0,0,0,0)']);
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function glow(ctx, x, y, r, rgb, a) {
  ctx.fillStyle = rad(ctx, x, y, r, [`rgba(${rgb},${a})`, `rgba(${rgb},0)`]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** `shade` is an offscreen W x H canvas reused every frame. */
export function applyLighting(ctx, shade, s) {
  const t = s.anim, lit = s.f.lit ? Math.min(1, (t - s.litAnim) / 1.5) : 0;
  const fl = 0.92 + Math.sin(t * 11) * 0.04 + Math.sin(t * 17.3) * 0.04;
  const c = shade.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.fillStyle = `rgba(10,12,34,${0.62 - lit * 0.4 - s.flash * 0.25})`;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  hole(c, 66, 400, 230 * fl, 0.95);
  hole(c, 1036, 488, 250 * fl, 0.9);
  hole(c, GLAZING.x + GLAZING.w / 2, GLAZING.y + 160, 420, 0.55);
  hole(c, 1200, 290, 160, 0.4);
  hole(c, s.mara.x, s.mara.y - 100, 170, 0.55);
  if (lit) hole(c, LENS.x, LENS.y + 80, 760, lit);
  ctx.drawImage(shade, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 66, 396, 150 * fl, '255,170,70', 0.32);
  glow(ctx, 1036, 490, 170 * fl, '255,120,40', 0.3);
  glow(ctx, 640, 250, 380, '90,110,190', 0.12 + s.flash * 0.25);
  // pools of light on the floor and desk: cool from the glazing, warm from stove, candle and lamp
  pool(ctx, 640, 520, 400, 58, '110,130,220', (0.12 + s.flash * 0.3) * (1 - lit));
  pool(ctx, 1036, 562, 170, 32, '255,130,50', 0.26 * fl);
  pool(ctx, 120, 446, 130, 12, '255,190,100', 0.3 * fl);
  if (lit) pool(ctx, 640, 566, 460, 80, '255,200,110', 0.4 * lit);
  ctx.restore();
}

function pool(ctx, x, y, rx, ry, rgb, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  glow(ctx, 0, 0, rx, rgb, a);
  ctx.restore();
}
