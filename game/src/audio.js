// audio.js — tiny synthesized soundscape: harbour water, gulls, clicks and the great bell.
// No audio files: every sound is built from oscillators and filtered noise at runtime.

let ctx = null;
let master = null;
let muted = false;
let wavesStarted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  startWaves();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04; // brown-ish, soft like water
    data[i] = last * 3.2;
  }
  return buf;
}

function startWaves() {
  if (wavesStarted || !ctx) return;
  wavesStarted = true;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

function tone(freq, { type = "sine", dur = 0.25, gain = 0.12, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfxClick() {
  tone(880, { type: "triangle", dur: 0.07, gain: 0.05 });
}

export function sfxStep() {
  tone(140 + Math.random() * 40, { type: "sine", dur: 0.06, gain: 0.018, slideTo: 90 });
}

export function sfxPickup() {
  tone(660, { type: "triangle", dur: 0.12, gain: 0.08 });
  tone(990, { type: "triangle", dur: 0.18, gain: 0.08, delay: 0.07 });
}

export function sfxCreak() {
  tone(180, { type: "sawtooth", dur: 0.5, gain: 0.025, slideTo: 120 });
  tone(240, { type: "sawtooth", dur: 0.4, gain: 0.018, slideTo: 170, delay: 0.12 });
}

export function sfxSplash() {
  if (!ensureAudio()) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(0.7);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.65);
  src.connect(filter).connect(gain).connect(master);
  src.start();
}

export function sfxGull() {
  tone(1350, { type: "sine", dur: 0.28, gain: 0.03, slideTo: 950 });
  tone(1250, { type: "sine", dur: 0.22, gain: 0.022, slideTo: 900, delay: 0.3 });
}

export function sfxBell(times = 3) {
  // A struck bell: inharmonic partials with a long decay, repeated like a fog signal.
  for (let i = 0; i < times; i++) {
    const delay = i * 1.15;
    for (const [mult, gain, dur] of [[1, 0.22, 2.6], [2.02, 0.12, 1.9], [2.74, 0.07, 1.3], [3.76, 0.04, 0.8], [5.4, 0.02, 0.45]]) {
      tone(196 * mult, { type: "sine", dur, gain, delay });
    }
    tone(2100, { type: "triangle", dur: 0.08, gain: 0.03, delay });
  }
}

export function sfxMatch() {
  if (!ensureAudio()) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(0.25);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 2400;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  tone(520, { type: "triangle", dur: 0.3, gain: 0.04, delay: 0.08, slideTo: 760 });
}
