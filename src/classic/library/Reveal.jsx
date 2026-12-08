"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/utils";

const OFFSETS = {
  up: { x: 0, y: 28 },
  down: { x: 0, y: -28 },
  left: { x: 28, y: 0 },
  right: { x: -28, y: 0 },
  none: { x: 0, y: 0 },
};

/**
 * Reveal — fades/slides children in the first time they scroll into view.
 * Respects prefers-reduced-motion by rendering the final state immediately.
 */
export const Reveal = ({
  children,
  className,
  delay = 0,
  duration = 0.6,
  direction = "up",
  amount = 0.25,
  as: Tag = "div",
  ...props
}) => {
  const reduce = useReducedMotion();
  const MotionTag = React.useMemo(() => motion.create(Tag), [Tag]);
  const offset = OFFSETS[direction] ?? OFFSETS.up;

  if (reduce) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...offset, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </MotionTag>
  );
};

/** Staggers its direct Reveal-like children by `step` seconds. */
export const RevealGroup = ({
  children,
  className,
  step = 0.08,
  as: Tag = "div",
  ...props
}) => {
  const reduce = useReducedMotion();
  return (
    <Tag className={className} {...props}>
      {React.Children.map(children, (child, i) =>
        React.isValidElement(child)
          ? React.cloneElement(child, {
              delay: reduce ? 0 : (child.props.delay ?? 0) + i * step,
            })
          : child
      )}
    </Tag>
  );
};

/**
 * SectionHeading — the eyebrow + title pair that opens every section.
 * Kept here so spacing and type scale stay identical section to section.
 */
export const SectionHeading = ({ eyebrow, title, description, className }) => (
  <div className={cn("flex flex-col items-center text-center", className)}>
    {eyebrow && (
      <Reveal direction="down">
        <span className="rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 font-mono text-[10px] tracking-[0.25em] text-white/50 uppercase backdrop-blur-md">
          {eyebrow}
        </span>
      </Reveal>
    )}
    <Reveal delay={0.08}>
      <h2 className="font-poiret mt-5 text-4xl tracking-wide text-neutral-200 sm:text-5xl md:text-6xl">
        {title}
      </h2>
    </Reveal>
    {description && (
      <Reveal delay={0.16}>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-400/80 sm:text-base">
          {description}
        </p>
      </Reveal>
    )}
  </div>
);
