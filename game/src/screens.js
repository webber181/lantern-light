// Full-screen moments: the title card, the lamp-lit ending, the gentle fail card, and the
// gallery-window inset that shows the boat and Gull Rock up close.
import { COL, H, TITLE_FONT, UI_FONT, W } from './config.js';
import { drawOutside } from './outside.js';
import { brass, haloText, lin, rad, rrect } from './paint.js';

const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

function panel(ctx, a) {
  ctx.fillStyle = lin(ctx, 0, 0, 640, 0, [`rgba(6,6,18,${0.88 * a})`, `rgba(6,6,18,${0.7 * a})`, 'rgba(6,6,18,0)']);
  ctx.fillRect(0, 0, 680, H);
  ctx.fillStyle = rad(ctx, W / 2, H / 2, 900, ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', `rgba(0,0,0,${0.55 * a})`]);
  ctx.fillRect(0, 0, W, H);
}

function heading(ctx, text, y, size, color) {
  ctx.font = `700 ${size}px ${TITLE_FONT}`;
  ctx.textAlign = 'left';
  haloText(ctx, text, 64, y, color, 'rgba(255,170,60,0.55)', 24);
}

function body(ctx, lines, y, size = 18, color = COL.ink, gap = 28) {
  ctx.font = `${size}px ${UI_FONT}`;
  lines.forEach((l, i) => haloText(ctx, l, 66, y + i * gap, color, 'rgba(0,0,0,0.8)', 4));
}

function pill(ctx, text, y, t) {
  const a = 0.75 + Math.sin(t * 3) * 0.25;
  ctx.font = `700 22px ${UI_FONT}`;
  const w = ctx.measureText(text).width + 48;
  ctx.fillStyle = `rgba(245,194,44,${0.9 * a})`;
  rrect(ctx, 64, y - 30, w, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#2a1a04';
  ctx.fillText(text, 88, y);
}

export function drawTitle(ctx, s) {
  panel(ctx, 1);
  ctx.font = `600 15px ${UI_FONT}`;
  ctx.fillStyle = COL.brass;
  ctx.fillText('A POINT-AND-CLICK STORM AT GREYHOOK LIGHTHOUSE', 66, 104);
  heading(ctx, 'Lantern', 196, 96, '#ffe2a0');
  heading(ctx, 'Light', 288, 96, '#ffe2a0');
  ctx.fillStyle = brass(ctx, 64, 560);
  ctx.fillRect(66, 312, 380, 3);
  body(ctx, [
    'The great lamp has gone dark. A fishing boat is',
    'running for Gull Rock, and old keeper Elias can',
    'only call up the speaking tube. You are Mara Venn,',
    'his apprentice. Relight the lamp before it is too late.',
  ], 350);
  pill(ctx, 'Click to begin', 498, s.anim);
  body(ctx, [
    'Mouse: click to walk, look, take and talk. Click an item, then a spot, to use it.',
    'Keyboard: Tab / arrows pick a spot, Enter uses it, 1-6 items, Space shows all spots,',
    'H hint, M sound, Esc puts an item away.',
  ], 568, 14, COL.dim, 22);
}

export function drawEnding(ctx, s) {
  const a = Math.min(1, s.endAge / 0.8);
  panel(ctx, a);
  ctx.globalAlpha = a;
  ctx.font = `600 15px ${UI_FONT}`;
  ctx.fillStyle = COL.brass;
  ctx.fillText('THE LAMP IS LIT', 66, 120);
  heading(ctx, 'Greyhook', 190, 76, '#fff0b8');
  heading(ctx, 'Stands', 262, 76, '#fff0b8');
  body(ctx, ['The boat turns away \u2014 Greyhook stands.'], 314, 24, '#ffe6a8');
  body(ctx, [
    `Time to relight:   ${clock(s.time)}`,
    `Items used:        ${s.used}`,
    `Hints read:        ${s.hints}`,
    `Wrong turns:       ${s.mem.grind + s.mem.early}`,
  ], 362, 18, COL.ink, 30);
  body(ctx, [s.mem.grind + s.mem.early ? '"A little grinding never sank a lighthouse." - Elias' : '"Not one wrong turn. A keeper born." - Elias'], 494, 17, COL.elias);
  pill(ctx, 'Click to play again', 566, s.anim);
  ctx.globalAlpha = 1;
}

export function drawFail(ctx, s) {
  const a = Math.min(1, s.endAge / 0.8);
  ctx.fillStyle = `rgba(20,30,60,${0.45 * a})`;
  ctx.fillRect(0, 0, W, H);
  panel(ctx, a);
  ctx.globalAlpha = a;
  heading(ctx, 'Dawn, too late', 200, 64, '#cfe0ff');
  body(ctx, ['The boat struck the rocks \u2014 try again.'], 256, 24, '#ffd0c0');
  body(ctx, [
    'Everyone aboard reached Gull Rock and clung on till morning,',
    'but the boat is lost. Elias says: "Again, lass. The log, the',
    'chart, the oil, the key, the match. You know the way now."',
  ], 312, 17);
  pill(ctx, 'Click to try again', 450, s.anim);
  ctx.globalAlpha = 1;
}

/** The gallery window inset: the storm, the boat and Gull Rock up close. */
export function drawInset(ctx, s, clouds) {
  const k = Math.min(1, s.insetAge / 0.25);
  ctx.fillStyle = `rgba(4,6,14,${0.6 * k})`;
  ctx.fillRect(0, 0, W, 604);
  const r = { x: 230, y: 70 + (1 - k) * 30, w: 820, h: 440 };
  ctx.fillStyle = '#1d1715';
  rrect(ctx, r.x - 18, r.y - 18, r.w + 36, r.h + 36, 20);
  ctx.fill();
  ctx.strokeStyle = brass(ctx, r.x, r.x + r.w);
  ctx.lineWidth = 5;
  ctx.stroke();
  drawOutside(ctx, r, s, clouds, 2.4, true);
  ctx.fillStyle = '#1d1715';
  ctx.fillRect(r.x + r.w / 2 - 5, r.y, 10, r.h);
  ctx.fillRect(r.x, r.y + r.h * 0.42, r.w, 8);
  ctx.font = `600 15px ${UI_FONT}`;
  ctx.textAlign = 'center';
  haloText(ctx, 'From the gallery window  \u00b7  click anywhere to step back', W / 2, r.y + r.h + 40, COL.ink);
  ctx.textAlign = 'left';
}
