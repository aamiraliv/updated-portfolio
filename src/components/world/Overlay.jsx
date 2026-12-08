import { useState } from "react";
import copy from "copy-to-clipboard";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { TbBrandLeetcode } from "react-icons/tb";
import { ArrowUpRight, Copy, Download, Check } from "lucide-react";
import { profile, socials, stats, concepts, projects } from "../../data/content";
import { stack, stackCategories } from "../../data/stack";
import { STATIONS, TIMELINE, firstStationOf, useActiveStation } from "../../three/world/journey";
import { useEntered } from "../../lib/boot";
import { scrollToStation } from "../../hooks/useSmoothScroll";


/**
 * The copy that sits over the 3D. One fixed layer; each station's panel fades
 * in when the camera arrives there. Side panels drop to the bottom on phones.
 */
const lead = profile.summaryLong.split(". ")[0] + ".";

function Panel({ station, className = "", children }) {
  const active = useActiveStation();
  const entered = useEntered();
  const on = entered && active === station;
  return (
    <div data-on={on} aria-hidden={!on} className={`fade-swap absolute ${on ? "pointer-events-auto" : ""} ${className}`}>
      {children}
    </div>
  );
}

const Kicker = ({ n, children }) => (
  <div className="hud mb-4 flex items-center gap-3">
    <span className="text-acid">{String(n).padStart(2, "0")}</span>
    <span className="h-px w-8 bg-white/25" />
    <span>{children}</span>
  </div>
);

// Side columns on desktop; a sheet above the nav on phones.
const SIDE_L = "inset-x-5 bottom-[128px] sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-[7vw] sm:w-[min(420px,36vw)] sm:-translate-y-1/2";
const SIDE_R = "inset-x-5 bottom-[128px] sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:right-[7vw] sm:w-[min(440px,38vw)] sm:-translate-y-1/2";
const SHEET = "pane notch p-5 sm:p-6";

function Home() {
  return (
    <>
      {/* 0 — welcome: the 3D carries the words; the DOM only adds the HUD line */}
      <Panel station={0} className="inset-x-0 top-[84px] text-center sm:top-[34px]">
        <h1 className="sr-only">
          {profile.name}, software developer
        </h1>
        <div className="hud" aria-hidden="true">
          <span className="hud-acid">//</span> {profile.name} — {profile.location.split(",")[0]}, IN
        </div>
      </Panel>
      <Panel station={0} className="inset-x-0 bottom-[104px] flex justify-center sm:bottom-[110px]">
        <button type="button" className="hud hud-dim flex flex-col items-center gap-2 hover:text-ink" onClick={() => scrollToStation(1)}>
          Scroll to enter
          <span className="block h-7 w-px animate-pulse bg-gradient-to-b from-[var(--acid)] to-transparent" />
        </button>
      </Panel>

      {/* 1 — the operator at work: who I am */}
      <Panel station={1} className={SIDE_L}>
        <div>
          <Kicker n={1}>Operator</Kicker>
          <p className="display text-[clamp(30px,4.4vw,64px)] text-ink">
            Hi, I&apos;m <br />
            <span className="scan-acid">{profile.name.split(" ").slice(0, 2).join(" ")}.</span>
          </p>
          <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-ink-2 sm:text-[15px]">{lead}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" data-say="hero.work" className="btn btn-acid" onClick={() => scrollToStation(firstStationOf("works"))}>
              View works <ArrowUpRight size={15} />
            </button>
            <button type="button" data-say="hero.contact" className="btn btn-line" onClick={() => scrollToStation(firstStationOf("contact"))}>
              Contact
            </button>
          </div>
        </div>
      </Panel>
      <Panel station={1} className="right-[7vw] top-1/2 hidden -translate-y-1/2 lg:block">
        <button type="button" data-say="hero.operator" className="hud brackets flex flex-col items-start gap-1 px-4 py-3 text-left">
          <span className="text-ink">Software developer / online</span>
          <span className="hud-dim">Click to hear about me</span>
        </button>
      </Panel>
    </>
  );
}

