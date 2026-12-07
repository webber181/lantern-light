// The heads-up display: objective and progress bar on top, dialogue line and inventory strip at
// the bottom, hotspot glows and labels, and the verb cursor that says what will answer back.
import { BOAT_SECONDS, COL, HUD_Y, STAGES, UI_FONT, W } from './config.js';
import { ITEMS, slotAt, slotRect, SLOTS } from './inventory.js';
import { HOTSPOTS, hotspotCaption, hotspotLabel, hotspotVerb } from './hotspots.js';
import { revealed, SPEAKERS } from './dialogue.js';
import { HINT_BUTTON, SOUND_BUTTON } from './world.js';
import { brass, ellipse, gear, haloText, lin, line, poly, rad, rrect } from './paint.js';

export const stageOf = (f) => (f.lit ? 3 : f.wound ? 2 : f.oiled ? 1 : 0);
const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export function drawItemIcon(ctx, id, x, y, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (id === 'oil') {
    ctx.fillStyle = lin(ctx, -14, 0, 14, 0, ['#6a1e12', '#d4562f', '#ffab7a', '#8a2a18']);
    rrect(ctx, -12, -8, 24, 22, 5);
    ctx.fill();
    poly(ctx, [-8, -6, -24, -20, -21, -22, -3, -8], '#b8432a');
    ctx.beginPath();
    ctx.arc(12, 2, 7, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = '#7a2414';
    ctx.lineWidth = 3;
    ctx.stroke();
    ellipse(ctx, 0, -9, 6, 2.5, brass(ctx, -6, 6));
  } else if (id === 'key') {
    ctx.rotate(-0.5);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = brass(ctx, -20, 20);
    ctx.beginPath();
    ctx.arc(-12, 0, 8, 0, Math.PI * 2);
    ctx.moveTo(-4, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(19, 0);
    ctx.lineTo(19, 6);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = lin(ctx, 0, -10, 0, 10, ['#efe0b0', '#bca476']);
    ctx.fillRect(-18, -8, 36, 18);
    ctx.fillStyle = '#c0322a';
    ctx.fillRect(-18, -8, 36, 5);
    line(ctx, 6, -6, 20, -20, '#f0d098', 3);
    ellipse(ctx, 21, -21, 3.5, 3.5, '#c8302a');
  } else {
    ctx.rotate(0.12);
    poly(ctx, [-14, -14, 14, -16, 16, 14, -12, 16], '#f3e8cc', '#8a6a3a', 1.2);
    for (let i = 0; i < 4; i++) line(ctx, -9, -8 + i * 6, 10, -9 + i * 6, 'rgba(60,40,30,0.6)', 1.2);
  }
  ctx.restore();
}

function verbIcon(ctx, verb, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#fff3d0';
  ctx.fillStyle = 'rgba(30,20,10,0.8)';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COL.gold;
  ctx.stroke();
  ctx.strokeStyle = '#fff3d0';
  ctx.beginPath();
  if (verb === 'look') {
    ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, 0, 0, 3, 3, '#fff3d0');
  } else if (verb === 'take') {
    ctx.moveTo(-6, 8); ctx.lineTo(-6, -4); ctx.moveTo(-2, 6); ctx.lineTo(-2, -8);
    ctx.moveTo(2, 6); ctx.lineTo(2, -7); ctx.moveTo(6, 6); ctx.lineTo(6, -4);
    ctx.moveTo(-8, 8); ctx.lineTo(8, 8);
    ctx.stroke();
  } else if (verb === 'talk') {
    rrect(ctx, -9, -8, 18, 12, 4);
    ctx.moveTo(-3, 4); ctx.lineTo(-6, 9); ctx.lineTo(2, 4);
    ctx.stroke();
  } else {
    gear(ctx, 0, 0, 9, 7, 0, '#fff3d0');
  }
  ctx.restore();
}

export function drawTopBar(ctx, s) {
  ctx.fillStyle = lin(ctx, 0, 0, 0, 52, ['rgba(6,6,16,0.92)', 'rgba(6,6,16,0.75)', 'rgba(6,6,16,0)']);
  ctx.fillRect(0, 0, W, 54);
  ellipse(ctx, 28, 24, 11, 11, rad(ctx, 28, 24, 11, s.f.lit ? ['#fff6c0', '#ffb040'] : ['#7a8aa8', '#2a3248']));
  ctx.font = `600 11px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = COL.dim;
  ctx.fillText('OBJECTIVE', 48, 16);
  ctx.font = `600 19px ${UI_FONT}`;
  haloText(ctx, s.f.lit ? 'The great lamp is lit - Greyhook stands!' : 'Relight the great lamp before the boat reaches the rocks', 48, 37, COL.ink);
  // lamp progress: dark, oiled, wound, lit
  const st = stageOf(s.f);
  ctx.font = `600 13px ${UI_FONT}`;
  for (let i = 0; i < 4; i++) {
    const x = 690 + i * 96;
    if (i) line(ctx, x - 34, 24, x - 11, 24, i <= st ? COL.brass : 'rgba(180,170,150,0.3)', 2);
    const on = i <= st;
    if (i === st) ellipse(ctx, x, 24, 14, 14, rad(ctx, x, 24, 14, ['rgba(255,210,120,0.8)', 'rgba(255,190,90,0)']));
    ellipse(ctx, x, 24, 7, 7, on ? (i === 3 ? '#fff0b0' : COL.brass) : 'rgba(120,115,105,0.6)');
    ctx.fillStyle = on ? COL.ink : 'rgba(200,190,170,0.5)';
    ctx.fillText(STAGES[i], x + 11, 29);
  }
  // the boat closing on Gull Rock
  const p = Math.min(1, s.time / BOAT_SECONDS);
  line(ctx, 1036, 20, 1204, 20, 'rgba(140,170,200,0.5)', 2);
  poly(ctx, [1208, 26, 1216, 10, 1226, 16, 1236, 26], '#c9d2dc');
  const bx = 1036 + 160 * p;
  poly(ctx, [bx - 9, 16, bx + 9, 16, bx + 6, 22, bx - 6, 22], s.f.lit ? '#9ef0b0' : '#ffd070');
  line(ctx, bx, 16, bx, 6, '#ffd070', 1.5);
  ctx.font = `600 12px ${UI_FONT}`;
  ctx.fillStyle = p > 0.75 && !s.f.lit ? '#ff9a7a' : COL.dim;
  ctx.fillText(s.f.lit ? 'The boat is turning away' : `${clock(BOAT_SECONDS - s.time)} until the rocks`, 1036, 42);
}

function button(ctx, r, label, sub) {
  ctx.fillStyle = lin(ctx, 0, r.y, 0, r.y + r.h, ['#4a3420', '#2a1c10']);
  rrect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,169,72,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `600 15px ${UI_FONT}`;
  ctx.fillStyle = COL.ink;
  ctx.fillText(label, r.x + r.w / 2, r.y + 22);
  ctx.font = `11px ${UI_FONT}`;
  ctx.fillStyle = COL.dim;
  ctx.fillText(sub, r.x + r.w / 2, r.y + 38);
  ctx.textAlign = 'left';
}

export function drawBottomPanel(ctx, s, ui) {
  const hoverSlot = ui.pointer ? slotAt(ui.mx, ui.my) : -1;
  ctx.fillStyle = lin(ctx, 0, HUD_Y, 0, 720, ['#2a1c12', '#1a110a', '#100a06']);
  ctx.fillRect(0, HUD_Y, W, 720 - HUD_Y);
  ctx.fillStyle = brass(ctx, 0, W);
  ctx.fillRect(0, HUD_Y, W, 3);
  // dialogue line
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rrect(ctx, 14, HUD_Y + 8, W - 28, 38, 8);
  ctx.fill();
  const ln = s.line;
  ctx.textAlign = 'left';
  if (ln) {
    const name = SPEAKERS[ln.who];
    ctx.font = `700 15px ${UI_FONT}`;
    const nw = ctx.measureText(name).width + 50, mara = ln.who === 'mara';
    ctx.fillStyle = mara ? 'rgba(245,194,44,0.22)' : 'rgba(143,214,234,0.2)';
    rrect(ctx, 22, HUD_Y + 14, nw, 26, 13);
    ctx.fill();
    // speaker badge: Mara's sou'wester, or the brass mouth of Elias's tube
    if (mara) {
      ellipse(ctx, 37, HUD_Y + 29, 7, 6, '#eab58c');
      poly(ctx, [26, HUD_Y + 26, 30, HUD_Y + 20, 44, HUD_Y + 20, 48, HUD_Y + 26], COL.mara);
    } else {
      ellipse(ctx, 37, HUD_Y + 27, 10, 9, brass(ctx, 27, 47));
      ellipse(ctx, 37, HUD_Y + 27, 5, 4.5, '#150d06');
    }
    ctx.fillStyle = mara ? COL.mara : COL.elias;
    ctx.fillText(name, 56, HUD_Y + 32);
    let size = 19;
    ctx.font = `${size}px ${UI_FONT}`;
    while (ctx.measureText(ln.text).width > W - nw - 70 && size > 13) ctx.font = `${--size}px ${UI_FONT}`;
    haloText(ctx, ln.text.slice(0, revealed(ln)), nw + 36, HUD_Y + 33, COL.ink, 'rgba(0,0,0,0.9)', 3);
  } else {
    ctx.font = `italic 16px ${UI_FONT}`;
    ctx.fillStyle = 'rgba(220,205,180,0.6)';
    ctx.fillText('Click a glowing spot to walk there and use it. Pick an item, then click where to use it.', 30, HUD_Y + 32);
  }
  // inventory strip
  ctx.font = `700 13px ${UI_FONT}`;
  ctx.fillStyle = COL.brass;
  ctx.fillText('SATCHEL', 30, SLOTS.y + 22);
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillStyle = COL.dim;
  ctx.fillText(s.sel ? `Holding: ${ITEMS[s.sel].name}` : 'Click an item to hold it', 30, SLOTS.y + 40);
  ctx.fillText('Keys 1-6 · Esc to put away', 30, SLOTS.y + 56);
  for (let i = 0; i < SLOTS.n; i++) {
    const r = slotRect(i), id = s.inv[i], sel = id && id === s.sel;
    if (sel) {
      ctx.save();
      ctx.shadowColor = '#ffcc55';
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = sel ? lin(ctx, 0, r.y, 0, r.y + r.h, ['#6a4a1e', '#3a2810']) : lin(ctx, 0, r.y, 0, r.y + r.h, ['#1c130c', '#2c1e12']);
    rrect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = sel ? '#ffd889' : i === hoverSlot && id ? 'rgba(255,225,160,0.9)' : 'rgba(224,169,72,0.45)';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    if (sel) ctx.restore();
    ctx.font = `600 10px ${UI_FONT}`;
    ctx.fillStyle = 'rgba(200,180,140,0.45)';
    ctx.fillText(String(i + 1), r.x + 6, r.y + 13);
    if (!id) continue;
    drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 26, 1.05);
    ctx.textAlign = 'center';
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.fillStyle = sel ? '#fff4d0' : COL.ink;
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 6);
    ctx.textAlign = 'left';
  }
  button(ctx, HINT_BUTTON, 'Hint', 'H · logbook');
  button(ctx, SOUND_BUTTON, ui.muted ? 'Sound off' : 'Sound on', 'M to toggle');
}

function brackets(ctx, h, a) {
  const L = 16, x0 = h.x, y0 = h.y, x1 = h.x + h.w, y1 = h.y + h.h;
  ctx.strokeStyle = `rgba(255,220,140,${a})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    ctx.moveTo(x + dx * L, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * L);
  }
  ctx.stroke();
}

