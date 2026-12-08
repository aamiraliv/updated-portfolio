import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// One motion vocabulary for the whole site.
export const EASE = {
  out: "expo.out", // entrances
  inOut: "expo.inOut", // transitions
  soft: "power3.out",
};
export const DUR = { micro: 0.3, reveal: 0.9, page: 1.1 };

/** `?motion=reduced` forces the reduced-motion branch (for checking it). */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    new URLSearchParams(window.location.search).get("motion") === "reduced");

/**
 * Reveal an element's lines from under a mask. Returns the tween so callers
 * can put it on a timeline; the SplitText is reverted when the tween is
 * killed, so the DOM goes back to plain text.
 */
export function revealLines(el, { delay = 0, stagger = 0.06, duration = DUR.reveal, paused = false } = {}) {
  if (!el) return null;
  if (prefersReducedMotion()) {
    gsap.set(el, { autoAlpha: 1 });
    return gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay, paused });
  }
  const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
  gsap.set(el, { autoAlpha: 1 });
  return gsap.from(split.lines, {
    yPercent: 110,
    duration,
    ease: EASE.out,
    stagger,
    delay,
    paused,
    onComplete: () => split.revert(),
  });
}

export { gsap, ScrollTrigger, SplitText };

// dev only: lets the preview step timelines by hand
if (import.meta.env.DEV && typeof window !== "undefined") window.__gsap = gsap;
