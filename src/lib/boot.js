import { useSyncExternalStore } from "react";

/**
 * Real loading progress for the boot screen. Each part reports 0…1 and the
 * total is their weighted sum, so the counter only reaches 100 when the fonts
 * are in, the 3D code has arrived, and the GPU has compiled the scene and
 * drawn a few frames. Nothing hitches after the visitor enters.
 */
const WEIGHTS = { fonts: 0.15, code: 0.3, scene: 0.4, warm: 0.15 };
const parts = Object.fromEntries(Object.keys(WEIGHTS).map((k) => [k, 0]));
let total = 0;
let entered = false;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function setPart(name, value) {
  const v = Math.max(parts[name] ?? 0, Math.min(1, value));
  if (v === parts[name]) return;
  parts[name] = v;
  total = Object.entries(WEIGHTS).reduce((sum, [k, w]) => sum + parts[k] * w, 0);
  emit();
}

export const getProgress = () => total;
export const isEntered = () => entered;
export function setEntered() {
  if (entered) return;
  entered = true;
  document.documentElement.classList.remove("booting");
  emit();
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useBootProgress = () => useSyncExternalStore(subscribe, getProgress, () => 0);
export const useEntered = () => useSyncExternalStore(subscribe, isEntered, () => false);

/** Start loading everything the site needs. Called once, first thing. */
let started = false;
export function startBoot() {
  if (started) return;
  started = true;
  document.documentElement.classList.add("booting");

  const fonts = [
    '800 64px "Unbounded"',
    '500 16px "Unbounded"',
    '400 16px "Geist Variable"',
    '400 12px "Geist Mono Variable"',
  ];
  let done = 0;
  fonts.forEach((f) =>
    document.fonts
      .load(f)
      .catch(() => {})
      .finally(() => setPart("fonts", ++done / fonts.length)),
  );
}
