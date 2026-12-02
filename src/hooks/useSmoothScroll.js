import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Drives the page with Lenis so scrolling has weight to it, and exposes the
 * instance on `window.__lenis` for the nav to use when jumping to a section.
 *
 * Skipped entirely when the visitor prefers reduced motion — hijacking scroll
 * for someone who asked for less motion is the wrong trade.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    window.__lenis = lenis;

    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
}

/** Scrolls to a section id through Lenis when it is available, else natively. */
export function scrollToSection(id, offset = -80) {
  const target = document.getElementById(id);
  if (!target) return;

  if (window.__lenis) {
    window.__lenis.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  const top = target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "smooth" });
}
