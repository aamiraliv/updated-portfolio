import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Briefcase, GraduationCap } from "lucide-react";
import { Reveal, SectionHeading } from "../../library/Reveal";
import { GlassChip, Spotlight } from "../../library/Glass";
import { education, experience } from "../../../data/content";

/** Work and study merged into one chronological rail. */
const timeline = [
  ...experience.map((e) => ({
    kind: "work",
    title: e.role,
    org: e.company,
    period: e.period,
    location: e.location,
    current: e.current,
    points: e.points,
  })),
  ...education.map((e) => ({
    kind: "study",
    title: e.degree,
    org: e.institution,
    period: e.period,
    location: e.location,
    current: false,
    points: [e.note],
  })),
];

export const Experience = () => {
  const railRef = useRef(null);

  // The rail fills as the section scrolls past, so progress is legible at a glance.
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });
  const scaleY = useTransform(fill, [0, 1], [0, 1]);

  return (
    <section
      id="experience"
      className="relative scroll-mt-24 px-4 py-24 sm:px-8 md:px-14 md:py-32"
    >
      <SectionHeading
        eyebrow="Experience"
        title="Where I've been"
        description="Where I work now, where I started, and the diploma that got me here."
      />

      <div ref={railRef} className="relative mx-auto mt-16 w-full max-w-4xl">
        {/* The rail itself */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[15px] w-px bg-white/10 sm:left-[19px]"
        >
          <motion.div
            style={{ scaleY, originY: 0 }}
            className="h-full w-full bg-gradient-to-b from-violet-400/80 via-indigo-400/60 to-transparent"
          />
        </div>

        <ol className="space-y-5">
          {timeline.map((item, i) => (
            <li key={`${item.title}-${item.org}`} className="relative pl-12 sm:pl-16">
              {/* Node */}
              <Reveal direction="none" delay={i * 0.1}>
                <span className="glass-panel absolute top-5 left-0 flex h-8 w-8 items-center justify-center rounded-full sm:h-10 sm:w-10">
                  {item.kind === "work" ? (
                    <Briefcase size={14} className="text-white/65" />
                  ) : (
                    <GraduationCap size={14} className="text-white/65" />
                  )}
                </span>
              </Reveal>

              <Reveal direction="right" delay={i * 0.1 + 0.05}>
                <div className="glass-panel group relative overflow-hidden rounded-2xl p-6 sm:p-7">
                  <Spotlight size={360} />
                  <div className="relative flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-medium text-neutral-100 sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-neutral-400/85">
                        {item.org} · {item.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.current && (
                        <GlassChip className="border-emerald-300/25 bg-emerald-400/10 text-emerald-200/90">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          </span>
                          Current
                        </GlassChip>
                      )}
                      <span className="font-mono text-[11px] whitespace-nowrap text-white/45">
                        {item.period}
                      </span>
                    </div>
                  </div>

                  <ul className="relative mt-5 space-y-2.5">
                    {item.points.map((p) => (
                      <li
                        key={p}
                        className="flex gap-2.5 text-xs leading-relaxed text-neutral-400/85 sm:text-[13px]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/30"
                        />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
