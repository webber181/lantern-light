// Composes one frame: storm outside, the painted room, props, lamp, Mara, lighting, then the
// HUD and whichever screen is up. The room painting is cached per seed; everything else is
// drawn from the state and its clock, so a frame depends only on (seed, state).
import { GLAZING, H, SIDE_WINDOW, W } from './config.js';
import { createRng } from './rng.js';
import { paintRoom, drawProps } from './scene.js';
import { drawGlassRain, drawOutside, makeClouds } from './outside.js';
import { drawLamp, drawLampLight } from './lamp.js';
import { drawMara } from './mara.js';
import { applyLighting } from './lighting.js';
import { drawBottomPanel, drawCursor, drawHotspots, drawPing, drawTopBar } from './hud.js';
import { drawEnding, drawFail, drawInset, drawTitle } from './screens.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const rng = createRng(seed ^ 0x5eed);
  const room = paintRoom(makeCanvas, rng);
  const clouds = makeClouds(rng);
  const shade = makeCanvas(W, H);
  const view = { scale: 1, ox: 0, oy: 0 };

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.round(canvas.clientWidth * dpr) || W, ch = Math.round(canvas.clientHeight * dpr) || H;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    view.scale = Math.min(cw / W, ch / H);
    view.ox = (cw - W * view.scale) / 2;
    view.oy = (ch - H * view.scale) / 2;
    view.dpr = dpr;
  }

  /** Client (CSS pixel) coordinates to logical 1280x720 coordinates. */
  function toLogical(cx, cy) {
    const b = canvas.getBoundingClientRect(), d = view.dpr || 1;
    return [((cx - b.left) * d - view.ox) / view.scale, ((cy - b.top) * d - view.oy) / view.scale];
  }

  function maraPose(s) {
    const m = s.mara;
    if (m.moving) return 'walk';
    if (s.f.lit && s.screen !== 'title') return 'cheer';
    return m.reach > 0 ? 'reach' : 'idle';
  }

  function draw(s, ui) {
    fit();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    drawOutside(ctx, GLAZING, s, clouds, 1, true);
    drawOutside(ctx, SIDE_WINDOW, s, clouds, 0.5, false);
    ctx.drawImage(room, 0, 0, W, H);
    drawGlassRain(ctx, GLAZING, s.anim, 90);
    drawGlassRain(ctx, SIDE_WINDOW, s.anim, 24);
    drawProps(ctx, s, s.anim);
    drawLamp(ctx, s);
    drawMara(ctx, s.mara, s.anim, maraPose(s));
    applyLighting(ctx, shade, s);
    drawLampLight(ctx, s);
    const playing = s.screen === 'play';
    if (playing && !s.inset) {
      drawHotspots(ctx, s, ui.hover, ui.reveal);
      drawPing(ctx, s);
    }
    if (s.screen === 'title') drawTitle(ctx, s);
    else if (s.screen === 'won') drawEnding(ctx, s);
    else if (s.screen === 'lost') drawFail(ctx, s);
    else {
      if (s.inset) drawInset(ctx, s, clouds);
      drawTopBar(ctx, s);
      drawBottomPanel(ctx, s, ui);
    }
    if (ui.pointer) drawCursor(ctx, s, playing && !s.inset ? ui : { ...ui, hover: null });
    ctx.restore();
  }

  return { draw, toLogical };
}
