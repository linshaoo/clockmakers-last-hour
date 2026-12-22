// Procedural WebAudio sounds for The Clockmaker's Last Hour.
// No audio files: every click, chime and creak is synthesized, and the
// room ticks softly once the player has clicked (browser autoplay rules).

let ctx = null;
let muted = false;
let tickTimer = 0;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.05, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  hover() { tone(880, 0.04, 'sine', 0.012); },
  click() { noiseBurst(0.05, 0.05, 1400); tone(320, 0.06, 'triangle', 0.04); },
  pickup() { tone(660, 0.12, 'sine', 0.07); tone(990, 0.16, 'sine', 0.06, null, 0.07); },
  keyTurn() {
    noiseBurst(0.08, 0.06, 2200);
    tone(210, 0.18, 'square', 0.025, 140, 0.05);
    tone(1180, 0.1, 'sine', 0.05, null, 0.16);
  },
  drawer() { noiseBurst(0.35, 0.05, 420); tone(96, 0.3, 'sawtooth', 0.02, 72); },
  screw() { for (let i = 0; i < 4; i++) tone(1500 - i * 180, 0.05, 'square', 0.018, null, i * 0.09); },
  clank() { tone(180, 0.22, 'square', 0.05, 90); noiseBurst(0.12, 0.07, 700); },
  power() { tone(110, 0.5, 'sawtooth', 0.035, 220); tone(880, 0.3, 'sine', 0.05, 1320, 0.18); },
  beep(ok = true) { tone(ok ? 1046 : 196, ok ? 0.12 : 0.25, 'square', 0.035); },
  gem(step) { tone([523, 659, 784, 1046][step] || 523, 0.22, 'sine', 0.08); },
  dial() { noiseBurst(0.04, 0.045, 1800); },
  safeOpen() {
    tone(140, 0.4, 'square', 0.04, 90);
    noiseBurst(0.5, 0.05, 500, 0.1);
    [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.06, null, 0.25 + i * 0.1));
  },
  bolt() { noiseBurst(0.4, 0.07, 600); tone(90, 0.45, 'sawtooth', 0.04, 60); },
  denied() { tone(220, 0.16, 'square', 0.04); tone(185, 0.22, 'square', 0.04, null, 0.14); },
  win() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'sine', 0.075, null, i * 0.14));
    noiseBurst(0.8, 0.025, 2600, 0.2);
  },
  tick(nowMs) {
    if (!ctx || muted) return;
    if (nowMs - tickTimer < 1000) return;
    tickTimer = nowMs;
    tone(1900, 0.025, 'square', 0.008);
  },
};