function tag(ctx, text, x, y, strong) {
  ctx.font = `${strong ? 700 : 600} ${strong ? 16 : 13}px ${UI_FONT}`;
  const w = ctx.measureText(text).width + 20, hh = strong ? 28 : 22;
  const tx = Math.max(6, Math.min(W - w - 6, x - w / 2));
  ctx.fillStyle = strong ? 'rgba(40,24,8,0.92)' : 'rgba(14,12,24,0.78)';
  rrect(ctx, tx, y - hh / 2, w, hh, hh / 2);
  ctx.fill();
  ctx.strokeStyle = strong ? COL.gold : 'rgba(255,216,137,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = strong ? '#fff3d0' : COL.ink;
  ctx.textAlign = 'left';
  ctx.fillText(text, tx + 10, y + (strong ? 6 : 4.5));
}

/** Glow on the hovered hotspot; with `reveal`, every hotspot shows a marker and its name. */
export function drawHotspots(ctx, s, hover, reveal) {
  const pulse = (Math.sin(s.anim * 4) + 1) / 2;
  ctx.save();
  for (const h of HOTSPOTS) {
    const on = h === hover;
    if (!on && !reveal) continue;
    const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
    ctx.globalCompositeOperation = 'lighter';
    const r = Math.min(170, Math.max(h.w, h.h) * (on ? 0.75 : 0.45));
    ctx.fillStyle = rad(ctx, cx, cy, r, [`rgba(255,200,110,${on ? 0.24 : 0.12 + pulse * 0.08})`, 'rgba(255,190,90,0)']);
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.globalCompositeOperation = 'source-over';
    brackets(ctx, h, on ? 0.95 : 0.35 + pulse * 0.25);
    const ty = h.id === 'lamp' ? h.y + 60 : h.y - 14;
    if (!on) {
      ellipse(ctx, cx, h.y + 8, 5 + pulse * 2, 5 + pulse * 2, 'rgba(255,220,140,0.9)');
      tag(ctx, hotspotLabel(h, s), cx, ty, false);
    }
  }
  ctx.restore();
}

/** The cursor: a verb badge (look, take, talk, use) plus the caption of what it will do. */
export function drawCursor(ctx, s, ui) {
  const { mx, my, hover } = ui;
  if (hover) {
    const verb = hotspotVerb(hover, s);
    tag(ctx, hotspotCaption(hover, s), mx, my - 34, true);
    verbIcon(ctx, verb, mx, my);
  } else {
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + 4, my + 20);
    ctx.lineTo(mx + 9, my + 13);
    ctx.lineTo(mx + 17, my + 12);
    ctx.closePath();
    ctx.fillStyle = '#fff3d0';
    ctx.fill();
    ctx.strokeStyle = '#2a1a08';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (s.sel) drawItemIcon(ctx, s.sel, mx + 24, my + 24, 0.8);
}

export function drawPing(ctx, s) {
  if (!s.ping) return;
  const k = s.ping.age / 0.6;
  ctx.beginPath();
  ctx.ellipse(s.ping.x, s.ping.y, 8 + k * 26, (8 + k * 26) * 0.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,220,140,${1 - k})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
