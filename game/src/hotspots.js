// The clickable places in the lamp room: where each one is, where Mara stands to use it, its
// label (which changes with the story) and the verb the cursor shows for it.
import { ITEMS } from './inventory.js';

export const HOTSPOTS = [
  { id: 'lamp', x: 524, y: 92, w: 232, h: 456, walk: [796, 588] },
  { id: 'logbook', x: 96, y: 404, w: 160, h: 56, walk: [336, 582] },
  { id: 'chart', x: 64, y: 184, w: 196, h: 168, walk: [300, 562] },
  { id: 'tube', x: 278, y: 220, w: 62, h: 150, walk: [392, 570] },
  { id: 'oil', x: 1026, y: 188, w: 80, h: 66, walk: [1010, 572] },
  { id: 'matches', x: 1040, y: 360, w: 66, h: 40, walk: [1030, 586] },
  { id: 'window', x: 1140, y: 156, w: 124, h: 256, walk: [1140, 590] },
];

export const byId = (id) => HOTSPOTS.find((h) => h.id === id);

export function hotspotLabel(h, s) {
  const f = s.f;
  switch (h.id) {
    case 'lamp': return 'Great lamp';
    case 'logbook': return f.read ? 'Logbook (hint)' : 'Logbook';
    case 'chart': return f.niche ? 'Gull niche' : 'Wall chart';
    case 'tube': return 'Speaking tube to Elias';
    case 'oil': return f.oilTaken ? 'Shelf' : 'Oil can';
    case 'matches': return f.matchesTaken ? 'Mantel' : 'Matches';
    default: return 'Gallery window';
  }
}

/** The verb the cursor shows: what will answer back if you click here. */
export function hotspotVerb(h, s) {
  if (s.sel) return 'use';
  if (h.id === 'tube') return 'talk';
  if ((h.id === 'oil' && !s.f.oilTaken) || (h.id === 'matches' && !s.f.matchesTaken)) return 'take';
  if (h.id === 'chart' && s.f.read && !s.f.niche) return 'use';
  return 'look';
}

export function hotspotCaption(h, s) {
  const label = hotspotLabel(h, s);
  if (s.sel) return `Use ${ITEMS[s.sel].name} on ${label}`;
  const v = hotspotVerb(h, s);
  return { take: 'Take ', talk: 'Talk: ', use: 'Search ', look: 'Look at ' }[v] + label;
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (h.id === 'lamp') continue;
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  const l = HOTSPOTS[0];
  return x >= l.x && x < l.x + l.w && y >= l.y && y < l.y + l.h ? l : null;
}

export const centre = (h) => [h.x + h.w / 2, h.y + h.h / 2];
