import React, { useEffect, useRef, useState } from "react";
import { scrollToSection } from "../hooks/useSmoothScroll";

/**
 * A git history pinned to the left edge. As the page scrolls, the branch
 * draws itself down and each section lights up as a commit. Works sits on a
 * short feature branch that merges back before Experience.
 *
 * Desktop only, hidden over the hero, and it only touches the DOM through
 * refs on scroll, so React never re-renders per frame.
 */
const COMMITS = [
  { id: "about", hash: "a3f9c21", msg: "about" },
  { id: "stack", hash: "7be04d8", msg: "stack" },
  { id: "works", hash: "c1d55ea", msg: "works", branch: true },
  { id: "experience", hash: "09fa3b7", msg: "experience" },
  { id: "contact", hash: "e64c2f0", msg: "contact" },
];

const TOP = 18;
const GAP = 64;
const MAIN_X = 7;
const BRANCH_X = 21;
const HEIGHT = TOP * 2 + GAP * (COMMITS.length - 1);
const nodeY = (i) => TOP + i * GAP;
const nodeX = (c) => (c.branch ? BRANCH_X : MAIN_X);

// Out of main after Stack, through Works, back into main at Experience.
const BRANCH_PATH = `M${MAIN_X} ${nodeY(1)} C${MAIN_X} ${nodeY(1) + 26}, ${BRANCH_X} ${nodeY(1) + 18}, ${BRANCH_X} ${nodeY(2) - 16} L${BRANCH_X} ${nodeY(2) + 16} C${BRANCH_X} ${nodeY(3) - 18}, ${MAIN_X} ${nodeY(3) - 26}, ${MAIN_X} ${nodeY(3)}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const GitTimeline = () => {
  const fillRef = useRef(null);
  const branchRef = useRef(null);
  const headRef = useRef(null);
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const branch = branchRef.current;
    const branchLen = branch.getTotalLength();
    branch.style.strokeDasharray = `${branchLen}`;
    let frame = null;
    let lastActive = -2;
    let lastShown = null;

    const update = () => {
      frame = null;
      const els = COMMITS.map((c) => document.getElementById(c.id));
      if (els.some((el) => !el)) return;
      // A section counts as "reached" once its top passes 40% down the screen.
      const ref = window.innerHeight * 0.4;
      const tops = els.map((el) => el.getBoundingClientRect().top - ref);

      let p;
      if (tops[0] > 0) {
        p = -tops[0] / (window.innerHeight * 0.6); // negative: before About
      } else {
        let i = 0;
        while (i < tops.length - 1 && tops[i + 1] <= 0) i++;
        p =
          i === tops.length - 1
            ? i
            : i + -tops[i] / Math.max(1, tops[i + 1] - tops[i]);
      }

      const fp = clamp(p, 0, COMMITS.length - 1);
      const fillY = nodeY(0) + fp * GAP;
      fillRef.current.setAttribute("y2", fillY.toFixed(1));

      const bp = clamp((p - 1) / 2, 0, 1);
      branch.style.strokeDashoffset = `${branchLen * (1 - bp)}`;

      // HEAD rides the branch while Works is in play, the main line otherwise.
      let hx = MAIN_X;
      let hy = fillY;
      if (p > 1 && p < 3) {
        const pt = branch.getPointAtLength(branchLen * bp);
        hx = pt.x;
        hy = pt.y;
      }
      headRef.current.style.transform = `translate(${hx}px, ${hy}px)`;

      const nextShown = p > -0.6;
      if (nextShown !== lastShown) setShown((lastShown = nextShown));
      const nextActive = p < -0.05 ? -1 : Math.floor(fp + 0.02);
      if (nextActive !== lastActive) setActive((lastActive = nextActive));
    };

    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <nav
      aria-label="Section timeline"
      aria-hidden={!shown}
      className={`pointer-events-none fixed top-1/2 left-3 z-[60] hidden -translate-y-1/2 transition-opacity duration-500 xl:block ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      style={{ width: BRANCH_X + 12, height: HEIGHT }}
    >
      <svg
        aria-hidden="true"
        width={BRANCH_X + 12}
        height={HEIGHT}
        className="absolute inset-0 overflow-visible"
      >
        <defs>
          <linearGradient
            id="git-fill"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={nodeY(0)}
            x2="0"
            y2={nodeY(COMMITS.length - 1)}
          >
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="0.6" stopColor="#e879f9" />
            <stop offset="1" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        {/* Tracks */}
        <line
          x1={MAIN_X}
          y1={nodeY(0)}
          x2={MAIN_X}
          y2={nodeY(COMMITS.length - 1)}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1.5"
        />
        <path
          d={BRANCH_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {/* Progress */}
        <line
          ref={fillRef}
          x1={MAIN_X}
          y1={nodeY(0)}
          x2={MAIN_X}
          y2={nodeY(0)}
          stroke="url(#git-fill)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          ref={branchRef}
          d={BRANCH_PATH}
          fill="none"
          stroke="#e879f9"
          strokeOpacity="0.85"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* HEAD — the glowing tip that travels the history */}
      <span
        aria-hidden="true"
        ref={headRef}
        className="absolute top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_2px_rgba(196,181,253,0.9),0_0_18px_4px_rgba(167,139,250,0.45)]"
      />

      {COMMITS.map((c, i) => {
        const reached = i <= active;
        const isActive = i === active;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => scrollToSection(c.id)}
            aria-label={`Go to ${c.msg}`}
            aria-current={isActive ? "step" : undefined}
            tabIndex={shown ? 0 : -1}
            className="group pointer-events-auto absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center"
            style={{ left: nodeX(c), top: nodeY(i) }}
          >
            <span
              className={`block rounded-full border transition-all duration-300 ${
                isActive
                  ? "h-2.5 w-2.5 border-fuchsia-200 bg-violet-400 shadow-[0_0_10px_2px_rgba(167,139,250,0.7)]"
                  : reached
                    ? "h-2 w-2 border-violet-300/80 bg-violet-400/70"
                    : "h-2 w-2 border-white/25 bg-[#060010] group-hover:border-white/60"
              }`}
            />
            {/* Commit label: on hover/focus, and kept for the current one on
                very wide screens where there's room beside the content. */}
            <span
              className={`font-code pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-md border border-white/10 bg-[#0b0618]/70 px-2 py-0.5 text-[10px] whitespace-nowrap backdrop-blur-md transition-all duration-200 ${
                isActive
                  ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 2xl:opacity-100"
                  : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              }`}
            >
              <span className="text-amber-300/80">{c.hash}</span>{" "}
              <span className="text-white/40">
                {c.branch ? "feat/" : "main/"}
              </span>
              <span className="text-white/80">{c.msg}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
};
