// The session: one slow puzzle, then the breathing cue, then rest.
// Phases: 'turning' (the player turns the rings) -> 'breathing'
// (three slow breaths) -> 'goodnight' (the session rests). There is no
// score, no timer and no fail state; the only progress is the night
// dimming as the rings come home.
import { BREATHS_TO_SLEEP, BREATH_SECONDS, DIM_MAX } from './config.js';
import { allSettled, ringsProgress, updateRings } from './rings.js';

export function createSession(rings, lullaby, words) {
  const state = {
    rings,
    phase: 'turning',
    dim: 0,
    breathT: 0, // 0..1 across one breath (half in, half out)
    breathsDone: 0,
    time: 0,
  };

  function showBreath(text) {
    words.breath.textContent = text;
  }

  // The title and the instructions fade with the night; the breathing
  // cue and the good-night line stay bright enough to read in the dark.
  function applyWordDim() {
    const faded = String(1 - state.dim * 0.6);
    words.title.style.opacity = faded;
    words.hint.style.opacity = faded;
    words.keys.style.opacity = faded;
  }

  function update(dt) {
    state.time += dt;
    applyWordDim();
    if (state.phase === 'turning') {
      updateRings(rings, dt, () => lullaby.chime());
      const progress = ringsProgress(rings);
      // The night dims in step with the puzzle coming home, and the
      // sound quiets with it. Both move toward their target slowly so
      // there is never a sudden jump in light or volume.
      const targetDim = progress * DIM_MAX;
      state.dim += (targetDim - state.dim) * Math.min(1, dt * 0.5);
      lullaby.setDim(state.dim);
      if (allSettled(rings)) {
        state.phase = 'breathing';
        state.breathT = 0;
        state.breathsDone = 0;
        words.hint.textContent = 'All three rest together. Now, just breathe.';
        words.keys.textContent = '';
        showBreath('breathe in');
      }
    } else if (state.phase === 'breathing') {
      state.dim += (1 - state.dim) * Math.min(1, dt * 0.35);
      lullaby.setDim(state.dim);
      state.breathT += dt / BREATH_SECONDS;
      const inhale = state.breathT < 0.5;
      showBreath(inhale ? 'breathe in' : 'breathe out');
      if (state.breathT >= 1) {
        state.breathT = 0;
        state.breathsDone += 1;
        if (state.breathsDone >= BREATHS_TO_SLEEP) {
          state.phase = 'goodnight';
          showBreath('');
          words.goodnight.textContent = 'Good night.';
          words.title.textContent = '';
        }
      }
    } else {
      // goodnight: the scene rests, dim and quiet, until the player
      // reloads for another slow session.
      state.dim += (1 - state.dim) * Math.min(1, dt * 0.2);
      lullaby.setDim(state.dim);
    }
  }

  return { state, update };
}
