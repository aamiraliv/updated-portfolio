import { useEffect, useRef } from "react";

/**
 * A small ink dot with a hairline ring that lags behind it. Over anything
 * clickable the ring grows and settles around the dot. Mouse only: touch and
 * reduced-motion visitors keep the system cursor.
 */
export const CustomCursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    document.documentElement.classList.add("has-custom-cursor");

    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      scale = 1,
      target = 1,
      raf,
      last = performance.now();

    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      const hit = e.target.closest?.("a, button, [role='button'], [data-cursor]");
      target = hit ? 2.2 : 1;
      dot.current.style.opacity = "1";
      ring.current.style.opacity = "1";
    };
    const leave = () => {
      dot.current.style.opacity = "0";
      ring.current.style.opacity = "0";
    };
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.pow(0.0005, dt); // frame-rate independent damping
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      scale += (target - scale) * (1 - Math.pow(0.001, dt));
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ring} aria-hidden="true" className="cursor-ring-v2" />
      <div ref={dot} aria-hidden="true" className="cursor-dot-v2" />
    </>
  );
};
