// audio.js — every sound in the game is synthesised live with WebAudio.
// No sound files, no network: a click is a short blip, a success is a warm
// two-note chime, thunder is filtered noise, and the lit lantern hums a soft
// low drone while a tiny music-box phrase loops over it.

let audioCtx = null;
let muted = false;
let musicTimer = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// The first user gesture unlocks audio in the browser; call this from any
// click or key handler so later sounds are allowed to play.
export function unlockAudio() {
  ensureAudio();
}

function tone(freq, dur, type, gain, when = 0) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playSelect() {
  tone(440, 0.08, 'sine', 0.1);
  tone(660, 0.09, 'sine', 0.08, 0.05);
}

export function playLocked() {
  tone(180, 0.12, 'square', 0.07);
  tone(140, 0.16, 'square', 0.07, 0.1);
}

export function playUnlock() {
  tone(392, 0.12, 'triangle', 0.12);
  tone(523, 0.14, 'triangle', 0.12, 0.09);
  tone(659, 0.22, 'triangle', 0.12, 0.18);
}

export function playThunder() {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const dur = 1.6;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + dur);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.22, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

// A small music-box phrase in A minor, played while the lantern burns.
// It only starts after the win, so the quiet cottage stays quiet until then.
const MUSIC_BOX_NOTES = [440, 523.25, 659.25, 523.25, 440, 329.63, 392, 440];

export function startLanternMusic() {
  if (musicTimer || muted) return;
  let step = 0;
  const playStep = () => {
    if (muted) {
      musicTimer = null;
      return;
    }
    tone(MUSIC_BOX_NOTES[step % MUSIC_BOX_NOTES.length], 0.5, 'sine', 0.05);
    step += 1;
    musicTimer = setTimeout(playStep, 420);
  };
  playStep();
}

export function stopMusic() {
  if (musicTimer) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}
