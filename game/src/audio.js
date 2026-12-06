// audio.js — every sound in Emberwick is synthesised live with WebAudio:
// no audio files, nothing fetched. A soft click, a pickup chime, a page
// turn for dialogue, a low wind bed under the village, and a little
// arpeggio when the lantern finally lights.
let audioCtx = null;
let windNodes = null;

/** Create the audio context on the first user gesture (browsers require it). */
export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    startWind(audioCtx);
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

/** A short sine blip at a frequency, fading out — the game's basic note. */
function blip(ctx, freq, dur, gain, when = 0, type = 'sine') {
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** The wind bed: filtered noise, very quiet, under everything. */
function startWind(ctx) {
  if (windNodes) return;
  try {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.value = 0.018;
    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start();
    windNodes = { noise, g };
  } catch {
    windNodes = null;
  }
}

/** The click when Pip starts walking. */
export function playStep() {
  const ctx = audioCtx;
  if (!ctx) return;
  blip(ctx, 320, 0.07, 0.05, 0, 'triangle');
}

/** The chime when Pip picks something up. */
export function playPickup() {
  const ctx = audioCtx;
  if (!ctx) return;
  blip(ctx, 660, 0.18, 0.08);
  blip(ctx, 990, 0.22, 0.07, 0.08);
}

/** A soft page-turn tick when dialogue advances. */
export function playDialogue() {
  const ctx = audioCtx;
  if (!ctx) return;
  blip(ctx, 520, 0.06, 0.04, 0, 'triangle');
  blip(ctx, 390, 0.08, 0.03, 0.05, 'triangle');
}

/** A dull thunk for a locked door or a wrong combination. */
export function playThunk() {
  const ctx = audioCtx;
  if (!ctx) return;
  blip(ctx, 140, 0.16, 0.1, 0, 'square');
}

/** The key turning: a little metallic click-click. */
export function playKeyTurn() {
  const ctx = audioCtx;
  if (!ctx) return;
  blip(ctx, 1250, 0.05, 0.06, 0, 'square');
  blip(ctx, 950, 0.07, 0.06, 0.09, 'square');
}

/** The lantern lighting: a rising arpeggio, the game's one fanfare. */
export function playLanternLit() {
  const ctx = audioCtx;
  if (!ctx) return;
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((freq, i) => blip(ctx, freq, 0.5, 0.09, i * 0.11));
  blip(ctx, 1568, 0.9, 0.06, 0.6);
}
