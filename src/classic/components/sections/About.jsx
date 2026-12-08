import React from "react";
import NumberFlow from "@number-flow/react";
import { useInView } from "react-intersection-observer";
import { GraduationCap, MapPin, Sparkles } from "lucide-react";
import { Reveal, SectionHeading } from "../../library/Reveal";
import { GlassChip, Spotlight, TiltCard } from "../../library/Glass";
import { concepts, education, profile, stats } from "../../../data/content";

/** A stat that counts up the first time it scrolls into view. */
const StatCard = ({ label, value, suffix, delay }) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.4 });

  return (
    <Reveal delay={delay} className="h-full">
      <div
        ref={ref}
        className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5"
      >
        <Spotlight size={240} />
        <div className="relative flex items-baseline gap-0.5 font-poiret text-4xl text-white sm:text-5xl">
          <NumberFlow
            value={inView ? value : 0}
            transformTiming={{ duration: 1200, easing: "ease-out" }}
          />
          <span className="text-2xl text-white/45">{suffix}</span>
        </div>
        <p className="relative mt-3 text-[11px] leading-snug tracking-wide text-neutral-400/80 uppercase">
          {label}
        </p>
      </div>
    </Reveal>
  );
};

export const About = () => (
  <section
    id="about"
    className="relative scroll-mt-24 px-4 py-24 sm:px-8 md:px-14 md:py-32"
  >
    <SectionHeading
      eyebrow="About"
      title="Who's behind the code"
      description={profile.summary}
    />

    <div className="mx-auto mt-16 grid w-full max-w-6xl gap-4 lg:grid-cols-3">
      {/* Narrative card */}
      <Reveal direction="right" className="lg:col-span-2">
        <TiltCard
          max={4}
          className="group h-full overflow-hidden rounded-3xl p-7 sm:p-9"
        >
          <Spotlight />
          <div className="relative">
            <Sparkles className="mb-5 text-white/35" size={26} />
            <p className="text-base leading-relaxed text-neutral-300/90 sm:text-lg">
              {profile.summaryLong}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {concepts.map((c) => (
                <GlassChip key={c}>{c}</GlassChip>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400/70">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} /> {profile.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Java Full Stack Developer at Lenok Solutions
              </span>
            </div>
          </div>
        </TiltCard>
      </Reveal>

      {/* Education card */}
      <Reveal direction="left" delay={0.1}>
        <TiltCard
          max={4}
          className="group h-full overflow-hidden rounded-3xl p-7"
        >
          <Spotlight size={260} />
          <div className="relative">
            <GraduationCap className="mb-5 text-white/35" size={26} />
            <h3 className="font-poiret text-2xl text-neutral-200">Education</h3>
            {education.map((e) => (
              <div key={e.degree} className="mt-5">
                <p className="text-sm font-medium text-neutral-100">
                  {e.degree}
                </p>
                <p className="mt-1 text-xs text-neutral-400/80">
                  {e.institution}
                </p>
                <p className="mt-1 font-mono text-[11px] text-neutral-500">
                  {e.period} · {e.location}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-neutral-400/70">
                  {e.note}
                </p>
              </div>
            ))}
          </div>
        </TiltCard>
      </Reveal>
    </div>

    {/* Counters */}
    <div className="mx-auto mt-4 grid w-full max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s, i) => (
        <StatCard key={s.label} {...s} delay={i * 0.08} />
      ))}
    </div>

  </section>
);
