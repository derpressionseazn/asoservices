// All sounds are synthesised with the Web Audio API — no files to load.

let ctx;
let noise;
let muted = false;
try { muted = localStorage.getItem('holdem-muted') === '1'; } catch { /* storage can be blocked in iframes */ }

export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('holdem-muted', muted ? '1' : '0'); } catch { /* ignore */ }
  return muted;
}

/** Must be called from a tap: mobile browsers block audio until then. */
export function unlock() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume();
}

const ready = () => ctx && !muted && ctx.state === 'running';

function envelope(at, peak, length) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(ctx.destination);
  return gain;
}

function hiss(at, freq, q, peak, length, sweepTo) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, at);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, at + length);
  src.connect(filter).connect(envelope(at, peak, length));
  src.start(at);
  src.stop(at + length + 0.02);
}

function tone(at, freq, peak, length, type = 'triangle', slideTo) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  osc.connect(envelope(at, peak, length));
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** A stack of chips landing: a few quick clicks. */
export function clack(count = 3) {
  if (!ready()) return;
  for (let i = 0; i < count; i++) {
    const at = ctx.currentTime + i * 0.045 + Math.random() * 0.012;
    hiss(at, 3200 + Math.random() * 1400, 6, 0.5, 0.05);
    tone(at, 1900 + Math.random() * 500, 0.12, 0.04, 'square');
  }
}

export function flip() {
  if (ready()) hiss(ctx.currentTime, 900, 0.8, 0.25, 0.14, 3800);
}

export function knock() {
  if (!ready()) return;
  for (const d of [0, 0.11]) tone(ctx.currentTime + d, 190, 0.35, 0.09, 'sine', 90);
}

export function fold() {
  if (ready()) hiss(ctx.currentTime, 2000, 0.7, 0.2, 0.18, 500);
}

export function yourTurn() {
  if (ready()) tone(ctx.currentTime, 880, 0.1, 0.16, 'sine', 1180);
}

export function fanfare(happy) {
  if (!ready()) return;
  const notes = happy ? [523, 659, 784, 1047] : [392, 330, 262];
  notes.forEach((f, i) => tone(ctx.currentTime + i * 0.1, f, 0.18, 0.25));
}

/** Nigel has an opinion. */
export function meow() {
  if (!ready()) return;
  const at = ctx.currentTime;
  tone(at, 520, 0.16, 0.16, 'sawtooth', 920);
  tone(at + 0.14, 900, 0.14, 0.3, 'sawtooth', 430);
}
