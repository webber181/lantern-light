// Spoken lines: the queue shown at the bottom of the screen, and Elias, the old keeper down the
// speaking tube, whose words depend on what Mara has already done (s.f flags and s.mem memories).
import { BOAT_SECONDS } from './config.js';

export const SPEAKERS = { mara: 'Mara', elias: 'Elias, via the tube' };

const lineTime = (text) => 1.8 + text.length * 0.045;

export function say(s, who, text) {
  const line = { who, text, age: 0, dur: lineTime(text) };
  if (!s.line) s.line = line;
  else s.queue.push(line);
}

/** A new action interrupts whatever was still being said. */
export function interrupt(s) {
  s.line = null;
  s.queue.length = 0;
}

export function skipLine(s) {
  s.line = s.queue.shift() || null;
}

export function stepDialogue(s, dt) {
  if (!s.line) return;
  s.line.age += dt;
  if (s.line.age >= s.line.dur) skipLine(s);
}

/** Characters of the current line revealed so far (a quick typewriter). */
export const revealed = (line) => Math.min(line.text.length, Math.floor(line.age * 70));

/** Elias answers the speaking tube; he remembers what Mara has done and what he has heard. */
export function eliasTalk(s) {
  const f = s.f, m = s.mem;
  m.talks++;
  const late = s.time > BOAT_SECONDS * 0.7;
  if (late && m.talks % 2) say(s, 'elias', "Don't stand there chattering, lass! I can hear that boat's engine from my bed!");
  if (m.talks === 1) {
    say(s, 'elias', "Mara? Thank the tides. My knee won't take the stairs - the lamp is yours tonight.");
    say(s, 'elias', 'I hid the spare winding key somewhere clever. I wrote where in the logbook.');
  } else if (!f.key) {
    say(s, 'elias', f.read
      ? "Where the gulls nest, I wrote? Think like a gull, lass. Look at that old chart of mine."
      : "Read my logbook on the desk. My memory's a sieve, so I write everything down.");
  } else if (!f.drawer) {
    say(s, 'elias', 'That brass key opens the clockwork drawer at the lamp\'s foot. Same key winds her.');
  } else if (!f.oiled) {
    say(s, 'elias', m.grind
      ? `You've ground those gears ${m.grind > 1 ? m.grind + ' times' : 'once'} already. Oil! The can's on the shelf.`
      : 'Those gears have been dry since the summer. Oil them before you wind, mind.');
  } else if (!f.wound) {
    say(s, 'elias', 'Oiled? Good work, lass. Now wind her with the key - thirty turns, steady.');
  } else if (!f.lit) {
    say(s, 'elias', f.matchesTaken
      ? (m.early ? 'Turning now, so NOW strike that match. You remembered what I said!' : 'Strike that match, Mara! Quick now!')
      : 'Matches are on the mantel over the stove. Go, go!');
  } else {
    say(s, 'elias', 'Greyhook burns bright. I always knew you had the keeper in you.');
  }
}

/** When Mara has been stuck a while, Elias calls up the tube unasked with a gentle nudge. */
export function eliasNudge(s) {
  const f = s.f;
  const line = !f.read ? 'Mara? If you\'re stuck, lass, my logbook on the desk knows more than I do.'
    : !f.key ? 'Still hunting? Gulls nest on Gull Rock - and Gull Rock is on my old chart.'
      : !f.drawer ? 'Try that brass key in the lamp, at the drawer by its foot.'
        : !f.oiled ? (f.oilTaken ? 'You have the oil can, I hope? Give those gears a drink.' : 'The oil can is on the shelf by the stove. Oil, then wind.')
          : !f.wound ? 'The key again now, lass. Wind the clockwork.'
            : 'A match, Mara! From the mantel, onto the lamp!';
  say(s, 'elias', line);
}

/** Things Elias hears through the tube and comments on unasked. */
export function eliasReacts(s, what) {
  const m = s.mem;
  const lines = {
    key: m.talks ? "That's my hiding spot! You found it. Mind, those gears are dry - oil before you wind."
      : "Is that you rummaging behind my chart, Mara? Clever lass. Oil the gears before you wind!",
    grind: m.grind > 1 ? 'Still grinding! The OIL, Mara. The can on the shelf!'
      : 'I heard that grinding from down here! Oil first, or you\'ll strip her teeth.',
    oiled: m.grind ? 'Hear that? Smooth as a seal now - not like that grinding earlier. Wind her up!'
      : "Hear that? Smooth as a seal. Now wind her up with the key.",
    wound: 'She\'s turning! I can hear the hum through the pipe. Now a match to the wick, quick!',
    early: 'Not a still light, lass! A fixed light reads as the harbour - they\'d steer straight onto the rocks.',
    lit: m.grind || m.early ? 'There she blazes! Bit of grinding along the way, but you did it, Mara.'
      : 'There she blazes! Not one wrong turn. You did it, Mara. Greyhook\'s eye is open.',
  };
  say(s, 'elias', lines[what]);
}