function About() {
  const s = firstStationOf("about");
  return (
    <Panel station={s} className={SIDE_R}>
      <div className={SHEET}>
        <Kicker n={2}>About</Kicker>
        <h2 className="display text-[clamp(26px,3.1vw,44px)] text-ink">
          Systems that <span className="text-acid">ship</span>.
        </h2>
        <p className="mt-4 text-[14px] leading-relaxed text-ink-2 sm:text-[15px]">{profile.summaryLong}</p>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10">
          {stats.map((st) => (
            <div key={st.label} className="bg-panel px-4 py-3">
              <dt className="hud hud-dim !text-[9.5px]">{st.label}</dt>
              <dd className="display mt-1 text-[24px] text-ink">
                {st.value}
                <span className="text-acid">{st.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
        <ul className="mt-5 hidden flex-wrap gap-1.5 sm:flex">
          {concepts.map((c) => (
            <li key={c} className="hud border border-white/12 px-2 py-1 !text-[9.5px]">
              {c}
            </li>
          ))}
        </ul>
        <button type="button" data-say="about" className="hud mt-5 hidden text-acid hover:underline sm:block">
          ▶ Play summary
        </button>
      </div>
    </Panel>
  );
}

function Stack() {
  const s = firstStationOf("stack");
  return (
    <>
      <Panel station={s} className="top-[12vh] left-5 sm:top-[14vh] sm:left-[7vw]">
        <Kicker n={3}>Stack</Kicker>
        <h2 className="display text-[clamp(28px,4.6vw,68px)]">
          <span className="scan">Tools in</span>
          <br />
          <span className="scan-acid">orbit</span>
        </h2>
      </Panel>
      <Panel station={s} className="right-[7vw] top-1/2 hidden w-[min(330px,30vw)] -translate-y-1/2 sm:block">
        <div className={SHEET}>
          <ul className="space-y-3.5">
            {stackCategories.map((c) => (
              <li key={c.id}>
                <div className="hud mb-1 flex justify-between">
                  <span className="text-ink">{c.label}</span>
                  <span className="hud-dim">{String((stack[c.id] ?? []).length).padStart(2, "0")}</span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-ink-2">{(stack[c.id] ?? []).map((t) => t.name).join(" · ")}</p>
              </li>
            ))}
          </ul>
          <button type="button" data-say="stack" className="hud mt-5 text-acid hover:underline">
            ▶ Hear the summary
          </button>
        </div>
      </Panel>
    </>
  );
}

function Works() {
  const s0 = firstStationOf("works");
  return projects.slice(0, 4).map((p, i) => (
    <Panel key={p.id} station={s0 + i} className={SIDE_L}>
      <div className={SHEET}>
        <Kicker n={4}>
          Works — {String(i + 1).padStart(2, "0")} / 04
        </Kicker>
        <h2 className="display text-[clamp(26px,3vw,42px)] text-ink">{p.name}</h2>
        <div className="hud mt-2 text-acid">
          {p.subtitle} · {p.year}
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-ink-2">{p.blurb}</p>
        <ul className="mt-4 hidden space-y-1.5 sm:block">
          {p.highlights.slice(0, 3).map((h) => (
            <li key={h} className="flex gap-2.5 text-[13px] leading-snug text-ink-2">
              <span className="mt-[7px] h-1 w-1 shrink-0 bg-acid" />
              {h}
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.tech.map((t) => (
            <li key={t} className="hud border border-white/12 px-2 py-0.5 !text-[9.5px]">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="btn btn-line !h-10">
              <FaGithub size={14} /> {l.label}
            </a>
          ))}
          <button type="button" data-say={`project.${p.id}`} className="btn !h-10 !px-3 text-acid" aria-label={`Hear about ${p.name}`}>
            ▶ Brief
          </button>
        </div>
      </div>
    </Panel>
  ));
}

function Experience() {
  const s0 = firstStationOf("experience");
  return TIMELINE.map((t, k) => (
    <Panel key={k} station={s0 + k} className={SIDE_R}>
      <div className={SHEET}>
        <Kicker n={5}>
          Experience — {t.kind === "work" ? "Work" : "Education"}
        </Kicker>
        <div className="hud text-acid">
          {t.period}
          {t.current && " · Now"}
        </div>
        <h2 className="display mt-2 text-[clamp(22px,2.4vw,34px)] text-ink">{t.title}</h2>
        <div className="mt-1 text-[14px] text-ink-2">
          {t.org} · {t.location}
        </div>
        <ul className="mt-4 space-y-2">
          {t.points.slice(0, 4).map((pt, i) => (
            <li key={pt} className={`gap-2.5 text-[13px] leading-snug text-ink-2 ${i > 1 ? "hidden sm:flex" : "flex"}`}>
              <span className="font-mono text-[11px] text-acid">+</span>
              {pt}
            </li>
          ))}
        </ul>
        <button type="button" data-say={`exp.${k}`} className="hud mt-5 text-acid hover:underline">
          ▶ Read it out
        </button>
      </div>
    </Panel>
  ));
}

function Contact() {
  const s = firstStationOf("contact");
  const [copied, setCopied] = useState(false);
  return (
    <Panel station={s} className="inset-x-0 top-1/2 -translate-y-1/2 px-5 py-16 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -inset-y-24 -z-10"
        style={{ background: "radial-gradient(48% 50% at 50% 50%, rgba(6,0,16,0.88), rgba(6,0,16,0.55) 55%, transparent 80%)" }}
      />
      <Kicker n={6}>
        <span className="mx-auto">Contact</span>
      </Kicker>
      <h2 className="display text-[clamp(38px,8.4vw,140px)]">
        <span className="scan">Let's build</span>
        <br />
        <span className="scan-acid">something.</span>
      </h2>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <a href={socials.mail} className="btn btn-acid">
          {profile.email} <ArrowUpRight size={15} />
        </a>
        <button
          type="button"
          data-say="contact.email"
          className="btn btn-line"
          onClick={() => {
            copy(profile.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}
        </button>
        <a href={profile.resumeUrl} download className="btn btn-line">
          <Download size={14} /> Resume
        </a>
      </div>
      <div className="mt-5 flex items-center justify-center gap-5">
        {[
          [socials.github, "GitHub", FaGithub],
          [socials.linkedin, "LinkedIn", FaLinkedin],
          [socials.leetcode, "LeetCode", TbBrandLeetcode],
        ].map(([href, label, Icon]) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="hud flex items-center gap-2 hover:text-acid">
            <Icon size={15} /> {label}
          </a>
        ))}
      </div>
      <p className="hud hud-dim mt-10 !text-[10px]">© 2026 {profile.name} — built with React, Three.js &amp; GSAP</p>
    </Panel>
  );
}

export function Overlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      <Home />
      <About />
      <Stack />
      <Works />
      <Experience />
      <Contact />
    </div>
  );
}

/** The scroll track: one screen-height per station, with anchors per section. */
export function Track() {
  return (
    <div style={{ height: `${STATIONS.length * 100}lvh` }} className="relative">
      {STATIONS.map((st, i) =>
        st.index === 0 ? <div key={i} id={st.section} className="absolute inset-x-0 h-px" style={{ top: `${i * 100}lvh` }} /> : null,
      )}
    </div>
  );
}

