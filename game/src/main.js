// Entry point: wires world, renderer, input and audio, and runs the fixed-step loop. With
// ?shot=start|play|end (&seed=N) it stages that scene instead, paints it and sets
// window.__shotReady for the screenshot tool.
import { STEP } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { HOTSPOTS, centre, hotspotAt } from './hotspots.js';
import { toggleSlot } from './inventory.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedArg = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedArg) ? seedArg : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const s = world.state;
const renderer = createRenderer(canvas, seed);

function runShot(name) {
  const ui = stageShot(name, world);
  let frames = 0;
  const paint = () => {
    renderer.draw(s, ui);
    if (++frames < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
}

function runGame() {
  const audio = createAudio();
  const ui = { pointer: false, hover: null, reveal: false, muted: false, mx: 640, my: 360 };
  let focus = -1, lastLine = null, lastScreen = '';

  const point = (x, y) => {
    ui.mx = x;
    ui.my = y;
    ui.pointer = true;
    ui.hover = s.screen === 'play' && !s.inset ? hotspotAt(x, y) : null;
  };
  const click = (x, y) => {
    audio.unlock();
    world.click(x, y);
    point(x, y);
  };
  createInput(canvas, renderer.toLogical, {
    point,
    click,
    leave: () => { ui.pointer = false; ui.hover = null; },
    cancel: () => { if (s.inset) s.inset = false; else s.sel = null; },
    cycle: (d) => {
      if (s.screen !== 'play') return;
      focus = (focus + d + HOTSPOTS.length) % HOTSPOTS.length;
      point(...centre(HOTSPOTS[focus]));
    },
    use: () => click(ui.mx, ui.my),
    slot: (i) => { if (s.screen === 'play') toggleSlot(s, i); },
    hint: () => { if (s.screen === 'play') world.hint(); },
    mute: () => { ui.muted = audio.toggleMute(); },
    reveal: (down, repeat) => {
      if (down && !repeat && s.screen !== 'play') click(ui.mx, ui.my);
      else ui.reveal = down && s.screen === 'play';
    },
  });

  let acc = 0, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) { world.step(STEP); acc -= STEP; }
    for (const ev of s.events) {
      if (ev === 'mute') ui.muted = audio.toggleMute();
      else audio.play(ev);
    }
    s.events.length = 0;
    audio.update(s);
    if (ui.pointer) point(ui.mx, ui.my);
    // screen readers hear each spoken line and screen change
    if (s.line !== lastLine || s.screen !== lastScreen) {
      lastLine = s.line;
      lastScreen = s.screen;
      status.textContent = s.screen === 'won' ? 'The boat turns away. Greyhook stands.'
        : s.screen === 'lost' ? 'The boat struck the rocks. Click to try again.'
          : s.line ? s.line.text : '';
    }
    renderer.draw(s, ui);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
