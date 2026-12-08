import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so scroll-linked
 * animations (ScrollTrigger) and the scroll position update in the same
 * frame. The instance lives on `window.__lenis` for `scrollToSection`.
 *
 * Skipped for anyone who prefers reduced motion: native scrolling only.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    history.scrollRestoration = "manual";
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    window.__lenis = lenis;
    if (document.documentElement.classList.contains("booting")) lenis.stop();
    const onBoot = new MutationObserver(() => {
      if (document.documentElement.classList.contains("booting")) lenis.stop();
      else lenis.start();
    });
    onBoot.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      onBoot.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
}

/** Scrolls so the camera lands on station `i` (one screen-height per station). */
export function scrollToStation(i, { immediate = false } = {}) {
  const top = i * window.innerHeight;
  if (window.__lenis) {
    window.__lenis.scrollTo(top, { duration: immediate ? 0 : 2.2, immediate, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    return;
  }
  window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
}
