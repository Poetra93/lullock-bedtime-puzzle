// The three rings: moon (inner), star (middle), lantern (outer). Each ring
// turns around the sleeping moon at the centre. Slot 0 of a ring is its
// home piece; a ring rests when its home piece sits on the quiet line at
// the top. Angles wrap, so turning is endless and never wrong.
import { SLOTS_PER_RING, SNAP_WINDOW, SETTLE_TIME } from './config.js';

const TAU = Math.PI * 2;

// Shortest signed distance from one angle to another, in (-PI, PI].
export function angleDistance(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

export function createRings(random) {
  // Start scattered, but never already home: each ring begins at least
  // a quarter turn away from the quiet line, so there is a puzzle to play.
  const rings = [];
  for (let i = 0; i < 3; i++) {
    let angle = (random() - 0.5) * TAU;
    if (Math.abs(angleDistance(angle, 0)) < Math.PI / 2) angle += Math.PI;
    rings.push({ angle, settling: 0, settled: false, chimed: false });
  }
  return rings;
}

// How close one ring is to rest: 1 when home, 0 when a quarter turn away.
export function ringCloseness(ring) {
  const d = Math.abs(angleDistance(ring.angle, 0));
  return Math.max(0, 1 - d / (Math.PI / 2));
}

export function ringsProgress(rings) {
  return (ringCloseness(rings[0]) + ringCloseness(rings[1]) + ringCloseness(rings[2])) / 3;
}

export function allSettled(rings) {
  return rings.every((ring) => ring.settled);
}

// Advance one frame: a ring inside the snap window drifts home on its own,
// slowly, and rings the chime once as it arrives.
export function updateRings(rings, dt, onSettle) {
  for (const ring of rings) {
    if (ring.settled) continue;
    const d = angleDistance(ring.angle, 0);
    if (Math.abs(d) <= SNAP_WINDOW) {
      ring.settling += dt / SETTLE_TIME;
      const t = Math.min(ring.settling, 1);
      const ease = 1 - (1 - t) * (1 - t);
      ring.angle = d * (1 - ease);
      if (t >= 1) {
        ring.angle = 0;
        ring.settled = true;
        if (!ring.chimed) {
          ring.chimed = true;
          onSettle();
        }
      }
    } else {
      ring.settling = 0;
    }
  }
}

// Turn a ring by a small step, from a drag or a held key. A ring that
// has settled home stays home: rest, once found, is not undone.
export function turnRing(rings, index, delta) {
  const ring = rings[index];
  if (ring.settled) return;
  ring.angle = ((ring.angle + delta + Math.PI) % TAU + TAU) % TAU - Math.PI;
}
