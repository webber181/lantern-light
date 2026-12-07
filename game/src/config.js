// Shared constants: logical canvas size, timings, room layout, fonts and palette.
export const W = 1280;
export const H = 720;
export const STEP = 1 / 60;
/** Seconds before the boat reaches Gull Rock. */
export const BOAT_SECONDS = 360;
export const WALK_SPEED = 440;
/** The strip of floor Mara can walk on (feet positions). */
export const FLOOR = { x0: 60, x1: 1220, y0: 548, y1: 596 };
/** Top of the bottom HUD panel; the scene is painted above it. */
export const HUD_Y = 604;
/** Seconds the lit lamp blazes before the ending card appears. */
export const WIN_DELAY = 4.5;
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
export const TITLE_FONT = 'Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif';
export const COL = {
  brass: '#e0a948', brassDark: '#7a5220', mara: '#f5c22c', elias: '#8fd6ea',
  ink: '#f6ecd4', dim: '#b9ad94', gold: '#ffd889',
};
export const STAGES = ['Dark', 'Oiled', 'Wound', 'Lit'];
/** Back glazing band behind the lamp, and the gallery window on the right wall. */
export const GLAZING = { x: 340, y: 72, w: 600, h: 330 };
export const SIDE_WINDOW = { x: 1150, y: 168, w: 104, h: 232 };
/** Where the lamp's lens sits (centre x, centre y). */
export const LENS = { x: 640, y: 272 };
