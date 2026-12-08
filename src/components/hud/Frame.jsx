import { useEffect, useRef } from "react";
import { profile } from "../../data/content";
import { SECTIONS, STATIONS, firstStationOf, useActiveStation, world } from "../../three/world/journey";
import { scrollToStation } from "../../hooks/useSmoothScroll";
import { setSoundEnabled, useSoundEnabled } from "../../lib/sound";
import { hush, say } from "../../lib/voice";
import { Clock } from "./Hud";
import logoMark from "../../assets/logo-mark.png";

/**
 * The console frame round the viewport: border with acid corners, the mark,
 * audio, a live readout of where you are, and the section nav.
 */
const SHORT = { experience: "Exp" };

function Mark() {
  return <img src={logoMark} alt="" className="h-7 w-auto drop-shadow-[0_0_10px_rgba(155,125,255,0.45)] sm:h-8" />;
}

/** The previous, lighter version of the site. */
function ClassicLink({ className = "" }) {
  return (
    <a href="/classic/" className={`hud pointer-events-auto flex items-center gap-2 py-2 hover:text-ink ${className}`} title="The previous, lighter version of this site">
      <span className="inline-block h-[7px] w-[7px] border border-current" aria-hidden="true" />
      Classic<span className="hidden sm:inline">&nbsp;site</span>
    </a>
  );
}

function AudioToggle() {
  const on = useSoundEnabled();
  const label = on ? "Turn sound and voice off" : "Turn sound and voice on";
  return (
    <button
      type="button"
      onClick={() => {
        setSoundEnabled(!on);
        if (on) hush();
        else say("sound.on", { force: true });
      }}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className="pointer-events-auto flex items-center gap-2.5 py-2"
    >
      <svg viewBox="0 0 28 12" className="h-3 w-7 overflow-visible" aria-hidden="true">
        <path
          d="M0 6 Q3.5 0 7 6 T14 6 T21 6 T28 6"
          fill="none"
          stroke={on ? "var(--acid)" : "#5f636b"}
          strokeWidth="1.6"
          className={on ? "animate-[wave_1.2s_linear_infinite]" : ""}
        />
      </svg>
      <span className={`hud ${on ? "text-ink" : ""}`}>Audio</span>
      <style>{`@keyframes wave{to{transform:translateX(-14px)}}`}</style>
    </button>
  );
}

function Readout() {
  const pct = useRef(null);
  const scroll = useRef(null);
  const bar = useRef(null);
  const active = useActiveStation();
  const next = STATIONS[active + 1];
  useEffect(() => {
    let raf;
    const N = STATIONS.length - 1;
    const loop = () => {
      const p = Math.min(1, world.f / N);
      if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (scroll.current) scroll.current.textContent = String(Math.round(window.scrollY)).padStart(5, "0");
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const total = Math.round((STATIONS.length - 1) * (typeof window !== "undefined" ? window.innerHeight : 900));
  return (
    <>
      {/* progress rail on the left edge */}
      <div className="absolute top-1/2 left-3 h-40 w-[2px] -translate-y-1/2 bg-white/10 sm:left-4">
        <div ref={bar} className="h-full w-full origin-top bg-acid" style={{ transform: "scaleY(0)" }} />
      </div>
      <div className="absolute bottom-7 left-9 hidden sm:block">
        <div className="font-mono text-[22px] leading-none tracking-[0.04em] text-acid">
          <span ref={pct}>000</span>
          <span className="ml-1 text-[11px] text-ink-3">%</span>
        </div>
        <div className="hud mt-2">
          <span className="hud-dim">Next //</span> <span className="text-ink">{next ? next.label : "End"}</span>
        </div>
        <div className="hud hud-dim hidden sm:block">
          Scroll <span ref={scroll}>00000</span> / {String(total).padStart(5, "0")}
        </div>
      </div>
    </>
  );
}

function Nav() {
  const active = useActiveStation();
  const current = STATIONS[active]?.section;
  return (
    <nav aria-label="Sections" className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 sm:bottom-4">
      <div
        className="pane flex items-center gap-0 px-4 py-2.5 sm:gap-2 sm:px-10"
        style={{ clipPath: "polygon(18px 0, calc(100% - 18px) 0, 100% 100%, 0 100%)" }}
      >
        {SECTIONS.map((s) => {
          const on = s.id === current;
          return (
            <button
              key={s.id}
              type="button"
              data-say={`nav.${s.id}`}
              onClick={() => scrollToStation(firstStationOf(s.id))}
              aria-current={on ? "true" : undefined}
              className={`hud flex items-center gap-1 px-1 py-1 !tracking-[0.06em] !text-[9.5px] sm:!tracking-[0.12em] transition-colors duration-300 hover:text-ink sm:!text-[11px] ${on ? "!text-ink" : ""}`}
            >
              <span className={`h-1.5 w-1.5 transition-colors duration-300 ${on ? "bg-acid" : "bg-transparent"}`} />
              <span className="sm:hidden">{SHORT[s.id] ?? s.label}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function Frame() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[90]">
      {/* border + acid corners */}
      <div className="absolute inset-2.5 border border-white/[0.07] sm:inset-3.5" />
      {[
        "top-2.5 left-2.5 border-t border-l sm:top-3.5 sm:left-3.5",
        "top-2.5 right-2.5 border-t border-r sm:top-3.5 sm:right-3.5",
        "bottom-2.5 left-2.5 border-b border-l sm:bottom-3.5 sm:left-3.5",
        "bottom-2.5 right-2.5 border-b border-r sm:bottom-3.5 sm:right-3.5",
      ].map((c) => (
        <div key={c} className={`absolute h-4 w-4 border-acid ${c}`} />
      ))}

      {/* top-left: mark */}
      <button
        type="button"
        onClick={() => scrollToStation(0)}
        data-say="hero.operator"
        aria-label={`${profile.name}, back to the top`}
        className="pointer-events-auto absolute top-6 left-6 flex items-center gap-3 sm:top-7 sm:left-9"
      >
        <Mark />
        <span className="hud hidden text-left leading-tight md:block">
          <span className="block text-ink">{profile.name}</span>
          <span className="hud-dim block">Software developer</span>
        </span>
      </button>

      {/* top-right: classic site + audio */}
      <div className="absolute top-5 right-6 flex items-center gap-5 sm:top-6 sm:right-9 sm:gap-7">
        <ClassicLink />
        <AudioToggle />
      </div>

      <Readout />

      {/* bottom-right: time + place */}
      <div className="hud absolute right-9 bottom-7 hidden text-right lg:block">
        <div className="text-ink">
          <Clock />
        </div>
        <div className="hud-dim">11.04° N / 76.08° E</div>
      </div>

      <Nav />
    </div>
  );
}
