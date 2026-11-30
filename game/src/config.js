// Lullock's constants: one slow puzzle, three rings, no hurry anywhere.
// Angles are radians, measured clockwise from the top (the quiet line).
export const SLOTS_PER_RING = 8;
export const SNAP_WINDOW = 0.14; // a ring this close to rest drifts home on its own
export const SETTLE_TIME = 1.6; // seconds a ring takes to drift the last little way home
export const KEY_TURN_SPEED = 0.45; // radians per second while an arrow key is held
export const DRAG_SMOOTHING = 0.18; // how softly a dragged ring follows the pointer
export const BREATH_SECONDS = 6; // one slow breath: 3 s in, 3 s out
export const BREATHS_TO_SLEEP = 3; // breaths before the good-night line
export const DIM_MAX = 0.62; // how dark the night gets before the breathing cue
export const RING_NAMES = ['moon', 'star', 'lantern'];
export const RING_KEYS = ['1', '2', '3'];

// Calm colours, kept readable as the scene darkens.
export const COLORS = {
  skyTop: '#1b2247',
  skyBottom: '#0d1126',
  nightVeil: '#070a18',
  track: 'rgba(190, 200, 235, 0.20)',
  guide: 'rgba(242, 233, 212, 0.55)',
  moon: '#f2e9d4',
  star: '#cfd8f2',
  lantern: '#f5c86e',
  lanternGlow: 'rgba(245, 200, 110, 0.35)',
  mote: 'rgba(205, 214, 238, 0.75)',
  breathRing: 'rgba(242, 233, 212, 0.7)',
};
