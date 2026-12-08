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
// A dark, slow minor progression under a filtered saw: the console's hum.
const NIGHT_DRIFT = [
  [33, 40, 45, 48, 52], // Am(add9)
  [29, 36, 41, 45, 48], // Fmaj7
  [31, 38, 43, 47, 50], // G6
  [28, 35, 40, 44, 47], // Em7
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
let lastChordAt = -10;
let musicTone = null; // shared low-pass, steered per section

/* The score: like a film cue sheet, every section has its own colour. The
 * pad changes chords and brightness, and a pulse/arp layer changes pattern,
 * so moving through the world changes the music under you. */
const CUES = {
  home: { chords: NIGHT_DRIFT, cutoff: 560, arp: [12, 19, 24, 19], step: 0.5, arpLevel: 0.018 },
  about: {
    chords: [
      [36, 43, 48, 52, 55], // C
      [33, 40, 45, 48, 52], // Am
      [29, 36, 41, 45, 52], // F
      [31, 38, 43, 47, 50], // G
    ],
    cutoff: 900,
    arp: null,
  },
  stack: { chords: NIGHT_DRIFT, cutoff: 1100, arp: [0, 7, 12, 15, 19, 15, 12, 7], step: 0.16, arpLevel: 0.02 },
  works: {
    chords: [
      [28, 35, 40, 43, 47], // Em
      [24, 31, 36, 40, 43], // C
      [26, 33, 38, 42, 45], // D
      [31, 38, 43, 47, 50], // G
    ],
    cutoff: 1300,
    arp: [0, 0, 12, 0, 7, 0, 12, 7],
    step: 0.15,
    arpLevel: 0.024,
    bass: true,
  },
  experience: {
    chords: [
      [29, 36, 41, 45, 48], // Fmaj7
      [31, 38, 43, 47, 50], // G
      [33, 40, 45, 48, 52], // Am
      [36, 43, 48, 52, 55], // C
    ],
    cutoff: 800,
    arp: [0, 7, 12, 16],
    step: 0.3,
    arpLevel: 0.016,
  },
  contact: {
    chords: [
      [36, 43, 48, 52, 59], // Cmaj7
      [29, 36, 41, 45, 52], // Fmaj7
    ],
    cutoff: 2000,
    arp: [24, 31, 28, 35],
    step: 0.42,
    arpLevel: 0.014,
  },
};
let cue = CUES.home;
let arpAt = 0;
let arpIndex = 0;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

/** The shared AudioContext (created and resumed on demand). Call it from a
 *  click or key handler the first time, or the browser keeps it muted. */
export function getAudioContext() {
  return ensureContext();
}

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

    musicTone = ctx.createBiquadFilter();
    musicTone.type = "lowpass";
    musicTone.frequency.value = cue.cutoff;
    musicTone.Q.value = 0.9;
    musicTone.connect(musicGain);
    musicTone.connect(echo);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function currentChord() {
  return cue.chords[chordIndex % cue.chords.length];
}

function playChord(at) {
  const notes = cue.chords[++chordIndex % cue.chords.length];
  lastChordAt = at;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(0.09, at + 2.2);
  env.gain.setValueAtTime(0.09, at + CHORD_SECONDS - 1);
  env.gain.linearRampToValueAtTime(0.0001, at + CHORD_SECONDS + 2.5);
  env.connect(musicTone);

  for (const n of notes) {
    // Three slightly detuned voices per note for a warm, slow chorus.
    [0, -7, 7].forEach((detune, k) => {
      const osc = ctx.createOscillator();
      osc.type = k === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = midi(n);
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = k === 0 ? 0.1 : 0.12;
      osc.connect(g);
      g.connect(env);
      osc.start(at);
      osc.stop(at + CHORD_SECONDS + 2.6);
    });
  }
}

/** One short plucked note of the pulse/arp layer. */
function pluck(note, at, level, type = "square", length = 0.18) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = midi(note);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(level, at + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env);
  env.connect(musicTone);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function schedule() {
  while (nextChordAt < ctx.currentTime + 1) {
    playChord(nextChordAt);
    nextChordAt += CHORD_SECONDS;
  }
  // pulse / arp layer, following the chord's root
  if (arpAt < ctx.currentTime) arpAt = ctx.currentTime + 0.05;
  while (arpAt < ctx.currentTime + 0.6) {
    if (cue.arp) {
      const chord = currentChord();
      pluck(chord[1] + cue.arp[arpIndex % cue.arp.length], arpAt, cue.arpLevel);
      if (cue.bass && arpIndex % 2 === 0) pluck(chord[0], arpAt, 0.05, "sawtooth", 0.22);
      arpIndex++;
    }
    arpAt += cue.step ?? 0.5;
  }
}

/** Switch the score to a section's cue (crossfades the colour of the pad). */
export function setCue(id) {
  const next = CUES[id] ?? CUES.home;
  if (next === cue) return;
  cue = next;
  arpIndex = 0;
  if (!ctx || !scheduler) return;
  musicTone.frequency.setTargetAtTime(cue.cutoff, ctx.currentTime, 0.8);
  // bring the new harmony in now rather than at the next bar
  if (ctx.currentTime - lastChordAt > 2) {
    nextChordAt = ctx.currentTime + 0.05;
    schedule();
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
  setScrollSpeed(0);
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

/** `quiet` skips the click pop (used when the intro hands over). */
export function setSoundEnabled(on, { quiet = false } = {}) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    /* private mode: the toggle still works for this visit */
  }
  if (on) {
    startMusic();
    if (!quiet) playPop();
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
  let lastHover = 0;
  const onPointerOver = (e) => {
    if (!enabled || e.pointerType === "touch") return;
    const el = e.target.closest?.("button, a, [data-hover]");
    if (!el || el.contains(e.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    playHover();
  };
  const onVisibility = () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (enabled) ctx.resume();
  };

  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("pointerover", onPointerOver, true);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    installed = false;
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("pointerover", onPointerOver, true);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useSoundEnabled = () =>
  useSyncExternalStore(subscribe, () => enabled, () => false);

/** Current state, outside React. */
export const isSoundEnabled = () => enabled;

/** A short, dry instrument tick (HUD feedback). */
export function playTick(pitch = 1) {
  if (!enabled || !ensureContext()) return;
  voice("square", 2400 * pitch, 1800 * pitch, 0.018, 0.035);
  voice("sine", 880 * pitch, 660 * pitch, 0.05, 0.05);
}

/** A ring locking into place: a clean two-note chime. */
export function playLock(step = 0) {
  if (!enabled || !ensureContext()) return;
  const base = [659.25, 783.99, 987.77][step % 3];
  voice("sine", base, base, 0.5, 0.16);
  voice("sine", base * 1.5, base * 1.5, 0.35, 0.06);
  voice("triangle", 180, 90, 0.12, 0.12);
}

/** A soft "nope" when a lock misses. */
export function playMiss() {
  if (!enabled || !ensureContext()) return;
  voice("sine", 220, 150, 0.18, 0.12);
}

/* ---------------- the operator's voice effects ---------------- */

let noiseBuffer = null;
function noise() {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  return src;
}

/** Radio squelch before (open) and after (close) the voice speaks. */
export function playComms(open = true) {
  if (!enabled || !ensureContext()) return;
  const t = ctx.currentTime;
  const src = noise();
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = open ? 2200 : 1400;
  band.Q.value = 1.6;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.09, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(band);
  band.connect(env);
  env.connect(master);
  src.start(t);
  src.stop(t + 0.12);
  if (open) {
    voice("square", 1300, 2600, 0.05, 0.03);
    voice("square", 2600, 2600, 0.03, 0.02, 0.06);
  } else voice("square", 2200, 700, 0.07, 0.03);
}

let hum = null;
/** A low servo hum under the voice while it talks. */
export function startHum() {
  if (!enabled || !ensureContext() || hum) return;
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.035, t + 0.15);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 380;
  const a = ctx.createOscillator();
  a.type = "sawtooth";
  a.frequency.value = 55;
  const b = ctx.createOscillator();
  b.type = "square";
  b.frequency.value = 110.6;
  const trem = ctx.createGain();
  trem.gain.value = 0.6;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 7;
  const lfoAmt = ctx.createGain();
  lfoAmt.gain.value = 0.4;
  lfo.connect(lfoAmt);
  lfoAmt.connect(trem.gain);
  a.connect(lp);
  b.connect(lp);
  lp.connect(trem);
  trem.connect(out);
  out.connect(master);
  [a, b, lfo].forEach((o) => o.start(t));
  hum = { out, oscs: [a, b, lfo] };
}
export function stopHum() {
  if (!hum || !ctx) return;
  const { out, oscs } = hum;
  hum = null;
  const t = ctx.currentTime;
  out.gain.cancelScheduledValues(t);
  out.gain.setValueAtTime(out.gain.value, t);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  oscs.forEach((o) => o.stop(t + 0.3));
}

/** Power-up sweep when the visitor enters. */
export function playBoot() {
  if (!enabled || !ensureContext()) return;
  voice("sawtooth", 80, 640, 1.2, 0.06);
  voice("sine", 220, 880, 0.9, 0.08, 0.2);
  voice("square", 1760, 1760, 0.05, 0.03, 1.1);
}

/* ---------------- world effects ---------------- */

/** A dry, quiet tick when the pointer lands on something clickable. */
export function playHover() {
  if (!enabled || !ensureContext()) return;
  voice("square", 3200, 2600, 0.012, 0.014);
  voice("sine", 1400, 1200, 0.03, 0.02);
}

/** The camera docks at a station: a soft thunk and a short servo whir. */
export function playArrive() {
  if (!enabled || !ensureContext()) return;
  voice("sine", 120, 60, 0.22, 0.09);
  voice("sawtooth", 180, 340, 0.28, 0.012, 0.02);
  voice("triangle", 1200, 1200, 0.06, 0.018, 0.14);
}

/** The visor lights up for the greeting: a little run of data blips. */
export function playVisor() {
  if (!enabled || !ensureContext()) return;
  for (let i = 0; i < 7; i++) {
    const f = 1500 + ((i * 397) % 900);
    voice("square", f, f, 0.03, 0.016, i * 0.055);
  }
  voice("sine", 300, 900, 0.35, 0.03);
}

/* Wind through the dome while you move: filtered noise whose level and
 * brightness follow scroll speed. */
let air = null;
function ensureAir() {
  if (air || !ensureContext()) return air;
  const src = noise();
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 500;
  band.Q.value = 0.7;
  const out = ctx.createGain();
  out.gain.value = 0;
  src.connect(band);
  band.connect(out);
  out.connect(master);
  src.start();
  air = { band, out };
  return air;
}

/** `v` is scroll speed in screens per second. */
export function setScrollSpeed(v) {
  if (!ctx) return;
  if (!enabled) {
    if (air) air.out.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    return;
  }
  const a = ensureAir();
  if (!a) return;
  const k = Math.min(1, Math.abs(v) / 2.5);
  a.out.gain.setTargetAtTime(k * 0.06, ctx.currentTime, 0.12);
  a.band.frequency.setTargetAtTime(380 + k * 1600, ctx.currentTime, 0.12);
}
