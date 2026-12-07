// Mara Venn, the keeper's apprentice: a yellow oilskin coat and sou'wester that read by
// silhouette against the blue storm glass, with a walk cycle, idle breathing, a reaching arm
// for interactions and a cheer once the lamp is lit.
import { FLOOR } from './config.js';
import { ellipse, lin, line, poly } from './paint.js';

const SKIN = '#eab58c', HAIR = '#6a2c16', BOOT = '#1a1414', TROUSER = '#273047';

function leg(ctx, x, lift, dark) {
  line(ctx, 0, -66, x * 0.7, -22 - lift, dark ? '#1b2234' : TROUSER, 11);
  ctx.save();
  ctx.translate(x * 0.75, -lift);
  poly(ctx, [-6, -26, 6, -26, 7, -8, 16, -6, 17, 0, -7, 0], dark ? '#0e0b0b' : BOOT);
  ctx.restore();
}

function arm(ctx, angle, front) {
  ctx.save();
  ctx.translate(2, -130);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  line(ctx, 0, 0, 0, 44, front ? '#e9b222' : '#b8860f', 12);
  ellipse(ctx, 0, 50, 5.5, 6, SKIN);
  ctx.restore();
}

/** Draws Mara with feet at m.x, m.y; `pose` is 'walk', 'idle', 'reach' or 'cheer'. */
export function drawMara(ctx, m, t, pose) {
  const sc = 1.06 + ((m.y - FLOOR.y0) / (FLOOR.y1 - FLOOR.y0)) * 0.1;
  const walking = pose === 'walk';
  const ph = m.phase, sw = walking ? Math.sin(ph) : 0;
  const bob = walking ? -Math.abs(Math.cos(ph)) * 3 : Math.sin(t * 2.2) * 0.8;
  ctx.save();
  ctx.translate(m.x, m.y);
  ellipse(ctx, 0, 0, 32 * sc, 6 * sc, 'rgba(0,0,0,0.45)');
  ctx.scale(sc * m.face, sc);
  // back leg and arm sit behind the coat
  leg(ctx, -sw * 18, walking ? Math.max(0, -Math.cos(ph)) * 5 : 0, true);
  ctx.translate(0, bob);
  const back = pose === 'cheer' ? -2.6 : walking ? sw * 0.5 : 0.08;
  arm(ctx, back, false);
  ctx.translate(0, -bob);
  leg(ctx, sw * 18, walking ? Math.max(0, Math.cos(ph)) * 5 : 0, false);
  ctx.translate(0, bob);
  if (walking) ctx.rotate(0.05);
  // the oilskin coat
  const hem = sw * 3;
  ctx.beginPath();
  ctx.moveTo(-15, -140);
  ctx.quadraticCurveTo(-24, -96, -30 + hem, -56);
  ctx.quadraticCurveTo(0, -50, 30 + hem, -58);
  ctx.quadraticCurveTo(22, -100, 16, -140);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, -30, 0, 30, 0, ['#a87a08', '#f2bd24', '#ffe37a', '#f0b422', '#c08a10']);
  ctx.fill();
  ctx.strokeStyle = '#7a5406';
  ctx.lineWidth = 2;
  ctx.stroke();
  // cool rim light from the storm glass along her back
  ctx.beginPath();
  ctx.moveTo(-14, -138);
  ctx.quadraticCurveTo(-23, -96, -29 + hem, -58);
  ctx.strokeStyle = 'rgba(170,200,255,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  line(ctx, 9, -136, 13 + hem * 0.6, -60, 'rgba(120,80,6,0.6)', 1.5);
  for (let i = 0; i < 4; i++) ctx.fillRect(5, -126 + i * 17, 9, 3);
  poly(ctx, [-16, -142, 16, -142, 20, -130, 4, -134, -14, -128], '#d29a12');
  // head, braid and sou'wester
  ellipse(ctx, 3, -146, 6, 6, SKIN);
  poly(ctx, [-8, -158, -14, -136, -12, -116, -6, -116, -6, -138], HAIR);
  ellipse(ctx, -9, -114, 4, 3, '#e04a2a');
  ctx.beginPath();
  ctx.arc(4, -157, 13, 0, Math.PI * 2);
  ctx.fillStyle = SKIN;
  ctx.fill();
  poly(ctx, [15, -160, 21, -154, 16, -151], SKIN);
  ellipse(ctx, 10, -160, 1.8, 2.2, '#2a1a10');
  ellipse(ctx, 9, -152, 3.5, 2.2, 'rgba(230,110,90,0.45)');
  poly(ctx, [-9, -166, -4, -150, -10, -150], HAIR);
  ctx.beginPath();
  ctx.ellipse(2, -168, 14, 11, 0, Math.PI, 0);
  ctx.fillStyle = '#f2bd24';
  ctx.fill();
  poly(ctx, [24, -168, 18, -172, -14, -172, -30, -160, -26, -156, -12, -165, 20, -165], '#e0a81a', '#7a5406', 1.5);
  line(ctx, 12, -166, 12, -146, 'rgba(90,60,8,0.7)', 1.2);
  // front arm: swinging, reaching out to the hotspot, or raised in a cheer
  const front = pose === 'reach' ? -2.2 : pose === 'cheer' ? -2.8 : walking ? -sw * 0.5 : -0.1;
  arm(ctx, front, true);
  ctx.restore();
}
