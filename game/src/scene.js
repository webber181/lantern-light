// The lamp room of Greyhook Lighthouse: the static painting (walls, floor, furniture, window
// frames with their panes cut out) is made once per seed into an offscreen canvas; drawProps
// paints the parts that change with the story (chart, niche, oil can, matches, logbook, fire).
import { GLAZING, SIDE_WINDOW, W, H } from './config.js';
import { brass, ellipse, gear, lin, line, poly, rad, rrect } from './paint.js';

export const baseY = (x) => 440 + 100 * ((x - 640) / 640) ** 2;
export const topY = (x) => 58 - 70 * ((x - 640) / 640) ** 2;

function curveBand(ctx, yFn, yEdge) {
  ctx.beginPath();
  ctx.moveTo(0, yEdge);
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, yFn(x));
  ctx.lineTo(W, yEdge);
  ctx.closePath();
}

function paintCeilingAndWalls(ctx, rng) {
  ctx.fillStyle = lin(ctx, 0, 60, 0, 540, ['#7a6552', '#6b5444', '#4c3a2f']);
  ctx.fillRect(0, 0, W, H);
  // stone courses on the side walls
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, GLAZING.x - 14, H);
  ctx.rect(GLAZING.x + GLAZING.w + 14, 0, W, H);
  ctx.clip();
  for (let y = 40, row = 0; y < 520; y += 34, row++) {
    for (let x = (row % 2) * -40; x < W; x += 70 + rng() * 40) {
      const w = 64 + rng() * 40;
      const tone = 70 + rng() * 30;
      ctx.fillStyle = `rgba(${tone + 40},${tone + 22},${tone},0.35)`;
      rrect(ctx, x + 2, y + 2, w - 4, 30, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,26,18,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();
  // wooden ceiling with beams fanning out from the lantern's crown
  curveBand(ctx, topY, -10);
  ctx.fillStyle = lin(ctx, 0, 0, 0, 60, ['#24170f', '#3d2818']);
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = -9; i <= 9; i++) {
    const x = 640 + i * 78;
    poly(ctx, [640 + i * 30, -40, 640 + i * 30 + 12, -40, x + 14, topY(x) + 2, x - 6, topY(x) + 2], 'rgba(90,60,36,0.9)');
  }
  ctx.restore();
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, topY(x));
  ctx.strokeStyle = '#a77a3f';
  ctx.lineWidth = 5;
  ctx.stroke();
}

function paintWainscot(ctx) {
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, baseY(x) - 74);
  for (let x = W; x >= 0; x -= 16) ctx.lineTo(x, baseY(x) + 2);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, 380, 0, 540, ['#2f5a55', '#24423f', '#16292a']);
  ctx.fill();
  for (let x = 6; x < W; x += 28) line(ctx, x, baseY(x) - 70, x, baseY(x), 'rgba(8,20,20,0.45)', 2);
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, baseY(x) - 74);
  ctx.strokeStyle = '#b68a4a';
  ctx.lineWidth = 6;
  ctx.stroke();
}

function paintFloor(ctx, rng) {
  curveBand(ctx, baseY, H);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = lin(ctx, 0, 440, 0, H, ['#3b2516', '#6a4325', '#7c512c']);
  ctx.fillRect(0, 380, W, H);
  const vx = 640, vy = 300;
  for (let i = -26; i <= 26; i++) {
    const x0 = 640 + i * 64, x1 = 640 + (i + 1) * 64;
    const tone = rng() * 0.14;
    poly(ctx, [vx, vy, x0 * 2.6 - vx * 1.6, H + 400, x1 * 2.6 - vx * 1.6, H + 400], `rgba(${tone > 0.07 ? '255,210,150' : '20,10,4'},${tone})`);
    line(ctx, vx, vy, x0 * 2.6 - vx * 1.6, H + 400, 'rgba(25,12,5,0.55)', 1.5);
    for (let k = 0; k < 3; k++) {
      const t = 0.25 + rng() * 0.75, y = vy + (H + 100 - vy) * t;
      const xa = vx + (x0 * 2.6 - vx * 1.6 - vx) * ((y - vy) / (H + 400 - vy));
      const xb = vx + (x1 * 2.6 - vx * 1.6 - vx) * ((y - vy) / (H + 400 - vy));
      line(ctx, xa, y, xb, y, 'rgba(25,12,5,0.4)', 1.2);
    }
  }
  // braided rag rug in front of the lamp
  const rings = ['#7a2e22', '#c27a33', '#2f5d5a', '#a8432c', '#d9a64a', '#3b2a4a', '#8a3a24'];
  rings.forEach((c, i) => ellipse(ctx, 640, 650, 340 - i * 34, 66 - i * 7, c));
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 650, 340 - i * 34, 66 - i * 7, 0, 0, Math.PI * 2);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function paintGlazingFrame(ctx) {
  const g = GLAZING;
  ctx.fillStyle = '#1d1715';
  ctx.fillRect(g.x - 16, g.y - 16, g.w + 32, g.h + 30);
  ctx.fillStyle = lin(ctx, 0, g.y + g.h, 0, g.y + g.h + 18, ['#c79a5a', '#6b4824']);
  ctx.fillRect(g.x - 24, g.y + g.h, g.w + 48, 16);
  // cut the panes out so the sky painted underneath shows through
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(g.x + i * 100 + 5, g.y, 90, 122);
    ctx.fillRect(g.x + i * 100 + 5, g.y + 132, 90, g.h - 132);
  }
  ctx.restore();
}

