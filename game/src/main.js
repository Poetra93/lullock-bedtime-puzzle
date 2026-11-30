// Boot and the one loop: read input, advance the session in small
// fixed steps, and paint what is there. A staged screenshot (?shot=)
// paints its scene and stops, instead of running the loop.
import { createRandom } from './random.js';
import { createRings } from './rings.js';
import { createLullaby } from './audio.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSession } from './session.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('sky');
const words = {
  title: document.getElementById('title'),
  hint: document.getElementById('hint'),
  keys: document.getElementById('keys'),
  breath: document.getElementById('breath'),
  goodnight: document.getElementById('goodnight'),
};
const status = document.getElementById('status');

const random = createRandom(seed);
const stars = Array.from({ length: 70 }, () => ({
  x: random(),
  y: random() * 0.7,
  size: 0.002 + random() * 0.004,
  speed: 0.3 + random() * 0.7,
  phase: random() * Math.PI * 2,
}));

const rings = createRings(random);
const lullaby = createLullaby();
const renderer = createRenderer(canvas, stars);
const session = createSession(rings, lullaby, words);
const geometry = {
  get centerX() { return renderer.geometry().centerX; },
  get centerY() { return renderer.geometry().centerY; },
  get radii() { return renderer.geometry().radii; },
};
const input = createInput(canvas, rings, () => lullaby.begin(), geometry);

function announce() {
  const settled = rings.filter((ring) => ring.settled).length;
  status.textContent = session.state.phase === 'turning'
    ? `${settled} of 3 rings rest on the quiet line.`
    : session.state.phase === 'breathing'
      ? 'Breathe in, breathe out.'
      : 'Good night.';
}

renderer.resize();
window.addEventListener('resize', () => renderer.resize());

const staged = stageShot(params, rings, session, words);

// A read-only window into the session, for smoke tests and screenshots:
// the phase, the dim, and each ring's angle and whether it rests home.
window.__lullockState = () => ({
  phase: session.state.phase,
  dim: session.state.dim,
  breathsDone: session.state.breathsDone,
  angles: rings.map((ring) => ring.angle),
  settled: rings.map((ring) => ring.settled),
});

if (staged) {
  // A staged shot: paint the scene twice and say it is ready.
  renderer.render(session.state, session.state.time);
  renderer.render(session.state, session.state.time);
  announce();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let announced = 0;
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    let left = elapsed;
    while (left > 0) {
      const dt = Math.min(left, STEP);
      input.update(dt);
      session.update(dt);
      left -= dt;
    }
    renderer.render(session.state, session.state.time);
    announced += elapsed;
    if (announced > 2) {
      announced = 0;
      announce();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
