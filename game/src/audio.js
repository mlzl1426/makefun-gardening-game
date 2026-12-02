// Gentle synthesized garden sounds. No audio files needed.

let audioContext = null;

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function tone(freqStart, freqEnd, seconds, type, volume, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playPlant() {
  tone(320, 520, 0.1, "triangle", 0.07);
}

export function playWater() {
  tone(700, 300, 0.18, "sine", 0.06);
  tone(900, 420, 0.14, "sine", 0.04, 0.06);
}

export function playHarvest() {
  tone(523, 523, 0.09, "triangle", 0.08);
  tone(784, 784, 0.12, "triangle", 0.08, 0.08);
}

export function playCoin() {
  tone(988, 1319, 0.1, "square", 0.045);
}

export function playDayEnd() {
  tone(392, 392, 0.16, "triangle", 0.07);
  tone(330, 330, 0.2, "triangle", 0.07, 0.15);
  tone(262, 262, 0.3, "triangle", 0.08, 0.32);
}

export function playWilt() {
  tone(300, 120, 0.25, "sawtooth", 0.05);
}
