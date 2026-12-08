import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { stack, stackCategories } from "../../../data/stack";
import { socials } from "../../../data/content";
import { StackCard } from "./StackCard";

const ArrowIcon = ({ dir = "right" }) => (
  <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d={dir === "right" ? "M5.75 3.75 10.25 8l-4.5 4.25" : "M10.25 12.25 5.75 8l4.5-4.25"}
    />
  </svg>
);

const LongArrow = () => (
  <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M9.75 4.75 13.25 8m0 0-3.5 3.25M13.25 8H2.75"
    />
  </svg>
);

/** Flattens the categories into one reel, tagging each card with its category. */
const useReelItems = () =>
  useMemo(
    () =>
      stackCategories.flatMap((c) =>
        stack[c.id].map((item) => ({ ...item, category: c.id }))
      ),
    []
  );

/**
 * Raycast's "There's an extension for that" section, rebuilt for the stack.
 *
 * One continuous, natively scrolling reel holds every card. The segmented
 * control does not filter: it jumps the reel to a category, and reflects which
 * category is at the reel's leading edge as you scroll.
 */
export const StackShowcase = () => {
  const reduce = useReducedMotion();
  const items = useReelItems();
  const reelRef = useRef(null);
  const sectionRef = useRef(null);
  const revealed = useInView(sectionRef, { once: true, amount: 0.25 });

  const [active, setActive] = useState(stackCategories[0].id);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640
  );
  // While a tab-click scroll is in flight, the tab it chose wins; otherwise
  // the pill would flicker through every category it passes.
  const lockRef = useRef(null);

  // Swapping categories fades the reel out, jumps, and fades it back in —
  // Raycast's tab transition — instead of dragging past every card between.
  const [swapping, setSwapping] = useState(false);

  const cardW = isMobile ? 272 : 300;
  const gap = isMobile ? 14 : 32;
  const visualSize = Math.round(cardW * 0.86);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const measure = useCallback(() => {
    const reel = reelRef.current;
    if (!reel) return;
    const max = reel.scrollWidth - reel.clientWidth;
    const start = reel.scrollLeft < 8;
    const end = reel.scrollLeft > max - 8;
    // Same object back when nothing changed, so scrolling doesn't re-render.
    setEdges((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end }
    );
    if (lockRef.current) return;

    // At the very end the last category may be too short to reach the
    // leading edge, so it wins outright.
    if (reel.scrollLeft > max - 8) {
      setActive(stackCategories[stackCategories.length - 1].id);
      return;
    }
    const lead = reel.scrollLeft + parseFloat(getComputedStyle(reel).paddingLeft);
    const cards = reel.querySelectorAll("[data-card]");
    let current = stackCategories[0].id;
    for (const card of cards) {
      if (card.offsetLeft - cardW / 2 <= lead) current = card.dataset.category;
      else break;
    }
    setActive(current);
  }, [cardW]);

  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    let frame = null;
    const onScroll = () => {
      if (frame === null)
        frame = requestAnimationFrame(() => {
          frame = null;
          measure();
        });
    };
    measure();
    reel.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      reel.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure]);

  const scrollReelTo = useCallback(
    (left) => {
      reelRef.current?.scrollTo({
        left,
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [reduce]
  );

  // Shift + wheel (or a sideways trackpad swipe) glides the reel; a plain
  // vertical wheel still scrolls the page. Snapping is paused while the wheel
  // is moving and the reel settles on the nearest card once it stops.
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    let target = null;
    let frame = null;
    let settle = null;
    let restoreSnap = null;

    const glide = () => {
      const d = target - reel.scrollLeft;
      if (Math.abs(d) < 0.5) {
        reel.scrollLeft = target;
        frame = null;
        return;
      }
      reel.scrollLeft += d * 0.2;
      frame = requestAnimationFrame(glide);
    };

    const onWheel = (e) => {
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!e.shiftKey && !sideways) return;
      const raw = sideways ? e.deltaX : e.deltaY;
      if (!raw) return;
      e.preventDefault();
      e.stopPropagation(); // keep Lenis from also moving the page

      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? reel.clientWidth : 1;
      const max = reel.scrollWidth - reel.clientWidth;
      if (target === null) target = reel.scrollLeft;
      target = Math.max(0, Math.min(max, target + raw * unit));

      clearTimeout(restoreSnap);
      reel.style.scrollSnapType = "none";
      if (reduce) reel.scrollLeft = target;
      else if (frame === null) frame = requestAnimationFrame(glide);

      clearTimeout(settle);
      settle = setTimeout(() => {
        cancelAnimationFrame(frame);
        frame = null;
        target = null;
        const step = cardW + gap;
        const nearest = Math.min(max, Math.round(reel.scrollLeft / step) * step);
        scrollReelTo(nearest);
        restoreSnap = setTimeout(() => (reel.style.scrollSnapType = ""), 500);
      }, 140);
    };

    reel.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      reel.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(restoreSnap);
    };
  }, [cardW, gap, reduce, scrollReelTo]);

  const jumpTo = (categoryId) => {
    const reel = reelRef.current;
    const card = reel?.querySelector(`[data-category="${categoryId}"]`);
    if (!card) return;
    const left = card.offsetLeft - parseFloat(getComputedStyle(reel).paddingLeft);
    setActive(categoryId);
    clearTimeout(lockRef.current);
    lockRef.current = setTimeout(() => {
      lockRef.current = null;
      measure();
    }, 700);

    if (reduce) {
      reel.scrollTo({ left, behavior: "auto" });
      return;
    }
    setSwapping(true);
    setTimeout(() => {
      reel.scrollTo({ left, behavior: "instant" });
      requestAnimationFrame(() => setSwapping(false));
    }, 240);
  };

  const page = (dir) => {
    const reel = reelRef.current;
    if (!reel) return;
    // Move by as many whole cards as fit, so a page never splits a card.
    const step = cardW + gap;
    const pad = parseFloat(getComputedStyle(reel).paddingLeft);
    const perPage = Math.max(1, Math.floor((reel.clientWidth - pad) / step));
    scrollReelTo(reel.scrollLeft + dir * perPage * step);
  };

  return (
    <div ref={sectionRef} className="relative">
      {/* Top: heading left, segmented control right */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-md shrink-0">
          <h3 className="text-[20px] leading-snug font-semibold text-white sm:text-[22px]">
            There’s a tool for that.
          </h3>
          <p className="text-[20px] leading-snug text-white/45 sm:text-[22px]">
            Everything I build with, from the language up.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Stack categories"
          className="hide-scrollbar -mx-4 min-w-0 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          <div className="relative flex w-max items-center rounded-full bg-white/[0.03] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl">
            {stackCategories.map((c) => {
              const isActive = active === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => jumpTo(c.id)}
                  className={`relative cursor-pointer rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 sm:px-4 ${
                    isActive ? "text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stack-tab-backdrop"
                      className="absolute inset-0 rounded-full bg-[#1c1b22] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),inset_0_1px_0_rgba(255,255,255,0.08),0_4px_12px_-4px_rgba(0,0,0,0.7)]"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 36 }
                      }
                    />
                  )}
                  <span className="relative z-10">{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* The reel — full-bleed, but its first card lines up with the heading */}
      <motion.div
        className="relative left-1/2 mt-10 w-screen -translate-x-1/2 sm:mt-12"
        animate={
          swapping
            ? { opacity: 0, filter: "blur(10px)", scale: 0.985 }
            : // `filter: none` at rest: a lingering blur(0px) would keep the
              // whole reel on an offscreen filter layer for no visual gain.
              { opacity: 1, filter: "blur(0px)", scale: 1, transitionEnd: { filter: "none" } }
        }
        transition={{ duration: swapping ? 0.24 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          ref={reelRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Tech stack"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") page(1);
            if (e.key === "ArrowLeft") page(-1);
          }}
          className="hide-scrollbar relative flex snap-x snap-mandatory overflow-x-hidden overscroll-x-contain py-8 outline-none pointer-coarse:overflow-x-auto [--sp:1rem] sm:[--sp:2rem] md:[--sp:3.5rem] [--reel-pad:max(var(--sp),calc((100vw-72rem)/2))] [padding-inline:var(--reel-pad)] [scroll-padding-inline:var(--reel-pad)]"
          style={{ gap }}
        >
          {items.map((item, i) => (
            <StackCard
              key={`${item.category}-${item.name}`}
              item={item}
              index={i}
              width={cardW}
              visualSize={visualSize}
              revealed={revealed}
            />
          ))}

          {/* "Plus thousands more…" — the closing card */}
          <motion.a
            href={socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[18px] p-6"
            style={{
              width: cardW,
              boxShadow:
                "rgba(255,255,255,0.08) 0 1px 0 0 inset, rgba(255,255,255,0.05) 0 0 0 1px inset",
            }}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={revealed || reduce ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.7, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* A faded wall of every icon in the reel */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 grid grid-cols-5 gap-3 p-6 opacity-60 transition-opacity duration-500 group-hover:opacity-90 [mask-image:radial-gradient(120%_80%_at_50%_20%,black,transparent_75%)]"
            >
              {items.slice(0, 25).map((it) => (
                <span
                  key={it.name}
                  className="flex aspect-square items-center justify-center rounded-xl bg-gradient-to-b from-[#24222c] to-[#0e0d13] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                >
                  <img
                    src={it.icon}
                    alt=""
                    className="size-5 object-contain"
                    loading="lazy"
                    draggable={false}
                  />
                </span>
              ))}
            </div>
            <div className="relative">
              <h4 className="text-[20px] font-semibold text-white">
                Plus everything on GitHub…
              </h4>
              <span className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-medium text-white/60 transition-colors group-hover:text-white">
                Browse my repositories <LongArrow />
              </span>
            </div>
          </motion.a>
        </div>
      </motion.div>

      {/* Bottom: pagination */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-end">
        <div className="flex gap-3">
          {[
            { dir: -1, label: "Previous", disabled: edges.start, icon: "left" },
            { dir: 1, label: "Next", disabled: edges.end, icon: "right" },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={`${b.label} cards`}
              disabled={b.disabled}
              onClick={() => page(b.dir)}
              className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/[0.03] text-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-all duration-200 hover:bg-white/[0.08] hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/[0.03] sm:size-14"
            >
              <ArrowIcon dir={b.icon} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
