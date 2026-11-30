// Input: drag a ring with the mouse, or pick a ring with 1, 2, 3 and
// turn it with the arrow keys. Nothing is fast; a drag follows the
// pointer, and keys turn at a gentle fixed pace.
import { KEY_TURN_SPEED, RING_KEYS } from './config.js';
import { angleDistance, turnRing } from './rings.js';

export function createInput(canvas, rings, onFirstGesture, geometry) {
  let selected = 2; // the lantern ring, the outermost, is picked first
  let dragging = null; // { index, lastAngle }
  const keysHeld = new Set();

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - geometry.centerX;
    const y = event.clientY - rect.top - geometry.centerY;
    return Math.atan2(x, -y); // 0 at the top, clockwise, matching the rings
  }

  function pointerRadius(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - geometry.centerX;
    const y = event.clientY - rect.top - geometry.centerY;
    return Math.hypot(x, y);
  }

  function ringAt(radius) {
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < geometry.radii.length; i++) {
      const d = Math.abs(radius - geometry.radii[i]);
      if (d < bestDistance) {
        bestDistance = d;
        best = i;
      }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', (event) => {
    onFirstGesture();
    const index = ringAt(pointerRadius(event));
    selected = index;
    dragging = { index, lastAngle: pointerAngle(event) };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const now = pointerAngle(event);
    const delta = angleDistance(dragging.lastAngle, now);
    dragging.lastAngle = now;
    turnRing(rings, dragging.index, delta);
  });

  canvas.addEventListener('pointerup', () => {
    dragging = null;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      selected = RING_KEYS.indexOf(event.key);
      onFirstGesture();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'A' || event.key === 'd' || event.key === 'D') {
      keysHeld.add(event.key);
      onFirstGesture();
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keysHeld.delete(event.key);
  });
  window.addEventListener('blur', () => {
    keysHeld.clear();
  });

  // Turn the picked ring for keys held this frame.
  function update(dt) {
    let direction = 0;
    if (keysHeld.has('ArrowLeft') || keysHeld.has('a') || keysHeld.has('A')) direction -= 1;
    if (keysHeld.has('ArrowRight') || keysHeld.has('d') || keysHeld.has('D')) direction += 1;
    if (direction !== 0) turnRing(rings, selected, direction * KEY_TURN_SPEED * dt);
  }

  return { update, get selected() { return selected; } };
}
