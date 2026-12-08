import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Github } from "lucide-react";
import { Reveal, SectionHeading } from "../../library/Reveal";
import { GlassChip, Spotlight } from "../../library/Glass";
import { projects } from "../../../data/content";
import { cn } from "../../lib/utils";

const ProjectCard = ({ project, index }) => {
  const [open, setOpen] = useState(false);
  const panelId = `project-detail-${project.id}`;

  return (
    <Reveal
      delay={index * 0.08}
      direction={index % 2 === 0 ? "right" : "left"}
      className="h-full"
    >
      <article className="glass-panel group relative h-full overflow-hidden rounded-3xl">
        <Spotlight size={420} />

        {/* Accent wash that warms up on hover */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-br opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-40",
            project.accent
          )}
        />

        <div className="relative flex h-full flex-col p-7 sm:p-8">
          <header className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-poiret text-3xl tracking-wide text-neutral-100 sm:text-4xl">
                {project.name}
              </h3>
              <p className="mt-1 font-mono text-[11px] tracking-[0.18em] text-white/40 uppercase">
                {project.subtitle}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-white/45">
              {project.year}
            </span>
          </header>

          <p className="mt-5 text-sm leading-relaxed text-neutral-300/85">
            {project.blurb}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <GlassChip key={t}>{t}</GlassChip>
            ))}
          </div>

          {/* Expandable detail — keeps the grid tidy but hides nothing */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            className="mt-6 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-white/55 transition-colors hover:text-white"
          >
            {open ? "Hide details" : "What I built"}
            <ChevronDown
              size={14}
              className={cn(
                "transition-transform duration-300",
                open && "rotate-180"
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={panelId}
                key="detail"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ul className="mt-4 space-y-2.5 border-l border-white/10 pl-4">
                  {project.highlights.map((h, i) => (
                    <motion.li
                      key={h}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * i, duration: 0.3 }}
                      className="text-xs leading-relaxed text-neutral-400/85"
                    >
                      {h}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <footer className="mt-auto flex flex-wrap gap-2.5 pt-7">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-xs text-white/75 backdrop-blur-md transition-all duration-200 hover:border-white/25 hover:bg-white/[0.12] hover:text-white"
              >
                <Github size={13} />
                {link.label}
                <ArrowUpRight
                  size={13}
                  className="transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                />
              </a>
            ))}
          </footer>
        </div>
      </article>
    </Reveal>
  );
};

export const Projects = () => (
  <section
    id="works"
    className="relative scroll-mt-24 px-4 py-24 sm:px-8 md:px-14 md:py-32"
  >
    <SectionHeading
      eyebrow="Works"
      title="Things I've built"
      description="Microservice backends, React front-ends, and the delivery pipeline that gets them out the door. Expand any card to see what went into it."
    />

    <div className="mx-auto mt-16 grid w-full max-w-6xl gap-4 md:grid-cols-2">
      {projects.map((p, i) => (
        <ProjectCard key={p.id} project={p} index={i} />
      ))}
    </div>
  </section>
);
