import React, { useEffect, useRef } from "react";

/**
 * Floating grains of light across the hero. They drift slowly upward,
 * twinkle, and scatter in a soft swirl around the pointer, warming to violet
 * as they pass it.
 *
 * One small canvas; the loop only runs while the hero is on screen.
 */
export const HeroDust = ({ className = "" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Glowing grains in a violet-led mix. Each colour's glow is drawn once
    // into a small sprite and stamped — far cheaper than shadowBlur per grain.
    const PALETTE = [
      [167, 139, 250], // violet
      [167, 139, 250], // violet (weighted: the lead colour)
      [232, 121, 249], // fuchsia
      [129, 140, 248], // indigo
      [125, 211, 252], // sky
      [249, 168, 212], // pink
    ];
    const sprites = PALETTE.map(([r, g, b]) => {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const c = s.getContext("2d");
      const grad = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.18, `rgba(${r},${g},${b},0.95)`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},0.28)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = grad;
      c.fillRect(0, 0, 32, 32);
      return s;
    });

    let W = 0;
    let H = 0;
    let grains = [];
    let mouseX = -1e4;
    let mouseY = -1e4;
    let frame = null;
    let visible = true;
    let t = 0;

    // Shooting stars: now and then (never more than three at once) a grain
    // streaks across with a thin, slightly curving violet tail.
    const MAX_COMETS = 3;
    const TRAIL = 28; // points kept for the tail
    let comets = [];
    let nextComet = 90 + Math.random() * 180; // frames until the next one

    const spawnComet = () => {
      // Mostly falling from the upper right toward the lower left, like a
      // meteor; sometimes mirrored so it doesn't feel scripted.
      const flip = Math.random() < 0.3;
      const angle =
        (flip ? -1 : 1) * (Math.PI * (0.78 + Math.random() * 0.12)) +
        (flip ? Math.PI : 0);
      const speed = 5 + Math.random() * 5;
      comets.push({
        x: flip ? Math.random() * W * 0.5 : W * (0.4 + Math.random() * 0.6),
        y: Math.random() * H * 0.45,
        a: angle,
        // A gentle bend, so the tail is an arc rather than a ruler line.
        turn: (Math.random() - 0.5) * 0.006,
        v: speed,
        age: 0,
        life: 70 + Math.random() * 60,
        size: 0.7 + Math.random() * 0.6,
        hist: [],
      });
    };

    const stepComets = () => {
      if (--nextComet <= 0) {
        if (comets.length < MAX_COMETS) spawnComet();
        // Usually one at a time; occasionally a second follows close behind.
        nextComet =
          Math.random() < 0.25 ? 20 + Math.random() * 40 : 160 + Math.random() * 320;
      }
      for (const c of comets) {
        c.hist.unshift(c.x, c.y);
        if (c.hist.length > TRAIL * 2) c.hist.length = TRAIL * 2;
        c.a += c.turn;
        c.x += Math.cos(c.a) * c.v;
        c.y += Math.sin(c.a) * c.v;
        c.age++;
      }
      comets = comets.filter((c) => c.age < c.life);
    };

    const drawComets = () => {
      ctx.lineCap = "round";
      for (const c of comets) {
        // Fade in fast, out slowly.
        const k = c.age / c.life;
        const fade = Math.min(1, k * 6) * (1 - k * k);
        const h = c.hist;
        let px = c.x;
        let py = c.y;
        for (let i = 0; i < h.length; i += 2) {
          const f = 1 - i / (TRAIL * 2); // 1 at the head → 0 at the tail end
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(h[i], h[i + 1]);
          // Soft violet halo, then a thin bright core.
          ctx.strokeStyle = `rgba(139,92,246,${0.32 * f * fade})`;
          ctx.lineWidth = 3.2 * f * c.size;
          ctx.stroke();
          ctx.strokeStyle = `rgba(${196 + 50 * f},${181 + 60 * f},253,${0.9 * f * f * fade})`;
          ctx.lineWidth = Math.max(0.4, 1.3 * f * c.size);
          ctx.stroke();
          px = h[i];
          py = h[i + 1];
        }
        // The head: a glow sprite with a faint four-point glint.
        ctx.globalAlpha = fade;
        const s = 16 * c.size;
        ctx.drawImage(sprites[0], c.x - s / 2, c.y - s / 2, s, s);
        ctx.strokeStyle = `rgba(237,233,254,${0.55 * fade})`;
        ctx.lineWidth = 0.6;
        const g = 7 * c.size;
        ctx.beginPath();
        ctx.moveTo(c.x - g, c.y);
        ctx.lineTo(c.x + g, c.y);
        ctx.moveTo(c.x, c.y - g);
        ctx.lineTo(c.x, c.y + g);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const seed = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(170, Math.round((W * H) / 9000));
      grains = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: 0,
        vy: 0,
        dx: (Math.random() - 0.5) * 0.12, // resting drift
        dy: -0.08 - Math.random() * 0.22,
        s: 0.6 + Math.random() * 1.5,
        a: 0.25 + Math.random() * 0.5,
        c: Math.floor(Math.random() * sprites.length),
        p: Math.random() * Math.PI * 2, // twinkle phase
        heat: 0,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter"; // overlapping glows add up
      for (const g of grains) {
        const tw = 0.6 + 0.4 * Math.sin(t * 0.03 + g.p);
        ctx.globalAlpha = Math.min(1, g.a * tw + g.heat * 0.5);
        // The sprite's bright core is ~1/5 of its size; the rest is halo.
        const s = (g.s + g.heat * 1.6) * 6;
        ctx.drawImage(sprites[g.c], g.x - s / 2, g.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      drawComets();
      ctx.globalCompositeOperation = "source-over";
    };

    const step = () => {
      frame = null;
      t++;
      const R = 150;
      for (const g of grains) {
        const ddx = g.x - mouseX;
        const ddy = g.y - mouseY;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = 1 - d / R;
          // Push away plus a sideways curl, so grains swirl past the cursor.
          g.vx += (ddx / d) * f * 0.9 - (ddy / d) * f * 0.5;
          g.vy += (ddy / d) * f * 0.9 + (ddx / d) * f * 0.5;
          g.heat = Math.min(1, Math.max(g.heat, f * 1.4));
        }
        g.vx *= 0.93;
        g.vy *= 0.93;
        g.x += g.dx + g.vx;
        g.y += g.dy + g.vy;
        g.heat *= 0.96;
        if (g.y < -4) g.y = H + 4;
        if (g.y > H + 4) g.y = -4;
        if (g.x < -4) g.x = W + 4;
        if (g.x > W + 4) g.x = -4;
      }
      stepComets();
      draw();
      if (visible) frame = requestAnimationFrame(step);
    };

    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
    };
    const onLeave = () => {
      mouseX = mouseY = -1e4;
    };

    seed();
    let resizeTimer = null;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        seed();
        if (reduce) draw();
      }, 150);
    });
    ro.observe(canvas);

    if (reduce) {
      draw();
      return () => ro.disconnect();
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && frame === null) frame = requestAnimationFrame(step);
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(step);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
