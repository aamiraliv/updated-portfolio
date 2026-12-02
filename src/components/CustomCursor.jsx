import React, { useEffect, useRef, useState } from "react";

const HOVER_TARGETS =
  'a, button, [role="button"], [role="tab"], [data-cursor="hover"]';

/**
 * Dot and ring cursor. The dot sits exactly on the pointer; the ring eases
 * after it, grows over anything clickable, and a ripple marks each click.
 *
 * Mouse and trackpad only — touch screens keep their native behaviour. The
 * loop runs only while the ring is still catching up, so it idles at rest.
 */
export const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(fine.matches);
    update();
    fine.addEventListener("change", update);
    return () => fine.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduce ? 1 : 0.2;
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let scale = 1;
    let target = 1;
    let hovering = false;
    let pressed = false;
    let shown = false;
    let frame = null;

    const render = () => {
      frame = null;
      rx += (mx - rx) * ease;
      ry += (my - ry) * ease;
      scale += (target - scale) * (reduce ? 1 : 0.22);
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      if (
        Math.abs(mx - rx) > 0.1 ||
        Math.abs(my - ry) > 0.1 ||
        Math.abs(target - scale) > 0.002
      ) {
        frame = requestAnimationFrame(render);
      }
    };
    const kick = () => {
      if (frame === null) frame = requestAnimationFrame(render);
    };

    const setShown = (on) => {
      shown = on;
      dot.style.opacity = on ? "1" : "0";
      ring.style.opacity = on ? "1" : "0";
    };
    const retarget = () => {
      target = pressed ? 0.8 : hovering ? 1.65 : 1;
      ring.dataset.hover = hovering ? "true" : "false";
      kick();
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        rx = mx;
        ry = my;
        setShown(true);
      }
      const over = !!e.target.closest?.(HOVER_TARGETS);
      if (over !== hovering) {
        hovering = over;
        retarget();
      } else {
        kick();
      }
    };
    const onDown = (e) => {
      if (e.button !== 0) return;
      pressed = true;
      retarget();
      if (reduce) return;
      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    };
    const onUp = () => {
      pressed = false;
      retarget();
    };
    // Leaving the window, or entering an iframe (the Spotify embed), stops
    // our events — hide rather than leave a stuck cursor behind.
    const onOut = (e) => {
      if (!e.relatedTarget || e.relatedTarget.tagName === "IFRAME") setShown(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseout", onOut);
    return () => {
      root.classList.remove("has-custom-cursor");
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onOut);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <span ref={ringRef} aria-hidden="true" className="cursor-ring" />
      <span ref={dotRef} aria-hidden="true" className="cursor-dot" />
    </>
  );
};
