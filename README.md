[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Poetra93/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Poetra93/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a bedtime puzzle that dims you to sleep

A complete, original, playable bedtime puzzle web app. One session is one
slow rotating puzzle: three rings turn around a sleeping moon — a moon ring,
a star ring, a lantern ring. Turn each ring, slowly, until its home piece
rests on the quiet line at the top. As the rings come home the night
gradually dims and the soft tones quiet, and the session ends on a short
breathing cue: three slow breaths, then good night.

No score. No timer. No fail state. No fast action.

## Play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. Drag a ring with the mouse, or pick a ring with `1` `2` `3` and
turn it with the arrow keys (or `A` / `D`). Sound begins, very quietly,
on your first touch or key, and quiets as the night dims.

## Files

- `game/index.html` — the page
- `game/styles.css` — the calm palette
- `game/src/config.js` — constants: pace, dimming, breaths
- `game/src/random.js` — seeded scatter for the opening sky
- `game/src/rings.js` — the three rings, turning and settling home
- `game/src/input.js` — mouse drag and keyboard turning
- `game/src/audio.js` — soft synthesised tones that quiet with the night
- `game/src/render.js` — the night sky, painted on canvas
- `game/src/session.js` — turning, breathing, good night
- `game/src/shots.js` — `?shot=` staging for screenshots
- `game/src/main.js` — boot and the one loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`

## Entry

Built for the make.fun competition "Lullock: the bedtime puzzle that dims
you to sleep". MIT licensed.
