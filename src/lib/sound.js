import { useSyncExternalStore } from "react";

/**
 * Site sound: a generated "night drift" ambient pad at low volume, and a soft
 * pop on every click. Everything is synthesised with the Web Audio API — no
 * audio files to download.
 *
 * Off by default. Browsers only allow sound after a click, so turning it on
 * happens from the dock toggle; if a returning visitor left it on, it resumes
 * on their first click instead of autoplaying.
 */

const STORAGE_KEY = "portfolio-sound";
const MUSIC_LEVEL = 0.22; // light, but clearly audible
const CHORD_SECONDS = 8;
const NIGHT_DRIFT = [
  [38, 45, 53, 60, 64], // Dm9
  [34, 41, 50, 57], // B♭maj7
  [31, 38, 46, 53, 57], // Gm9
  [33, 40, 49, 55], // A7
];

const readStored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
};

let enabled = readStored();
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());

let ctx = null;
let master = null;
let musicGain = null;
let echo = null;
let scheduler = null;
let nextChordAt = 0;
let chordIndex = 0;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);

    // Soft feedback echo gives the pad its sense of space.
    musicGain = ctx.createGain();
    musicGain.gain.value = 0;
    echo = ctx.createDelay(2);
    echo.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.38;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 2200;
    echo.connect(feedback);
    feedback.connect(damp);
    damp.connect(echo);
    echo.connect(musicGain);
    musicGain.connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function playChord(at) {
  const notes = NIGHT_DRIFT[chordIndex++ % NIGHT_DRIFT.length];
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 900;
  tone.Q.value = 0.3;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(0.09, at + 2.2);
  env.gain.setValueAtTime(0.09, at + CHORD_SECONDS - 1);
  env.gain.linearRampToValueAtTime(0.0001, at + CHORD_SECONDS + 2.5);
  tone.connect(env);
  env.connect(musicGain);
  env.connect(echo);

  for (const n of notes) {
    // Three slightly detuned voices per note for a warm, slow chorus.
    [0, -7, 7].forEach((detune, k) => {
      const osc = ctx.createOscillator();
      osc.type = k === 0 ? "triangle" : "sine";
      osc.frequency.value = midi(n);
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = k === 0 ? 0.18 : 0.12;
      osc.connect(g);
      g.connect(tone);
      osc.start(at);
      osc.stop(at + CHORD_SECONDS + 2.6);
    });
  }
}

function schedule() {
  while (nextChordAt < ctx.currentTime + 1) {
    playChord(nextChordAt);
    nextChordAt += CHORD_SECONDS;
  }
}

function startMusic() {
  if (scheduler || !ensureContext()) return;
  nextChordAt = ctx.currentTime + 0.1;
  schedule();
  scheduler = setInterval(schedule, 500);
  const now = ctx.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setValueAtTime(musicGain.gain.value, now);
  musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + 3);
}

function stopMusic() {
  if (!ctx) return;
  clearInterval(scheduler);
  scheduler = null;
  musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
}

function voice(type, from, to, duration, level, delay = 0) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(level, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(env);
  env.connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** The click sound: a soft pop with a little more body than the preview. */
export function playPop() {
  if (!ensureContext()) return;
  voice("sine", 640, 160, 0.12, 0.26);
  voice("sine", 190, 70, 0.15, 0.12); // body
  voice("triangle", 1500, 600, 0.025, 0.035); // the "p" of the pop
}

export function setSoundEnabled(on) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    /* private mode: the toggle still works for this visit */
  }
  if (on) {
    startMusic();
    playPop();
  } else {
    stopMusic();
  }
  notify();
}

let installed = false;

/** Wires the global click sound and tab-visibility handling. Call once. */
export function installSound() {
  if (installed) return () => {};
  installed = true;

  const onPointerDown = (e) => {
    if (!enabled || e.button !== 0) return;
    // A returning visitor who left sound on gets their music on this click.
    startMusic();
    playPop();
  };
  const onVisibility = () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (enabled) ctx.resume();
  };

  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    installed = false;
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useSoundEnabled = () =>
  useSyncExternalStore(subscribe, () => enabled, () => false);
