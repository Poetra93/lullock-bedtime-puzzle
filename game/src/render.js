// The night sky, painted on canvas: a deep gradient, faint stars that
// fade as the puzzle dims, three rings with their lanterns, stars and
// dream motes, the quiet line at the top, and the breathing circle that
// closes the session. Nothing flashes; every change is a slow fade.
import { COLORS, SLOTS_PER_RING } from './config.js';

const TAU = Math.PI * 2;

function pointOn(centerX, centerY, radius, angle) {
  return {
    x: centerX + radius * Math.sin(angle),
    y: centerY - radius * Math.cos(angle),
  };
}

function drawFourStar(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

function drawCrescent(ctx, x, y, size, color) {
  // A crescent as one even-odd path: the moon disc with a bite taken
  // out of it, painted in a single fill without erasing the sky.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.arc(x + size * 0.45, y - size * 0.2, size * 0.85, 0, TAU);
  ctx.fill('evenodd');
}

function drawLantern(ctx, x, y, size, color, glow) {
  if (glow > 0.01) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 3.2);
    halo.addColorStop(0, `rgba(245, 200, 110, ${glow})`);
    halo.addColorStop(1, 'rgba(245, 200, 110, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, size * 3.2, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.55, y - size * 0.4);
  ctx.lineTo(x + size * 0.55, y - size * 0.4);
  ctx.lineTo(x + size * 0.75, y + size * 0.5);
  ctx.lineTo(x - size * 0.75, y + size * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - size * 0.25, y - size * 0.75, size * 0.5, size * 0.35);
}

function drawMote(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.fill();
}

export function createRenderer(canvas, stars) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function geometry() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const base = Math.min(w, h);
    const centerX = w / 2;
    const centerY = h * 0.44;
    const unit = base * 0.335;
    return {
      centerX,
      centerY,
      radii: [unit * 0.52, unit * 0.76, unit * 1.0],
      width: w,
      height: h,
      base,
    };
  }

  // Draw one ring: its faint track, its eight pieces, and its home piece
  // drawn brighter so the eye can find it.
  function drawRing(geo, ring, index, dim, time) {
    const radius = geo.radii[index];
    const { centerX, centerY } = geo;
    const glow = 1 - dim * 0.7;
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, TAU);
    ctx.stroke();

    for (let slot = 0; slot < SLOTS_PER_RING; slot++) {
      const angle = ring.angle + (slot * TAU) / SLOTS_PER_RING;
      const p = pointOn(centerX, centerY, radius, angle);
      const home = slot === 0;
      if (index === 0) {
        // Moon ring: small dream motes, and a crescent for home.
        if (home) drawCrescent(ctx, p.x, p.y, geo.base * 0.022, COLORS.moon);
        else drawMote(ctx, p.x, p.y, geo.base * 0.006, COLORS.mote);
      } else if (index === 1) {
        // Star ring: soft four-point stars, home one larger and brighter.
        const size = home ? geo.base * 0.02 : geo.base * 0.011;
        const twinkle = home ? 1 : 0.55 + 0.25 * Math.sin(time * 0.6 + slot * 1.7);
        ctx.globalAlpha = Math.max(0.15, twinkle * glow);
        drawFourStar(ctx, p.x, p.y, size, COLORS.star);
        ctx.globalAlpha = 1;
      } else {
        // Lantern ring: warm little lanterns, home one glowing.
        const size = home ? geo.base * 0.02 : geo.base * 0.013;
        ctx.globalAlpha = glow;
        drawLantern(ctx, p.x, p.y, size, COLORS.lantern, home ? 0.35 * glow : 0.08 * glow);
        ctx.globalAlpha = 1;
      }
    }
  }

  // Paint the whole scene for this frame.
  function render(state, time) {
    const geo = geometry();
    const { centerX, centerY, width, height } = geo;
    const dim = state.dim;

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Background stars, fading out as the night dims.
    const starAlpha = Math.max(0, 0.85 - dim * 1.1);
    if (starAlpha > 0.01) {
      for (const star of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
        ctx.globalAlpha = starAlpha * (0.35 + 0.5 * twinkle);
        drawFourStar(ctx, star.x * width, star.y * height, star.size * geo.base, COLORS.star);
      }
      ctx.globalAlpha = 1;
    }

    // The quiet line: a faint guide from the centre to the top of the sky,
    // with a small crescent waiting where the three home pieces must rest.
    ctx.strokeStyle = COLORS.guide;
    ctx.globalAlpha = 0.5 * (1 - dim * 0.5);
    ctx.setLineDash([2, 9]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - geo.radii[0] * 0.55);
    ctx.lineTo(centerX, centerY - geo.radii[2] - geo.base * 0.075);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    for (let i = 0; i < 3; i++) drawRing(geo, state.rings[i], i, dim, time);

    // The sleeping moon at the centre, dimming with the rest.
    ctx.globalAlpha = 1 - dim * 0.45;
    drawCrescent(ctx, centerX, centerY, geo.base * 0.045, COLORS.moon);
    ctx.globalAlpha = 1;

    // The night veil: darkness laid over everything, deepening with dim.
    // It falls before the breathing circle, so the cue glows above it.
    if (dim > 0.001) {
      ctx.fillStyle = COLORS.nightVeil;
      ctx.globalAlpha = dim * 0.85;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    // The breathing circle, swelling and easing with each slow breath,
    // painted above the night veil so the cue stays readable in the dark.
    if (state.phase === 'breathing' || state.phase === 'goodnight') {
      const breathT = state.breathT; // 0 at the start of an in-breath, 1 at its end
      const inhale = breathT < 0.5;
      const t = inhale ? breathT / 0.5 : (breathT - 0.5) / 0.5;
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
      const radius = geo.base * (0.09 + 0.11 * (inhale ? ease : 1 - ease));
      ctx.strokeStyle = COLORS.breathRing;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = COLORS.breathRing;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    return geo;
  }

  return { resize, render, geometry };
}
