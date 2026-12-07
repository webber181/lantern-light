// The game state and its rules over time: screens, Mara's walking, the boat timer, lightning,
// the lamp's hum and the win/fail checks. No drawing and no browser APIs live here; step()
// advances one fixed step and queues sound cues in s.events for the caller.
import { BOAT_SECONDS, FLOOR, HUD_Y, WALK_SPEED, WIN_DELAY } from './config.js';
import { createRng } from './rng.js';
import { byId, hotspotAt } from './hotspots.js';
import { slotAt, toggleSlot } from './inventory.js';
import { interact } from './puzzles.js';
import { eliasNudge, interrupt, say, skipLine, stepDialogue } from './dialogue.js';

export const HINT_BUTTON = { x: 1012, y: HUD_Y + 58, w: 112, h: 48 };
export const SOUND_BUTTON = { x: 1136, y: HUD_Y + 58, w: 120, h: 48 };
const inRect = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

export function createWorld(seed) {
  const s = { seed, screen: 'title', anim: 0, events: [] };

  function reset() {
    const rng = createRng(seed);
    Object.assign(s, {
      rng, time: 0, litAnim: null, used: 0, hints: 0, inv: [], sel: null, line: null, queue: [],
      inset: false, insetAge: 0, hum: 0, flash: 0, nextFlash: 4 + rng() * 6, thunderIn: -1,
      nextHorn: 30, ping: null, pending: null, endAge: 0, litHold: 0, sig: 0, stuck: 0,
      mara: { x: 796, y: 588, tx: 796, ty: 588, face: -1, phase: 0, moving: false, reach: 0, idle: 0 },
      f: { read: false, niche: false, key: false, drawer: false, oiled: false, wound: false, lit: false, oilTaken: false, matchesTaken: false },
      mem: { talks: 0, grind: 0, early: 0, chart: 0 },
    });
  }

  function start() {
    reset();
    s.screen = 'play';
    say(s, 'mara', 'The great lamp is dark - and there are boat lights out past Gull Rock.');
    say(s, 'elias', 'Mara? MARA! Are you up there? Talk to me through the tube, lass!');
    s.events.push('start');
  }

  function walkTo(x, y) {
    const m = s.mara;
    m.tx = Math.max(FLOOR.x0, Math.min(FLOOR.x1, x));
    m.ty = Math.max(FLOOR.y0, Math.min(FLOOR.y1, y));
  }

  /** Walk to hotspot `id` and use it with `item` (or bare-handed) on arrival. */
  function goUse(id, item) {
    const h = byId(id);
    s.pending = { id, item };
    walkTo(h.walk[0], h.walk[1]);
  }

  function hint() {
    if (s.f.read) goUse('logbook', null);
    else { interrupt(s); say(s, 'mara', 'Elias always writes everything in his logbook, on the desk. I should read it.'); s.hints++; }
  }

  /** A click (or Enter) at logical position x, y. Returns true when it did something. */
  function click(x, y) {
    if (s.screen !== 'play') {
      if (s.screen === 'title' || s.endAge > 0.8) start();
      return true;
    }
    s.ping = { x, y, age: 0 };
    if (s.inset) { s.inset = false; return true; }
    if (y >= HUD_Y) {
      const i = slotAt(x, y);
      if (i >= 0) toggleSlot(s, i);
      else if (inRect(HINT_BUTTON, x, y)) hint();
      else if (inRect(SOUND_BUTTON, x, y)) s.events.push('mute');
      else skipLine(s);
      return true;
    }
    const h = hotspotAt(x, y);
    if (h && s.pending && s.pending.id === h.id && s.mara.moving) {
      // clicking the same spot again skips the walk
      s.mara.x = s.mara.tx;
      s.mara.y = s.mara.ty;
      return true;
    }
    if (h) { goUse(h.id, s.sel); return true; }
    s.pending = null;
    walkTo(x, Math.max(y, FLOOR.y0));
    return true;
  }

  function stepMara(dt) {
    const m = s.mara;
    const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
    m.reach = Math.max(0, m.reach - dt);
    if (d > 1) {
      const k = Math.min(1, (WALK_SPEED * dt) / d);
      m.x += dx * k;
      m.y += dy * k;
      if (Math.abs(dx) > 2) m.face = dx > 0 ? 1 : -1;
      const beat = Math.floor(m.phase / Math.PI);
      m.phase += dt * 11;
      if (Math.floor(m.phase / Math.PI) !== beat) s.events.push('step');
      m.moving = true;
      m.idle = 0;
      return;
    }
    m.moving = false;
    m.idle += dt;
    if (s.pending) {
      const { id, item } = s.pending;
      const h = byId(id);
      s.pending = null;
      m.face = h.x + h.w / 2 >= m.x ? 1 : -1;
      interact(s, id, item);
    }
  }

  function stepWeather(dt) {
    s.flash = Math.max(0, s.flash - dt * 2.6);
    if (s.anim >= s.nextFlash) {
      s.flash = 1;
      s.nextFlash = s.anim + 8 + s.rng() * 10;
      s.thunderIn = 0.6 + s.rng() * 1.2;
    }
    if (s.thunderIn > 0 && (s.thunderIn -= dt) <= 0) s.events.push('thunder');
  }

  function step(dt) {
    s.anim += dt;
    if (s.ping && (s.ping.age += dt) > 0.6) s.ping = null;
    if (s.screen === 'title') return;
    stepWeather(dt);
    stepDialogue(s, dt);
    const f = s.f;
    const humTarget = f.lit ? 1 : f.wound ? 0.65 : f.oiled ? 0.12 : 0;
    s.hum += (humTarget - s.hum) * Math.min(1, dt * 0.8);
    if (s.screen !== 'play') { s.endAge += dt; return; }
    if (s.inset) s.insetAge += dt;
    stepMara(dt);
    // a player stuck for a while gets an unasked nudge from Elias
    const sig = Object.values(f).filter(Boolean).length * 10 + s.inv.length;
    if (sig !== s.sig) { s.sig = sig; s.stuck = 0; }
    if (!s.line && !s.mara.moving && !s.inset && (s.stuck += dt) > 38) {
      s.stuck = -25;
      eliasNudge(s);
      s.events.push('whistle');
    }
    if (f.lit) {
      if ((s.litHold += dt) >= WIN_DELAY) {
        s.screen = 'won';
        s.endAge = 0;
        s.events.push('won');
      }
      return;
    }
    s.time += dt;
    if (s.time >= s.nextHorn) { s.nextHorn += 45; s.events.push('foghorn'); }
    if (s.time >= BOAT_SECONDS) {
      s.screen = 'lost';
      s.endAge = 0;
      s.inset = false;
      interrupt(s);
      s.events.push('crash');
    }
  }

  reset();
  return { state: s, reset, start, click, step, goUse, hint };
}
