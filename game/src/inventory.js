// Mara's satchel: the items, the slot layout of the inventory strip and the helpers that change it.
import { HUD_Y } from './config.js';

export const ITEMS = {
  note: { name: 'Logbook note' },
  oil: { name: 'Oil can' },
  key: { name: 'Brass key' },
  matches: { name: 'Matches' },
};

export const SLOTS = { n: 6, x: 352, y: HUD_Y + 52, w: 88, h: 60, gap: 10 };

export function slotRect(i) {
  return { x: SLOTS.x + i * (SLOTS.w + SLOTS.gap), y: SLOTS.y, w: SLOTS.w, h: SLOTS.h };
}

export function slotAt(x, y) {
  for (let i = 0; i < SLOTS.n; i++) {
    const r = slotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export const has = (s, id) => s.inv.includes(id);

export function addItem(s, id) {
  if (!has(s, id)) s.inv.push(id);
  s.events.push('pickup');
}

export function removeItem(s, id) {
  s.inv = s.inv.filter((it) => it !== id);
  if (s.sel === id) s.sel = null;
}

/** Click on slot i: select it, or deselect when it is already selected. */
export function toggleSlot(s, i) {
  const id = s.inv[i];
  if (!id) return;
  s.sel = s.sel === id ? null : id;
  s.events.push('select');
}
