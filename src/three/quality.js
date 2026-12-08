import { useSyncExternalStore } from "react";

/**
 * Quality tiers for the 3D. The first guess comes from the device (touch,
 * memory, cores); drei's PerformanceMonitor steps it down if frames drop.
 * A step-down only lasts for this visit, so one slow moment doesn't
 * downgrade the site for good.
 *   0 = light: no post effects, DPR 1, fewer particles
 *   1 = balanced: bloom, DPR ≤ 1.25
 *   2 = full: bloom + MSAA, DPR ≤ 1.6
 */
const KEY = "portfolio-quality-v2";

function guess() {
  if (typeof window === "undefined") return 1;
  const q = new URLSearchParams(location.search).get("quality");
  if (q === "0" || q === "1" || q === "2") return Number(q);
  const stored = Number(sessionStorage.getItem(KEY));
  if (sessionStorage.getItem(KEY) !== null && [0, 1, 2].includes(stored)) return stored;
  const touch = matchMedia("(pointer: coarse)").matches;
  const mem = navigator.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (touch) return mem >= 6 && cores >= 6 ? 1 : 0;
  if (mem <= 4 || cores <= 4) return 1;
  return 2;
}

let tier = guess();
const listeners = new Set();

export const getTier = () => tier;
export function stepDown() {
  if (tier === 0) return;
  tier -= 1;
  try {
    sessionStorage.setItem(KEY, String(tier));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export const TIER = {
  dpr: [[1, 1], [1, 1.25], [1, 1.6]],
};

export const useTier = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => tier,
    () => 1,
  );
