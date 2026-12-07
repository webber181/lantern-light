// The great lamp, the room's focal point: iron pedestal, clockwork drawer, brass-ribbed Fresnel
// lens and crown. Its look follows the story: locked, open, oiled, wound (turning) and lit.
import { LENS } from './config.js';
import { hash01 } from './rng.js';
import { brass, ellipse, gear, lin, line, poly, rad, rrect } from './paint.js';

const TOP = 152, BOT = 400;
const halfW = (y) => {
  const d = (y - LENS.y) / (y < LENS.y ? 136 : 150);
  return 108 * Math.sqrt(Math.max(0, 1 - d * d));
};

export const lensTurn = (s) => (s.f.wound ? s.anim * 0.55 : 0.35);

function drawPedestal(ctx, s, turn) {
  const f = s.f;
  ellipse(ctx, 640, 548, 150, 18, 'rgba(8,4,2,0.6)');
  ctx.fillStyle = lin(ctx, 528, 0, 752, 0, ['#121214', '#3c3c44', '#5a5a64', '#26262c', '#0e0e10']);
  rrect(ctx, 530, 512, 220, 34, 6);
  ctx.fill();
  ctx.fillStyle = brass(ctx, 530, 750);
  ctx.fillRect(530, 512, 220, 6);
  ctx.fillStyle = lin(ctx, 566, 0, 714, 0, ['#141418', '#40404a', '#62626e', '#2a2a30', '#101012']);
  ctx.fillRect(566, 418, 148, 96);
  ctx.fillStyle = brass(ctx, 566, 714);
  ctx.fillRect(560, 414, 160, 8);
  // clockwork drawer
  ctx.fillStyle = '#0c0a08';
  ctx.fillRect(592, 444, 96, 62);
  if (f.drawer) {
    ctx.fillStyle = lin(ctx, 0, 444, 0, 506, ['#1c140c', '#3a2814']);
    ctx.fillRect(592, 444, 96, 62);
    const g = f.oiled ? brass(ctx, 590, 690) : lin(ctx, 590, 0, 690, 0, ['#4a3a24', '#7a6444', '#4a3a24']);
    gear(ctx, 616, 474, 20, 10, turn * 2, g);
    gear(ctx, 648, 490, 14, 8, -turn * 2.8, g);
    gear(ctx, 670, 462, 18, 9, turn * 2.2 + 0.2, g);
    if (f.oiled) for (const [x, y] of [[612, 462], [652, 484], [672, 452]]) ellipse(ctx, x, y, 3, 2, 'rgba(255,250,220,0.9)');
    // the open drawer front, pulled out below
    poly(ctx, [586, 506, 694, 506, 706, 526, 574, 526], lin(ctx, 0, 506, 0, 526, ['#56565f', '#22222a']));
    ellipse(ctx, 640, 518, 7, 3, brass(ctx, 633, 647));
  } else {
    ctx.fillStyle = lin(ctx, 0, 444, 0, 506, ['#4c4c56', '#2a2a32']);
    ctx.fillRect(594, 446, 92, 58);
    ctx.strokeStyle = '#b8873c';
    ctx.lineWidth = 2;
    ctx.strokeRect(600, 452, 80, 46);
    ellipse(ctx, 640, 472, 8, 8, brass(ctx, 632, 648));
    poly(ctx, [638, 470, 642, 470, 643, 482, 637, 482], '#100a04');
  }
  // gallery ring the lens stands on
  ellipse(ctx, 640, 410, 136, 15, brass(ctx, 504, 776));
  ellipse(ctx, 640, 406, 128, 11, '#3a2610');
}

