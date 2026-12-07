// The Saltlight Inn — Second Bell: sound.
// One job: tiny WebAudio bleeps only. No sound files, no network, ever.

let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

/** One soft tone: frequency, seconds, wave shape, gain. */
export function blip(freq, seconds, type, gainValue) {
  const ctx = context();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish; a silent game is still a game.
  }
}

/** Named game sounds, each a short phrase of bleeps. */
export function playSound(name) {
  if (name === 'click') blip(660, 0.07, 'triangle', 0.05);
  else if (name === 'pickup') { blip(520, 0.09, 'sine', 0.07); setTimeout(() => blip(780, 0.12, 'sine', 0.07), 70); }
  else if (name === 'purr') { blip(180, 0.3, 'sine', 0.06); setTimeout(() => blip(150, 0.3, 'sine', 0.05), 160); }
  else if (name === 'unlock') { blip(320, 0.08, 'square', 0.04); setTimeout(() => blip(480, 0.14, 'square', 0.04), 90); }
  else if (name === 'pour') { blip(300, 0.25, 'sine', 0.05); }
  else if (name === 'ignite') { blip(880, 0.1, 'triangle', 0.07); setTimeout(() => blip(1320, 0.25, 'sine', 0.06), 80); }
  else if (name === 'fizzle') blip(140, 0.15, 'sawtooth', 0.03);
  else if (name === 'locked') { blip(220, 0.08, 'square', 0.04); setTimeout(() => blip(220, 0.08, 'square', 0.04), 120); }
  else if (name === 'stairs') { blip(440, 0.08, 'sine', 0.05); setTimeout(() => blip(392, 0.08, 'sine', 0.05), 110); setTimeout(() => blip(349, 0.12, 'sine', 0.05), 220); }
  else if (name === 'talk') blip(587, 0.06, 'sine', 0.04);
  else if (name === 'win') {
    [523, 659, 784, 1047].forEach((freq, i) => setTimeout(() => blip(freq, 0.35, 'sine', 0.07), i * 140));
  }
}
