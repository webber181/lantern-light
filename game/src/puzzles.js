// The puzzle rules: what happens when Mara uses a hotspot bare-handed or with an item. Every wrong
// try gets a spoken reason drawn from the story, never a silent failure.
import { BOAT_SECONDS } from './config.js';
import { addItem, removeItem } from './inventory.js';
import { eliasReacts, eliasTalk, interrupt, say } from './dialogue.js';

const mara = (s, text) => say(s, 'mara', text);

/** The next step, as Mara reads it in the logbook margins. */
function hint(s) {
  const f = s.f;
  s.hints++;
  if (!f.key) return mara(s, '"Where the gulls nest"... Gull Rock is on the wall chart. Something behind it?');
  if (!f.drawer) return mara(s, 'The log says the spare key fits the clockwork drawer at the foot of the lamp.');
  if (!f.oiled) return mara(s, f.oilTaken ? '"Oil the gears before winding," it says. The oil can goes on the lamp.'
    : '"Oil the gears before winding." The oil can lives on the shelf by the stove.');
  if (!f.wound) return mara(s, 'Gears oiled. Now the brass key again, to wind the clockwork.');
  return mara(s, f.matchesTaken ? 'Wound and turning. A match on the lamp - now!' : 'Wound and turning. The matches are on the mantel.');
}

function findKey(s) {
  s.f.niche = s.f.key = true;
  removeItem(s, 'note');
  s.used++;
  addItem(s, 'key');
  mara(s, 'Gull Rock... where the gulls nest! Behind the chart - a niche, and a brass key wrapped in oilcloth.');
  eliasReacts(s, 'key');
}

function look(s, id) {
  const f = s.f;
  switch (id) {
    case 'logbook':
      if (!f.read) {
        f.read = true;
        addItem(s, 'note');
        mara(s, 'Elias\'s logbook. Last entry: "Spare winding key put away where the gulls nest."');
        return mara(s, "I'll copy that onto a scrap of paper. The note's in my satchel.");
      }
      return hint(s);
    case 'chart':
      if (f.niche) return mara(s, 'The niche is empty now - just a few old gull feathers.');
      if (f.read) return findKey(s);
      s.mem.chart++;
      return mara(s, s.mem.chart > 1 ? 'The chart\'s corner curls. The logbook might say why Elias drew that nest.'
        : 'A chart of the Greyhook shoals. Someone inked a tiny nest on Gull Rock.');
    case 'oil':
      if (f.oilTaken) return mara(s, 'Jars of nails, a coil of tarred rope and a spare chimney glass.');
      f.oilTaken = true;
      addItem(s, 'oil');
      return mara(s, 'The oil can. Half full - it sloshes reassuringly.');
    case 'matches':
      if (f.matchesTaken) return mara(s, 'The mantel clock ticks on. Dawn feels very far away.');
      f.matchesTaken = true;
      addItem(s, 'matches');
      return mara(s, 'Storm matches from the mantel. Warm from the stove and bone dry.');
    case 'tube':
      s.events.push('whistle');
      return eliasTalk(s);
    case 'window': {
      s.inset = true;
      s.insetAge = 0;
      s.events.push('foghorn');
      const p = s.time / BOAT_SECONDS;
      return mara(s, f.lit ? 'The boat is turning away. They saw us!'
        : p < 0.5 ? 'A fishing boat, lamps swinging - heading straight for Gull Rock.'
          : p < 0.8 ? 'It is so much closer now. Hurry, Mara!' : 'They are nearly on the rocks!');
    }
    default:
      if (!f.drawer) return mara(s, 'The great lamp - dark and cold. Its clockwork drawer is locked tight.');
      if (!f.oiled) return mara(s, 'The gears in the drawer are bone dry. Winding them now would strip the teeth.');
      if (!f.wound) return mara(s, 'The gears glisten with oil. Now it needs winding.');
      return mara(s, 'The lens turns with a low hum. All it needs is a flame.');
  }
}

function useOnLamp(s, item) {
  const f = s.f;
  if (item === 'key') {
    if (!f.drawer) {
      f.drawer = true;
      s.used++;
      s.events.push('creak');
      mara(s, 'The key fits! With a groan, the clockwork drawer creaks open.');
      return mara(s, 'The gears inside are dull and dry.');
    }
    if (!f.oiled) {
      s.mem.grind++;
      s.events.push('grind');
      mara(s, 'Krrk! The dry gears grind and the key won\'t turn.');
      return eliasReacts(s, 'grind');
    }
    if (!f.wound) {
      f.wound = true;
      s.used++;
      s.events.push('wind');
      mara(s, 'Crank, crank, crank... the clockwork catches and the great lens begins to turn.');
      return eliasReacts(s, 'wound');
    }
    return mara(s, "It's fully wound. Any more and the spring could snap.");
  }
  if (item === 'oil') {
    if (!f.drawer) return mara(s, "I can't reach the gears - the clockwork drawer is locked.");
    f.oiled = true;
    s.used++;
    removeItem(s, 'oil');
    s.events.push('oil');
    mara(s, 'A drop on every gear and pivot. They gleam like new.');
    return eliasReacts(s, 'oiled');
  }
  if (item === 'matches') {
    if (!f.wound) {
      s.mem.early++;
      mara(s, f.oiled ? 'Not yet - the lens has to turn first.' : 'Not yet. The lamp won\'t turn - the clockwork isn\'t ready.');
      return eliasReacts(s, 'early');
    }
    f.lit = true;
    s.used++;
    s.litAnim = s.anim;
    removeItem(s, 'matches');
    s.events.push('lit');
    mara(s, 'Scratch... flare... the wick catches. LIGHT!');
    return eliasReacts(s, 'lit');
  }
  return mara(s, 'I already copied the note. It says the key is where the gulls nest - not in the lamp.');
}

const WRONG = {
  key: 'The key doesn\'t fit anything there.',
  oil: 'That doesn\'t need oiling. The lamp does.',
  matches: 'Fire belongs in one place in a lighthouse: the great lamp.',
  note: '"Where the gulls nest." Not here, I think.',
};
const SPECIAL = {
  'matches:logbook': "Burn thirty years of Elias's records? He'd haunt me.",
  'matches:window': 'The rain would drown a match before it even flared.',
  'oil:window': 'Oil on troubled waters only works in old sayings.',
  'key:tube': "Elias doesn't need winding up. He does that by himself.",
  'note:logbook': "I've already copied the entry. The note's right here.",
  'oil:tube': 'Elias says the tube squeaks. I think that is just Elias.',
};

/** Mara reaches hotspot `id` holding `item` (or nothing). */
export function interact(s, id, item) {
  interrupt(s);
  s.mara.reach = 0.5;
  if (!item) return look(s, id);
  s.sel = null;
  if (id === 'lamp') return useOnLamp(s, item);
  if (item === 'note' && id === 'chart' && !s.f.niche) return findKey(s);
  if (item === 'key' && id === 'chart') return mara(s, 'This key came from the niche. It belongs to the lamp now.');
  mara(s, SPECIAL[item + ':' + id] || WRONG[item]);
}