function drawLens(ctx, s, turn) {
  const lit = s.f.lit, glow = lit ? 1 : s.hum * 0.3;
  const glass = lit
    ? ['#7a4208', '#e8a030', '#ffe8a0', '#e0a038', '#6a3a08']
    : ['#0a121e', '#1a2e46', `rgb(${70 + glow * 120},${100 + glow * 60},${130 - glow * 30})`, '#18293e', '#080e18'];
  const bands = [TOP, 166, 180, 194, 208, 222, 236, 248, 296, 310, 324, 338, 352, 366, 380, 390, BOT];
  for (let i = 0; i < bands.length - 1; i++) {
    const y0 = bands[i], y1 = bands[i + 1], w0 = halfW(y0), w1 = halfW(y1);
    poly(ctx, [640 - w0, y0, 640 + w0, y0, 640 + w1, y1, 640 - w1, y1], lin(ctx, 640 - Math.max(w0, w1), 0, 640 + Math.max(w0, w1), 0, glass));
    // each prism ring catches a highlight along its upper edge
    ctx.beginPath();
    ctx.ellipse(640, y0 + 3, w0 * 0.92, 3, 0, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = lit ? 'rgba(255,250,220,0.7)' : 'rgba(170,205,240,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = lit ? 'rgba(255,255,240,0.5)' : 'rgba(220,235,255,0.4)';
    ctx.fillRect(640 - w0 * 0.62, y0 + 2, 6, Math.max(2, (y1 - y0) * 0.4));
    ctx.beginPath();
    ctx.ellipse(640, y1, w1, 4, 0, 0, Math.PI);
    ctx.strokeStyle = lit ? 'rgba(255,240,190,0.8)' : 'rgba(200,150,70,0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // bullseye panels on the central drum, sliding round as the lens turns
  for (let k = 0; k < 6; k++) {
    const a = ((turn + (k * Math.PI) / 3 + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(a) > 1.35) continue;
    const cx = 640 + 104 * Math.sin(a), sx = Math.cos(a);
    for (let r = 22; r > 2; r -= 5) {
      ctx.beginPath();
      ctx.ellipse(cx, 272, r * sx, r, 0, 0, Math.PI * 2);
      ctx.strokeStyle = lit ? `rgba(255,255,230,${0.5 + sx * 0.5})` : `rgba(180,210,235,${0.25 + sx * 0.4})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  // vertical brass ribs
  for (let k = 0; k < 8; k++) {
    const a = ((turn + (k * Math.PI) / 4 + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(a) > 1.5) continue;
    ctx.beginPath();
    for (let y = TOP; y <= BOT; y += 8) ctx.lineTo(640 + halfW(y) * Math.sin(a), y);
    ctx.strokeStyle = `rgba(${lit ? '255,220,140' : '205,150,70'},${0.4 + Math.cos(a) * 0.6})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // a window reflection streak on the dark glass
  if (!lit) {
    ctx.fillStyle = 'rgba(210,230,255,0.18)';
    poly(ctx, [586, 180, 600, 176, 592, 380, 578, 372]);
    ctx.fill();
  }
}

function drawCrown(ctx) {
  ctx.fillStyle = brass(ctx, 632, 648);
  ctx.fillRect(632, 0, 16, 84);
  ellipse(ctx, 640, 82, 14, 14, brass(ctx, 626, 654));
  ctx.beginPath();
  ctx.ellipse(640, 154, 76, 56, 0, Math.PI, 0);
  ctx.fillStyle = brass(ctx, 564, 716);
  ctx.fill();
  for (let k = -3; k <= 3; k++) line(ctx, 640 + k * 20, 154, 640 + k * 9, 102, 'rgba(70,40,10,0.6)', 2);
  ellipse(ctx, 640, 154, 80, 7, brass(ctx, 560, 720));
}

export function drawLamp(ctx, s) {
  const turn = lensTurn(s);
  drawPedestal(ctx, s, turn);
  drawLens(ctx, s, turn);
  drawCrown(ctx);
}

/** Additive light from the lamp, painted after the room's shading: halo, flare and sweeping beam. */
export function drawLampLight(ctx, s) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (s.f.lit) {
    const k = Math.min(1, (s.anim - s.litAnim) / 1.2);
    const a = s.anim * 0.9, c = Math.cos(a), face = Math.max(0, Math.sin(a));
    ctx.fillStyle = rad(ctx, LENS.x, LENS.y, 520, [`rgba(255,190,100,${0.4 * k})`, `rgba(255,160,70,${0.14 * k})`, 'rgba(255,150,50,0)']);
    ctx.fillRect(0, 0, 1280, 720);
    // the beam: soft layered cones that swing left and right as the lens turns
    const len = 900 * c;
    for (const [spread, al] of [[1, 0.16], [0.6, 0.18], [0.3, 0.2]]) {
      ctx.fillStyle = lin(ctx, LENS.x, 0, LENS.x + len, 0, [`rgba(255,235,170,${al * k})`, 'rgba(255,220,150,0)']);
      const h0 = 40 * spread, h1 = (150 + face * 70) * spread;
      poly(ctx, [LENS.x, LENS.y - h0, LENS.x + len, LENS.y - h1, LENS.x + len, LENS.y + h1, LENS.x, LENS.y + h0]);
      ctx.fill();
    }
    ctx.fillStyle = rad(ctx, LENS.x, LENS.y, 70 + face * 110, [`rgba(255,255,235,${(0.35 + face * 0.5) * k})`, 'rgba(255,230,160,0)']);
    ctx.fillRect(LENS.x - 240, LENS.y - 240, 480, 480);
    // dust motes drifting in the warm light
    for (let i = 0; i < 46; i++) {
      const x = LENS.x + (hash01(i * 3) - 0.5) * 760 + Math.sin(s.anim * 0.4 + i) * 12;
      const y = 110 + ((hash01(i * 3 + 1) * 440 - s.anim * (4 + (i % 5))) % 440 + 440) % 440;
      const near = 1 - Math.min(1, Math.hypot(x - LENS.x, y - LENS.y) / 420);
      ellipse(ctx, x, y, 1.6, 1.6, `rgba(255,230,170,${0.15 + near * 0.6 * k})`);
    }
  } else if (s.hum > 0.05) {
    ctx.fillStyle = rad(ctx, LENS.x, LENS.y, 140, [`rgba(140,180,255,${s.hum * 0.18})`, 'rgba(120,160,255,0)']);
    ctx.fillRect(LENS.x - 150, LENS.y - 150, 300, 300);
  }
  ctx.restore();
}
