"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "../lib/utils";

/**
 * GlassPanel — the iOS-style frosted surface used across the site.
 *
 * It layers four things on top of each other, which is what sells the effect:
 *   1. a blurred, saturated backdrop,
 *   2. a translucent fill,
 *   3. a 1px edge that is brighter at the top than the bottom (lit from above),
 *   4. a soft inner highlight.
 */
export const GlassPanel = React.forwardRef(
  ({ className, children, as: Tag = "div", ...props }, ref) => (
    <Tag ref={ref} className={cn("glass-panel", className)} {...props}>
      {children}
    </Tag>
  )
);
GlassPanel.displayName = "GlassPanel";

/**
 * TiltCard — a GlassPanel that leans towards the pointer.
 *
 * The rotation is driven by springs rather than raw pointer values so the card
 * settles instead of snapping, and it is disabled outright for anyone who has
 * asked for reduced motion (handled by the caller passing `tilt={false}`).
 */
export const TiltCard = ({
  className,
  children,
  max = 7,
  glare = true,
  ...props
}) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springCfg = { stiffness: 150, damping: 18, mass: 0.4 };
  const rotateX = useSpring(
    useTransform(y, [-0.5, 0.5], [max, -max]),
    springCfg
  );
  const rotateY = useSpring(
    useTransform(x, [-0.5, 0.5], [-max, max]),
    springCfg
  );

  const glareX = useTransform(x, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(y, [-0.5, 0.5], ["0%", "100%"]);
  const glareBg = useMotionTemplate`radial-gradient(380px circle at ${glareX} ${glareY}, rgba(255,255,255,0.10), transparent 65%)`;

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className={cn("glass-panel relative", className)}
      {...props}
    >
      {glare && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glareBg }}
        />
      )}
      {children}
    </motion.div>
  );
};

/**
 * Spotlight — a cursor-following highlight that lives inside a glass card.
 * Separate from TiltCard so flat cards can use it on its own.
 */
export const Spotlight = ({ className, size = 320 }) => {
  const ref = useRef(null);
  const mx = useMotionValue(-size);
  const my = useMotionValue(-size);

  const background = useMotionTemplate`radial-gradient(${size}px circle at ${mx}px ${my}px, rgba(255,255,255,0.09), transparent 70%)`;

  React.useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      mx.set(e.clientX - rect.left);
      my.set(e.clientY - rect.top);
    };
    const onLeave = () => {
      mx.set(-size);
      my.set(-size);
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [mx, my, size]);

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      style={{ background }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        className
      )}
    />
  );
};

/** A small frosted pill — used for tech tags, badges and meta labels. */
export const GlassChip = ({ className, children, ...props }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-medium tracking-wide text-white/70 backdrop-blur-md transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.10] hover:text-white/90",
      className
    )}
    {...props}
  >
    {children}
  </span>
);
