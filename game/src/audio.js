// Lullock's soft tones: two low sine voices and one faint chime, all
// synthesised in the browser, nothing loaded from anywhere. The sound
// starts only after the player's first touch or key, and it quiets as
// the night dims, so the session ends in near silence.
export function createLullaby() {
  let context = null;
  let master = null;
  let droneGain = null;
  let started = false;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      droneGain = context.createGain();
      droneGain.gain.value = 0.05;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      droneGain.connect(filter);
      filter.connect(master);
      for (const [frequency, gain] of [[110, 0.5], [164.81, 0.32], [220, 0.14]]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        const voiceGain = context.createGain();
        voiceGain.gain.value = gain;
        voice.connect(voiceGain);
        voiceGain.connect(droneGain);
        voice.start();
      }
      return true;
    } catch {
      return false;
    }
  }

  // Begin the drone, very quietly, after the player's first gesture.
  function begin() {
    if (started || !ensure()) return;
    started = true;
    if (context.state === 'suspended') void context.resume();
    master.gain.linearRampToValueAtTime(0.5, context.currentTime + 4);
  }

  // dim is 0 (bright opening) to 1 (the night fully dimmed): the sound
  // follows it down, never jumping, never stopping outright.
  function setDim(dim) {
    if (!context || !master) return;
    const level = 0.5 * (1 - dim * 0.85);
    master.gain.linearRampToValueAtTime(Math.max(level, 0.04), context.currentTime + 2.5);
  }

  // One soft chime when a ring settles home: a high sine that fades away.
  function chime() {
    if (!context || !master) return;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 659.25;
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    voice.connect(gain);
    gain.connect(master);
    voice.start(now);
    voice.stop(now + 2.4);
  }

  return { begin, setDim, chime };
}
