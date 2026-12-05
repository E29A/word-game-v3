// sound.js — tiny WebAudio blips, no audio files needed.

let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, durMs, type = "sine", gain = 0.12, delayMs = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const at = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    amp.gain.setValueAtTime(gain, at);
    amp.gain.exponentialRampToValueAtTime(0.001, at + durMs / 1000);
    osc.connect(amp).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + durMs / 1000 + 0.02);
  } catch {
    // Audio is decoration; never let it break the game.
  }
}

export const sfx = {
  drop: () => tone(220, 90, "triangle", 0.06),
  type: () => tone(660, 40, "square", 0.03),
  good: (combo) => {
    tone(523, 120, "sine", 0.14);
    tone(659, 120, "sine", 0.14, 70);
    tone(784 + Math.min(combo, 8) * 40, 180, "sine", 0.16, 140);
  },
  bad: () => tone(160, 220, "sawtooth", 0.08),
  level: () => { tone(440, 140, "triangle", 0.14); tone(880, 220, "triangle", 0.14, 120); },
  over: () => { tone(392, 300, "sine", 0.14); tone(311, 300, "sine", 0.14, 260); tone(233, 520, "sine", 0.16, 520); },
};
