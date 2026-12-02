import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { useInView } from "react-intersection-observer";
import { CardVisual } from "./visuals";

/** Blends a hex colour toward the site background and returns rgba(). */
const deepen =(hex, amount, alpha) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const base = [9, 6, 22]; // close to the page's #060010
  const mix = (c, i) => Math.round(c * (1 - amount) + base[i] * amount);
  return `rgba(${mix(r, 0)}, ${mix(g, 1)}, ${mix(b, 2)}, ${alpha})`;
};

/**
 * One Raycast-style card. Mirrors their structure: the whole card is the link,
 * the chevron is decoration, the surface is a translucent radial gradient (so
 * the page shows through), and the edge is an inset 1px shadow rather than a
 * border. The lower square is a live visual instead of a screenshot.
 */
// Memoised: the reel re-renders while it pages, and none of that concerns
// a card whose own props haven't changed.
export const StackCard = React.memo(function StackCard({
  item,
  index,
  width,
  visualSize,
  revealed,
}) {
  const reduce = useReducedMotion();
  const { name, icon, color, url, description, visual } = item;

  // "Active" here means "on screen inside the reel": the live bits (cycling
  // highlights, blinking caret) only run for cards someone can actually see.
  const { ref, inView } = useInView({ threshold: 0.55 });

  // A solid, quietly tinted surface: brand colour pooled under the header,
  // settling into near-black at the edges. No outer halo, so nothing bleeds
  // onto the page around it.
  const surface = [
    `radial-gradient(110% 70% at 50% 38%, ${deepen(color, 0.5, 0.55)}, transparent 72%)`,
    `linear-gradient(180deg, ${deepen(color, 0.82, 1)}, #0c0b12 85%)`,
  ].join(", ");
  const shadow = [
    "rgba(255,255,255,0.09) 0 1px 0 0 inset",
    "rgba(255,255,255,0.06) 0 0 0 1px inset",
    "rgba(0,0,0,0.45) 0 20px 40px -16px",
  ].join(", ");

  return (
    <motion.div
      ref={ref}
      data-card
      data-category={item.category}
      className="shrink-0 snap-start"
      style={{ width }}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={revealed || reduce ? { opacity: 1, y: 0 } : undefined}
      transition={{
        duration: 0.7,
        delay: 0.1 + Math.min(index, 7) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        aria-label={`${name} — ${description} (opens the official site)`}
        className="group block rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      >
        <div
          className="relative overflow-hidden rounded-[18px] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1"
          style={{ background: surface, boxShadow: shadow }}
        >
          {/* Header */}
          <div className="px-5 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#24222c] to-[#0e0d13] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_0_0_1px_rgba(255,255,255,0.07),0_8px_18px_-8px_rgba(0,0,0,0.8)]">
                <img
                  src={icon}
                  alt=""
                  className="size-6 object-contain"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="min-w-0 flex-1 truncate text-[16px] font-medium text-white">
                {name}
              </span>
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-[10px] text-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors duration-300 group-hover:bg-white/10 group-hover:text-white"
              >
                <svg viewBox="0 0 16 16" fill="none" className="size-4">
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M5.75 3.75 10.25 8l-4.5 4.25"
                  />
                </svg>
              </span>
            </div>

            <p className="mt-4 min-h-[2.75rem] text-[14px] leading-[1.4rem] font-medium text-white/85">
              {description}
            </p>

            <div className="mt-4 h-px bg-white/[0.08]" />
          </div>

          {/* Visual — a square, like Raycast's 360×360 artwork */}
          <div className="relative" style={{ height: visualSize }}>
            <CardVisual
              visual={visual}
              icon={icon}
              name={name}
              color={color}
              active={inView}
            />
          </div>
        </div>
      </a>
    </motion.div>
  );
});