function paintSideWindow(ctx) {
  const r = SIDE_WINDOW;
  ctx.fillStyle = '#5c5048';
  rrect(ctx, r.x - 14, r.y - 14, r.w + 28, r.h + 36, 16);
  ctx.fill();
  ctx.fillStyle = '#1d1715';
  ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
  ctx.fillStyle = lin(ctx, 0, r.y + r.h, 0, r.y + r.h + 14, ['#c79a5a', '#6b4824']);
  ctx.fillRect(r.x - 16, r.y + r.h + 4, r.w + 32, 14);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(r.x, r.y, r.w / 2 - 3, r.h / 2 - 3);
  ctx.fillRect(r.x + r.w / 2 + 3, r.y, r.w / 2 - 3, r.h / 2 - 3);
  ctx.fillRect(r.x, r.y + r.h / 2 + 3, r.w / 2 - 3, r.h / 2 - 3);
  ctx.fillRect(r.x + r.w / 2 + 3, r.y + r.h / 2 + 3, r.w / 2 - 3, r.h / 2 - 3);
  ctx.restore();
  // lifebuoy under the window
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(1202, 482, 38, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    ctx.strokeStyle = i % 2 ? '#f0e6d6' : '#c8322a';
    ctx.lineWidth = 18;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(1202, 482, 38, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(80,60,40,0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function paintDesk(ctx) {
  ellipse(ctx, 170, 546, 150, 12, 'rgba(10,5,2,0.5)');
  ctx.fillStyle = '#3a2414';
  for (const x of [52, 280]) {
    ctx.fillStyle = lin(ctx, x, 0, x + 14, 0, ['#2a180c', '#6b4526', '#2a180c']);
    ctx.fillRect(x, 494, 14, 52);
  }
  ctx.fillStyle = lin(ctx, 0, 452, 0, 498, ['#6e4527', '#4a2c17']);
  ctx.fillRect(44, 452, 258, 46);
  for (const x of [58, 176]) {
    ctx.strokeStyle = 'rgba(20,10,4,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 460, 106, 30);
    ellipse(ctx, x + 53, 475, 5, 5, brass(ctx, x + 48, x + 58));
  }
  ctx.fillStyle = lin(ctx, 0, 438, 0, 454, ['#a06a3c', '#5e3a1f']);
  rrect(ctx, 34, 438, 278, 16, 4);
  ctx.fill();
  // candle stub in a brass dish
  ellipse(ctx, 66, 438, 20, 5, brass(ctx, 46, 86));
  ctx.fillStyle = lin(ctx, 58, 0, 74, 0, ['#cdbf9e', '#fff6dc', '#bfae88']);
  ctx.fillRect(59, 404, 14, 34);
  // inkwell and quill
  ellipse(ctx, 276, 432, 12, 9, '#1b2433');
  ctx.fillStyle = '#2b3850';
  ctx.fillRect(268, 420, 16, 12);
  line(ctx, 280, 420, 300, 378, '#efe6d0', 2);
  poly(ctx, [298, 382, 306, 368, 304, 384, 292, 396], '#e6dcc4');
}

function paintNiche(ctx) {
  ctx.fillStyle = '#8c7a66';
  rrect(ctx, 120, 230, 88, 96, 40);
  ctx.fill();
  ctx.fillStyle = lin(ctx, 0, 240, 0, 320, ['#140d0a', '#2c1e16']);
  rrect(ctx, 130, 240, 68, 80, 32);
  ctx.fill();
  // an old gull nest of twigs and feathers
  for (let i = 0; i < 14; i++) line(ctx, 136 + i * 4, 316 - (i % 3) * 3, 150 + i * 3, 304 + (i % 4) * 2, '#7a5a34', 2);
  poly(ctx, [146, 302, 166, 292, 160, 304], '#e8e2d6');
  poly(ctx, [176, 304, 192, 296, 186, 306], '#cfc8ba');
}

function paintTube(ctx) {
  ctx.fillStyle = brass(ctx, 300, 318);
  ctx.fillRect(300, 0, 18, 286);
  for (const y of [70, 150, 230]) {
    ctx.fillStyle = brass(ctx, 296, 322);
    ctx.fillRect(296, y, 26, 8);
  }
  ctx.save();
  ctx.translate(309, 300);
  poly(ctx, [-9, -16, 9, -16, 22, 22, -22, 22], brass(ctx, -22, 22));
  ellipse(ctx, 0, 24, 24, 9, '#e8b860');
  ellipse(ctx, 0, 24, 17, 6, '#150d06');
  ctx.restore();
  // whistle stopper hanging on its chain
  ctx.setLineDash([3, 3]);
  line(ctx, 322, 290, 330, 338, '#c99a4a', 2);
  ctx.setLineDash([]);
  ellipse(ctx, 330, 344, 6, 9, brass(ctx, 324, 336));
}

function paintShelfAndStove(ctx) {
  // stovepipe to the ceiling
  ctx.fillStyle = lin(ctx, 990, 0, 1010, 0, ['#111', '#4b4b50', '#111']);
  ctx.fillRect(990, 0, 20, 440);
  // shelf with jars, rope and a spare chimney glass
  ctx.fillStyle = lin(ctx, 0, 254, 0, 264, ['#a87444', '#4f2f18']);
  ctx.fillRect(1014, 254, 112, 10);
  poly(ctx, [1022, 264, 1030, 264, 1030, 288], '#4f2f18');
  poly(ctx, [1110, 264, 1118, 264, 1110, 288], '#4f2f18');
  ctx.fillStyle = 'rgba(170,200,190,0.45)';
  rrect(ctx, 1016, 222, 22, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(1018, 238, 18, 14);
  ctx.beginPath();
  ctx.ellipse(1112, 232, 9, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(210,230,235,0.35)';
  ctx.fill();
  // mantel shelf with a little clock
  ctx.fillStyle = lin(ctx, 0, 398, 0, 410, ['#b07c4a', '#55331b']);
  ctx.fillRect(960, 398, 162, 12);
  ctx.fillStyle = '#4a2c17';
  rrect(ctx, 972, 356, 34, 42, 12);
  ctx.fill();
  ellipse(ctx, 989, 374, 12, 12, '#efe3c8');
  line(ctx, 989, 374, 989, 366, '#222', 2);
  line(ctx, 989, 374, 995, 377, '#222', 2);
  // cast-iron stove
  ellipse(ctx, 1036, 546, 72, 10, 'rgba(10,5,2,0.55)');
  ctx.fillStyle = lin(ctx, 980, 0, 1092, 0, ['#141416', '#3a3a40', '#18181b']);
  rrect(ctx, 980, 432, 112, 100, 10);
  ctx.fill();
  ctx.fillStyle = '#26262a';
  ctx.fillRect(972, 426, 128, 12);
  for (const x of [988, 1076]) ctx.fillRect(x, 530, 10, 16);
  ctx.fillStyle = '#0d0b0a';
  rrect(ctx, 1004, 458, 64, 50, 6);
  ctx.fill();
}

/** Paints the unchanging room into a fresh canvas made by `makeCanvas`. */
export function paintRoom(makeCanvas, rng) {
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  paintCeilingAndWalls(ctx, rng);
  paintWainscot(ctx);
  paintFloor(ctx, rng);
  paintGlazingFrame(ctx);
  paintSideWindow(ctx);
  paintNiche(ctx);
  paintDesk(ctx);
  paintTube(ctx);
  paintShelfAndStove(ctx);
  return c;
}

function drawChart(ctx, s) {
  ctx.save();
  ctx.translate(72, 192);
  if (s.f.niche) {
    // rolled up like a blind, showing the niche beneath
    ctx.beginPath();
    ctx.rect(-4, -4, 190, 40);
    ctx.clip();
  }
  ctx.fillStyle = lin(ctx, 0, 0, 180, 150, ['#e9dcb8', '#d6c294', '#c2a874']);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.fillRect(0, 0, 182, 152);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, 170, 140);
  // coastline, soundings and Gull Rock with its inked nest
  ctx.beginPath();
  ctx.moveTo(8, 40);
  ctx.bezierCurveTo(50, 30, 60, 80, 30, 110);
  ctx.bezierCurveTo(20, 130, 60, 140, 70, 146);
  ctx.strokeStyle = '#5a6b4a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,110,120,0.25)';
  ctx.fillRect(70, 10, 104, 134);
  for (let i = 0; i < 9; i++) ctx.fillRect(84 + (i % 3) * 30, 24 + Math.floor(i / 3) * 34, 3, 3);
  ellipse(ctx, 132, 92, 14, 9, '#6b5a44');
  ctx.strokeStyle = '#3a2410';
  ctx.beginPath();
  ctx.arc(132, 86, 6, 0, Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#3a2410';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('Gull Rock', 108, 116);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('GREYHOOK SHOALS', 34, 22);
  // compass rose
  poly(ctx, [40, 70, 44, 84, 40, 98, 36, 84], '#7a2e22');
  poly(ctx, [26, 84, 40, 80, 54, 84, 40, 88], '#3a2410');
  ctx.restore();
  if (s.f.niche) {
    ctx.fillStyle = lin(ctx, 0, 228, 0, 246, ['#9a7a48', '#f0e2bc', '#b89a64', '#6a4a24']);
    rrect(ctx, 66, 228, 194, 18, 9);
    ctx.fill();
    line(ctx, 86, 246, 92, 262, '#c8a060', 1.5);
    ellipse(ctx, 93, 265, 3, 3, '#e8c060');
  }
  for (const [x, y] of [[72, 192], [252, 192]]) ellipse(ctx, x, y, 4, 4, '#e8c060');
}

function drawLogbook(ctx) {
  ellipse(ctx, 176, 446, 70, 6, 'rgba(10,5,2,0.4)');
  poly(ctx, [110, 444, 176, 446, 176, 424, 116, 420], '#efe4c8', '#5a3a1a', 1.5);
  poly(ctx, [176, 446, 244, 442, 238, 418, 176, 424], '#f6ecd4', '#5a3a1a', 1.5);
  for (let i = 0; i < 4; i++) {
    line(ctx, 124 + i, 428 + i * 4, 168, 430 + i * 4, 'rgba(60,40,30,0.55)', 1);
    line(ctx, 184, 430 + i * 4, 232 - i, 426 + i * 4, 'rgba(60,40,30,0.55)', 1);
  }
  line(ctx, 176, 424, 176, 446, '#7a2e22', 3);
}

function drawOilCan(ctx) {
  ctx.save();
  ctx.translate(1062, 254);
  ellipse(ctx, 0, 0, 26, 4, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = lin(ctx, -22, 0, 22, 0, ['#5a1a10', '#c2482c', '#ff9a6a', '#8a2a18']);
  rrect(ctx, -20, -40, 40, 40, 8);
  ctx.fill();
  poly(ctx, [-12, -38, -36, -64, -32, -66, -6, -40], '#a83a22');
  ctx.beginPath();
  ctx.arc(20, -22, 11, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#7a2414';
  ctx.lineWidth = 5;
  ctx.stroke();
  ellipse(ctx, 0, -42, 9, 4, brass(ctx, -9, 9));
  ctx.restore();
}

function drawMatches(ctx) {
  ctx.fillStyle = lin(ctx, 0, 380, 0, 398, ['#e8d9a8', '#b8a070']);
  ctx.fillRect(1052, 382, 42, 16);
  ctx.fillStyle = '#b8322a';
  ctx.fillRect(1052, 382, 42, 5);
  ctx.fillStyle = '#2a4a7a';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('STORM', 1060, 396);
  line(ctx, 1088, 384, 1102, 372, '#e8c890', 2.5);
  ellipse(ctx, 1103, 371, 3, 3, '#c0302a');
}

/** Story-dependent props, plus the small flames (candle and stove). */
export function drawProps(ctx, s, t) {
  const f = s.f;
  if (!f.key) {
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(152, 296, 26, 12);
    gear(ctx, 172, 300, 6, 6, 0, brass(ctx, 166, 178));
  }
  drawChart(ctx, s);
  drawLogbook(ctx);
  if (!f.oilTaken) drawOilCan(ctx);
  if (!f.matchesTaken) drawMatches(ctx);
  // candle flame and stove fire flicker deterministically with time
  const fl = Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3) * 0.5;
  ctx.fillStyle = rad(ctx, 66, 396, 14, ['#fff8d0', '#ffb030', 'rgba(255,120,0,0)']);
  ctx.beginPath();
  ctx.ellipse(66, 394 + fl, 5, 11 + fl, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rad(ctx, 1036, 498, 40, ['#ffe08a', '#ff7a1a', '#9a2a08', '#300']);
  ctx.fillRect(1006, 460, 60, 46);
  for (let i = 0; i < 5; i++) line(ctx, 1010 + i * 13, 460, 1010 + i * 13, 506, '#141210', 4);
}
