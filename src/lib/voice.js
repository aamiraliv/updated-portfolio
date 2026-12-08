import { useSyncExternalStore } from "react";
import { isSoundEnabled, playComms, startHum, stopHum } from "./sound";
import { NARRATION } from "../data/narration";

/**
 * The operator's voice. Clicking anything tagged `data-say="key"` reads a
 * short line aloud and shows it as a caption.
 *
 * Browsers only offer their built-in voices (Web Speech API), and the audio
 * can't be run through effects, so the "cyberpunk" character comes from
 * around it: the deepest male voice available, pitched down and slowed a
 * touch, opened and closed with a radio squelch, with a low servo hum under
 * it while it talks.
 */

let caption = null; // { key, text }
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
let hideTimer;

const synth = () => (typeof window !== "undefined" ? window.speechSynthesis : null);

// Best deep male English voices first, per platform.
const WANTED = [
  /Microsoft (Guy|Davis|Andrew|Brian|Christopher|Eric|Roger|Steffan|Ryan|Thomas).*Natural/i,
  /Google UK English Male/i,
  /Microsoft (David|Mark|George|James)/i,
  /\b(Daniel|Arthur|Aaron|Fred|Alex|Tom|Oliver)\b/i,
  /male/i,
];

let chosen = null;
function pickVoice() {
  const s = synth();
  if (!s) return null;
  if (chosen) return chosen;
  const voices = s.getVoices().filter((v) => /^en/i.test(v.lang));
  for (const re of WANTED) {
    const v = voices.find((x) => re.test(x.name));
    if (v) return (chosen = v);
  }
  return (chosen = voices[0] ?? null);
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    chosen = null;
    pickVoice();
  };
}

/** Speak a narration key (or raw text). Always shows the caption. */
export function say(keyOrText, { force = false } = {}) {
  const text = NARRATION[keyOrText] ?? keyOrText;
  if (!text) return;
  caption = { key: keyOrText, text };
  emit();
  clearTimeout(hideTimer);
  const words = text.split(/\s+/).length;
  hideTimer = setTimeout(() => {
    caption = null;
    emit();
  }, 2000 + words * 420);

  const s = synth();
  if (!s || (!force && !isSoundEnabled())) return;
  s.cancel();
  stopHum();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-US";
  // natural voices sound wrong pitched far down; the classic ones can take more
  const natural = /Natural|Google/i.test(v?.name ?? "");
  u.pitch = natural ? 0.55 : 0.3;
  u.rate = natural ? 0.94 : 0.9;
  u.volume = 1;
  u.onstart = () => startHum();
  u.onend = u.onerror = () => {
    stopHum();
    playComms(false);
  };
  playComms(true);
  // let the squelch land before the first word
  setTimeout(() => s.speak(u), 140);
}

export function hush() {
  synth()?.cancel();
  stopHum();
  caption = null;
  emit();
}

let installed = false;
/** Delegated click listener for every `data-say` element. Call once. */
export function installVoice() {
  if (installed) return () => {};
  installed = true;
  const onClick = (e) => {
    const el = e.target.closest?.("[data-say]");
    if (!el) return;
    say(el.dataset.say);
  };
  document.addEventListener("click", onClick);
  return () => {
    installed = false;
    document.removeEventListener("click", onClick);
    hush();
  };
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useCaption = () => useSyncExternalStore(subscribe, () => caption, () => null);
