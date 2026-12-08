import React, { useEffect, useRef } from "react";

const FONT_FAMILY = '"Anton", "Impact", "Arial Black", sans-serif';
const REST = [236, 233, 247]; // soft white, like the old heading
const HOT = [167, 139, 250]; // violet-400, the site's accent
const HOT_PEAK = [221, 214, 254]; // violet-200 at the very centre of the swirl
const BUCKETS = 8; // colour steps for hot dots, so we batch fills

/**
 * The hero name drawn as a field of small vertical dashes. Near the pointer
 * the dashes are pushed out into a swirling ring and light up violet, then
 * spring back into the letters.
 *
 * Built to stay cheap: one 2D canvas, typed arrays, and the loop only runs
 * while something is actually moving — at rest it costs nothing.
 */
export const DotMatrixName = ({ text, className = "" }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let gap = 5;
    let radius = 90;
    let count = 0;
    // Per particle: home x/y, position x/y, velocity x/y, heat (0..1).
    let hx, hy, px, py, vx, vy, heat;
    let mouseX = -1e4;
    let mouseY = -1e4;
    let frame = null;
    let visible = true;
    let disposed = false;

    const build = () => {
      const boxW = Math.round(wrap.clientWidth);
      if (!boxW) return;
      const narrow = boxW < 640;
      gap = narrow ? 3.5 : 5;
      radius = narrow ? 60 : 95;

      // Fit the text to the width, capped so it never swallows the hero.
      const probe = document.createElement("canvas").getContext("2d");
      probe.font = `400 100px ${FONT_FAMILY}`;
      const per100 = probe.measureText(text).width / 100;
      const fs = Math.min(
        (boxW * 0.98) / per100,
        window.innerHeight * 0.22,
        190
      );
      probe.font = `400 ${fs}px ${FONT_FAMILY}`;
      const m = probe.measureText(text);
      const ascent = m.actualBoundingBoxAscent;
      const descent = m.actualBoundingBoxDescent;
      const textW = m.width;
      // Room on every side for the swirl to spill into — too little and the
      // pushed dots get sliced flat at the canvas edge. Negative margins
      // hand that room back, so the layout only sees the text's own box.
      const pad = Math.round(radius * 1.25);
      const textH = Math.ceil(ascent + descent);
      W = boxW + pad * 2;
      H = textH + pad * 2;

      // Rasterise once at 1x and sample on a grid.
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d");
      o.font = `400 ${fs}px ${FONT_FAMILY}`;
      o.fillStyle = "#fff";
      o.textBaseline = "alphabetic";
      o.fillText(text, (W - textW) / 2, pad + ascent);
      const data = o.getImageData(0, 0, W, H).data;

      const xs = [];
      const ys = [];
      for (let y = gap / 2; y < H; y += gap) {
        for (let x = gap / 2; x < W; x += gap) {
          if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 140) {
            xs.push(x);
            ys.push(y);
          }
        }
      }
      count = xs.length;
      hx = Float32Array.from(xs);
      hy = Float32Array.from(ys);
      px = Float32Array.from(xs);
      py = Float32Array.from(ys);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      heat = new Float32Array(count);

      // Entrance: start scattered and let the springs pull the name together.
      if (!reduce) {
        for (let i = 0; i < count; i++) {
          px[i] += (Math.random() - 0.5) * 70;
          py[i] += (Math.random() - 0.5) * 50;
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      canvas.style.margin = `${-pad}px ${-pad}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };

    const colour = (t) => {
      const [a, b] = t < 0.7 ? [REST, HOT] : [HOT, HOT_PEAK];
      const k = t < 0.7 ? t / 0.7 : (t - 0.7) / 0.3;
      const c = (i) => Math.round(a[i] + (b[i] - a[i]) * k);
      return `rgb(${c(0)},${c(1)},${c(2)})`;
    };
    const palette = Array.from({ length: BUCKETS }, (_, i) =>
      colour((i + 1) / BUCKETS)
    );

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const dw = Math.max(1.4, gap * 0.42);
      const dh = Math.max(2.2, gap * 0.82);
      // Resting dots in one batch...
      ctx.fillStyle = `rgba(${REST[0]},${REST[1]},${REST[2]},0.88)`;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        if (heat[i] < 0.06) ctx.rect(px[i] - dw / 2, py[i] - dh / 2, dw, dh);
      }
      ctx.fill();
      // ...then the lit ones, grouped by colour step.
      for (let b = 0; b < BUCKETS; b++) {
        const lo = b / BUCKETS;
        const hi = (b + 1) / BUCKETS;
        ctx.fillStyle = palette[b];
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < count; i++) {
          const h = heat[i];
          if (h >= 0.06 && h > lo - 1e-6 && (h <= hi || b === BUCKETS - 1)) {
            ctx.rect(px[i] - dw / 2, py[i] - dh / 2, dw, dh);
            any = true;
          }
        }
        if (any) ctx.fill();
      }
    };

    const step = () => {
      frame = null;
      if (disposed) return;
      const R = radius;
      const R2 = R * R;
      let moving = false;
      for (let i = 0; i < count; i++) {
        let ax = (hx[i] - px[i]) * 0.055;
        let ay = (hy[i] - py[i]) * 0.055;
        const dx = px[i] - mouseX;
        const dy = py[i] - mouseY;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1;
          const f = 1 - d / R;
          const nx = dx / d;
          const ny = dy / d;
          // Outward push leaves a hollow; the tangential term makes it swirl.
          ax += nx * f * 5.2 - ny * f * 2.6;
          ay += ny * f * 5.2 + nx * f * 2.6;
          const h = Math.min(1, f * 1.6);
          if (h > heat[i]) heat[i] = h;
        }
        vx[i] = (vx[i] + ax) * 0.8;
        vy[i] = (vy[i] + ay) * 0.8;
        px[i] += vx[i];
        py[i] += vy[i];
        heat[i] *= 0.955;
        if (
          heat[i] > 0.02 ||
          Math.abs(vx[i]) + Math.abs(vy[i]) > 0.02 ||
          Math.abs(px[i] - hx[i]) + Math.abs(py[i] - hy[i]) > 0.15
        ) {
          moving = true;
        } else {
          px[i] = hx[i];
          py[i] = hy[i];
          vx[i] = vy[i] = heat[i] = 0;
        }
      }
      draw();
      if (moving && visible) frame = requestAnimationFrame(step);
    };

    function kick() {
      if (frame === null && visible && !disposed) {
        frame = requestAnimationFrame(step);
      }
    }

    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const near =
        x > -radius && y > -radius && x < r.width + radius && y < r.height + radius;
      if (near) {
        mouseX = x;
        mouseY = y;
        kick();
      } else if (mouseX > -1e3) {
        mouseX = mouseY = -1e4;
        kick(); // let it settle
      }
    };
    const onLeave = () => {
      mouseX = mouseY = -1e4;
      kick();
    };

    let resizeTimer = null;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 120);
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });

    const start = () => {
      if (disposed) return;
      build();
      ro.observe(wrap);
      io.observe(canvas);
      if (!reduce) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("pointerleave", onLeave);
      } else {
        draw();
      }
    };

    // Wait for the display face so the dots sample the real letterforms.
    if (document.fonts?.load) {
      document.fonts
        .load(`400 100px ${FONT_FAMILY}`, text)
        .then(start, start);
    } else {
      start();
    }

    return () => {
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return (
    <div ref={wrapRef} className={`pointer-events-none ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block max-w-none" />
    </div>
  );
};
