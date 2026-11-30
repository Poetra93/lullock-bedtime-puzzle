// Shot staging for screenshots: ?shot=start|dimmed|breath (with
// &seed=N) paints one moment of a session and sets window.__shotReady,
// so a screenshot catches the scene exactly as the player would see it.
// This is only staging for pictures; the game itself runs free.
import { DIM_MAX } from './config.js';
import { angleDistance } from './rings.js';

function setWordDim(words, dim) {
  const faded = String(1 - dim * 0.6);
  words.title.style.opacity = faded;
  words.hint.style.opacity = faded;
  words.keys.style.opacity = faded;
}

export function stageShot(params, rings, session, words) {
  const shot = params.get('shot');
  if (!shot) return false;
  const state = session.state;

  if (shot === 'start') {
    // The opening: rings scattered, the night bright.
    state.phase = 'turning';
    state.dim = 0;
    setWordDim(words, 0);
  } else if (shot === 'dimmed') {
    // Late in the puzzle: the rings nearly home, the night well dimmed.
    state.phase = 'turning';
    state.dim = DIM_MAX * 0.85;
    setWordDim(words, state.dim);
    for (const ring of rings) {
      const d = angleDistance(ring.angle, 0);
      ring.angle = d * 0.12; // almost home, still a little turning left
      ring.settled = false;
      ring.settling = 0;
    }
  } else if (shot === 'breath') {
    // The closing cue: rings home, mid in-breath, night fully dimmed.
    state.phase = 'breathing';
    state.dim = 1;
    setWordDim(words, 1);
    words.hint.textContent = 'All three rest together. Now, just breathe.';
    words.keys.textContent = '';
    words.breath.textContent = 'breathe in';
    for (const ring of rings) {
      ring.angle = 0;
      ring.settled = true;
    }
    state.breathT = 0.25; // halfway through the in-breath
    state.breathsDone = 1;
  } else {
    return false;
  }
  return true;
}
