// A tiny seeded random, so a screenshot seed stages the same scattered sky.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
