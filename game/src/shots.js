// The screenshot scenes behind ?shot=start|play|end. Each plays the real rules forward from a
// fresh world with scripted clicks (the same clicks a player makes), stepping fixed time steps,
// so the frame is what the game really looks like and a seed always gives the same frame.
import { STEP } from './config.js';
import { byId, centre } from './hotspots.js';
import { slotRect } from './inventory.js';

function stepFor(world, seconds) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) world.step(STEP);
}

function clickSpot(world, id) {
  world.click(...centre(byId(id)));
  const s = world.state;
  for (let i = 0; i < 900 && (s.pending || s.mara.moving); i++) world.step(STEP);
  stepFor(world, 3);
}

function clickItem(world, id) {
  const r = slotRect(world.state.inv.indexOf(id));
  world.click(r.x + r.w / 2, r.y + r.h / 2);
}

const FIND_KEY = ['logbook', 'oil', 'chart'];
const LIGHT_LAMP = ['matches', 'key', 'lamp', 'oil', 'lamp', 'key', 'lamp', 'matches', 'lamp'];

function play(world, steps) {
  let holding = false;
  for (const id of steps) {
    if (world.state.inv.includes(id) && !holding) { clickItem(world, id); holding = true; continue; }
    holding = false;
    clickSpot(world, id);
  }
}

/** Stages scene `name`; returns the UI state (pointer, hover, reveal) to draw it with. */
export function stageShot(name, world) {
  const s = world.state;
  const ui = { pointer: false, hover: null, reveal: false, muted: false, mx: 0, my: 0 };
  if (name === 'start') {
    stepFor(world, 3);
    return ui;
  }
  world.start();
  play(world, FIND_KEY);
  if (name === 'end') {
    play(world, LIGHT_LAMP);
    for (let i = 0; i < 3000 && s.screen === 'play'; i++) world.step(STEP);
    stepFor(world, 2.2);
    return ui;
  }
  // play: Mara by the desk with the key just found; Elias reacts while she holds the key over the lamp
  for (let i = 0; i < 900 && s.line && s.line.who !== 'elias'; i++) world.step(STEP);
  stepFor(world, 1.8);
  clickItem(world, 'key');
  return { ...ui, pointer: true, hover: byId('lamp'), reveal: true, mx: 668, my: 236 };
}
