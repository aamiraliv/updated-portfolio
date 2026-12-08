import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { profile } from "../../data/content";
import { getProgress, setEntered, useBootProgress } from "../../lib/boot";
import { getAudioContext, playBoot, playLock, playMiss, setSoundEnabled } from "../../lib/sound";
import { say } from "../../lib/voice";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { world } from "../../three/world/journey";
import logoMark from "../../assets/logo-mark.png";

/**
 * Boot screen = loader + entry game. A radar instrument fills its tick ring
 * as the site really loads (fonts, the 3D code, shader compile, warm-up
 * frames). When everything is ready it becomes the sync game: three rings
 * spin, stop each when its acid key reaches the pointer. Skippable, and only
 * played once per visit; later visits enter as soon as loading finishes.
 */
const SESSION_KEY = "boot-done";
const SPEEDS = [0.9, -1.2, 1.6];
const WINDOW = 0.28;
const TAU = Math.PI * 2;
const RINGS = [
  { r: 224, w: 30, n: 26 },
  { r: 178, w: 28, n: 20 },
  { r: 132, w: 24, n: 14 },
];
const TICKS = 120;

export const bootPassed = () => {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
};

// deterministic pseudo-random so the rings look the same every visit
const rand = (s) => {
  const x = Math.sin(s * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const arc = (r0, r1, a0, a1) => {
  const p = (r, a) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)}Z`;
};

function useRingSegments() {
  return useMemo(
    () =>
      RINGS.map((ring, ri) => {
        const segs = [];
        const step = TAU / ring.n;
        for (let i = 0; i < ring.n; i++) {
          const key = i === 0;
          const k = rand(ri * 100 + i);
          if (!key && k < 0.18) continue; // gaps
          const a0 = i * step - step / 2 + 0.035;
          const len = key ? step - 0.07 : step * (0.45 + 0.5 * rand(ri * 50 + i * 3)) - 0.035;
          // split some segments into two thinner bands
          const split = !key && k > 0.72;
          segs.push({ d: arc(ring.r - ring.w / 2, split ? ring.r - 2 : ring.r + ring.w / 2, a0, a0 + len), key, fill: !key && k > 0.55 && k < 0.72, flick: !key && k > 0.9 });
          if (split) segs.push({ d: arc(ring.r + 3, ring.r + ring.w / 2, a0, a0 + len * 0.6), key: false });
        }
        return segs;
      }),
    [],
  );
}

export function BootScreen({ onDone }) {
  const root = useRef(null);
  const svg = useRef(null);
  const ringEls = useRef([]);
  const sweep = useRef(null);
  const counter = useRef(null);
  const tickEls = useRef([]);
  const progress = useBootProgress();
  const segments = useRingSegments();
  const [phase, setPhase] = useState("loading"); // loading → ready → play → done
  const [locked, setLocked] = useState(0);
  const coarse = useMemo(() => matchMedia("(pointer: coarse)").matches, []);
  const game = useMemo(
    () => ({ active: -1, shown: 0, cooldown: 0, rings: SPEEDS.map((s, i) => ({ angle: 1.1 + i * 2.2, speed: s * 0.25, locked: false, shake: 0 })) }),
    [],
  );

  // the instrument: spin rings, sweep the needle, count up, fill ticks
  useEffect(() => {
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = getProgress();
      game.shown += (target - game.shown) * (1 - Math.pow(0.02, dt));
      if (target >= 0.999 && game.shown > 0.995) game.shown = 1;
      const pct = Math.round(game.shown * 100);
      if (counter.current) counter.current.textContent = String(pct).padStart(3, "0");
      const lit = Math.round(game.shown * TICKS);
      tickEls.current.forEach((el, i) => el && el.setAttribute("data-on", i < lit ? "1" : "0"));
      if (sweep.current) sweep.current.setAttribute("transform", `rotate(${((now / 1000) * 140) % 360})`);
      game.rings.forEach((r, i) => {
        if (r.locked) r.angle += (Math.round(r.angle / TAU) * TAU - r.angle) * (1 - Math.pow(0.001, dt));
        else r.angle += r.speed * dt;
        r.shake *= Math.pow(0.02, dt);
        const jitter = Math.sin(now / 18) * r.shake * 4;
        ringEls.current[i]?.setAttribute("transform", `rotate(${(r.angle * 180) / Math.PI + jitter})`);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game]);

  const enter = useCallback(
    (how) => {
      setPhase("done");
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      window.scrollTo(0, 0);
      setEntered();
      playBoot();
      const reduced = prefersReducedMotion();
      const tl = gsap.timeline({ onComplete: () => onDone?.() });
      tl.to(world, { intro: 1, duration: reduced ? 0.01 : 3, ease: "power2.inOut" }, 0.25);
      tl.to(svg.current, { scale: reduced ? 1 : 1.5, opacity: 0, duration: 1.1, ease: "expo.in" }, how === "auto" ? 0 : 0.5);
      tl.to(root.current, { opacity: 0, duration: 0.9, ease: "power2.inOut" }, how === "auto" ? 0.3 : 0.9);
      tl.set(root.current, { display: "none" });
    },
    [onDone],
  );

  // ready when loading is done and the GPU has warmed up
  useEffect(() => {
    if (phase !== "loading" || progress < 0.999) return;
    const id = setInterval(() => {
      if (!world.ready || game.shown < 1) return;
      clearInterval(id);
      setPhase("ready");
    }, 100);
    return () => clearInterval(id);
  }, [phase, progress, game, enter]);

  // The first click is also what lets the browser play audio, so it asks:
  // with sound or without. Returning visitors go straight in; first-timers
  // get the sync game.
  const start = useCallback(
    (withSound) => {
      getAudioContext();
      setSoundEnabled(withSound, { quiet: true });
      if (bootPassed()) {
        say("boot.skip");
        enter("skip");
        return;
      }
      game.rings.forEach((r, i) => (r.speed = SPEEDS[i]));
      game.active = 0;
      setPhase("play");
      say("boot.start");
    },
    [game, enter],
  );

  const attempt = useCallback(() => {
    const i = game.active;
    if (i < 0 || performance.now() < game.cooldown) return;
    const r = game.rings[i];
    const a = ((r.angle % TAU) + TAU) % TAU;
    if (Math.min(a, TAU - a) < WINDOW) {
      r.locked = true;
      playLock(i);
      const n = i + 1;
      setLocked(n);
      if (n === game.rings.length) {
        game.active = -1;
        say("boot.done");
        setTimeout(() => enter("game"), 450);
      } else game.active = n;
    } else {
      r.shake = 1;
      game.cooldown = performance.now() + 550;
      playMiss();
    }
  }, [game, enter]);

  const skip = useCallback(() => {
    if (phase === "loading" || phase === "done") return;
    getAudioContext();
    if (phase === "ready") setSoundEnabled(false, { quiet: true });
    say("boot.skip");
    enter("skip");
  }, [phase, enter]);

  const act = useCallback(() => {
    if (phase === "ready") start(true);
    else if (phase === "play") attempt();
  }, [phase, start, attempt]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") return skip();
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act, skip]);

  const status =
    phase === "loading"
      ? progress < 0.15
        ? "Loading type"
        : progress < 0.45
          ? "Fetching world"
          : progress < 0.85
            ? "Compiling shaders"
            : "Warming up"
      : null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-label="Loading. When ready, choose to continue with or without audio."
      className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-void text-ink select-none"
      onPointerDown={(e) => {
        if (e.button === 0 && phase === "play" && !e.target.closest("button, a")) act();
      }}
    >
      <style>{`
        .boot-tick{stroke:#25282e;transition:stroke .25s}
        .boot-tick[data-on="1"]{stroke:var(--acid)}
        @keyframes boot-flick{0%,100%{fill:#14161a}50%{fill:var(--acid)}}
        .boot-flick{animation:boot-flick 1.6s steps(2) infinite}
      `}</style>

      <svg
        ref={svg}
        viewBox="-300 -300 600 600"
        className="w-[min(78vmin,560px)] overflow-visible"
        aria-hidden="true"
      >
        {/* tick ring: fills with real progress */}
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / TICKS) * TAU;
          const long = i % 10 === 0;
          const r0 = long ? 268 : 274;
          return (
            <line
              key={i}
              ref={(el) => (tickEls.current[i] = el)}
              className="boot-tick"
              x1={Math.sin(a) * r0}
              y1={-Math.cos(a) * r0}
              x2={Math.sin(a) * 286}
              y2={-Math.cos(a) * 286}
              strokeWidth={long ? 3 : 2}
            />
          );
        })}
        <circle r="258" fill="none" stroke="#1d2025" strokeWidth="1" />
        <line x1="-300" y1="0" x2="300" y2="0" stroke="#171227" />
        <line x1="0" y1="-300" x2="0" y2="300" stroke="#171227" />

        {/* needle */}
        <g ref={sweep}>
          <line x1="0" y1="0" x2="0" y2="-250" stroke="var(--acid)" strokeWidth="2" opacity="0.85" />
          <rect x="-5" y="-256" width="10" height="10" fill="var(--acid)" />
        </g>

        {/* the three rings (also the game) */}
        {segments.map((segs, ri) => (
          <g key={ri} ref={(el) => (ringEls.current[ri] = el)}>
            {segs.map((s, k) => (
              <path
                key={k}
                d={s.d}
                className={s.flick ? "boot-flick" : undefined}
                fill={s.key ? (phase === "loading" ? "#2a2e35" : "var(--acid)") : s.fill ? "#14161a" : "none"}
                stroke={locked > ri ? "var(--acid)" : s.key ? "var(--acid)" : "#3a3e46"}
                strokeWidth="1.5"
                opacity={phase === "play" && game.active > ri && !s.key ? 0.55 : 1}
              />
            ))}
          </g>
        ))}

        {/* pointer */}
        <path d="M-9 -300 L9 -300 L0 -284 Z" fill="var(--acid)" />

        {/* centre mark */}
        <rect x="-66" y="-44" width="132" height="88" rx="16" fill="#0a0614" stroke="var(--acid)" strokeOpacity="0.55" strokeWidth="2" />
        <image href={logoMark} x="-52" y="-32" width="104" height="63" />
      </svg>

      {/* status + controls */}
      <div className="mt-6 flex min-h-[132px] flex-col items-center gap-4 sm:mt-8">
        {phase === "loading" && (
          <>
            <div className="font-mono text-[15px] tracking-[0.18em] text-acid">
              [<span ref={counter}>000</span>]
            </div>
            <div className="hud hud-dim">{status}…</div>
          </>
        )}
        {phase === "ready" && (
          <>
            <div className="flex flex-col items-center gap-2.5 sm:flex-row">
              <button type="button" onClick={() => start(true)} className="btn btn-acid !h-12 !px-6" autoFocus>
                <svg viewBox="0 0 28 12" className="h-3 w-7" aria-hidden="true">
                  <path d="M0 6 Q3.5 0 7 6 T14 6 T21 6 T28 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                Continue with audio
              </button>
              <button type="button" onClick={() => start(false)} className="btn btn-line !h-12 !px-5">
                Without audio
              </button>
            </div>
            <a href="/classic/" className="hud hud-dim mt-1 hover:text-ink">
              Prefer a lighter page? <span className="text-acid">Classic site →</span>
              {coarse && <span className="block text-center normal-case opacity-70">easier on phones</span>}
            </a>
          </>
        )}
        {phase === "play" && (
          <div className="hud text-ink" aria-live="polite">
            Lock ring {Math.min(locked + 1, 3)} / 3 — {coarse ? "tap" : "Space"} when the key hits the pointer
          </div>
        )}
        {phase === "done" && <div className="hud hud-acid">Access granted</div>}

        {phase === "play" && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={skip} className="btn btn-line !h-9 !px-3.5 !text-[10.5px]">
              Skip →
            </button>
          </div>
        )}
      </div>

      {/* corners */}
      <div className="hud pointer-events-none absolute top-6 left-6 sm:left-8">
        <div className="text-ink">{profile.name}</div>
        <div className="hud-dim">Workspace / v2026</div>
      </div>
      <div className="hud pointer-events-none absolute top-6 right-6 text-right sm:right-8">
        <div className="text-ink">Software developer</div>
        <div className="hud-dim">{profile.location.split(",")[0]} / IN</div>
      </div>
      <div className="hud hud-dim pointer-events-none absolute bottom-6 left-6 hidden sm:left-8 sm:block">Esc to skip</div>
      <div className="hud hud-dim pointer-events-none absolute right-6 bottom-6 sm:right-8">Best with headphones</div>
    </div>
  );
}
