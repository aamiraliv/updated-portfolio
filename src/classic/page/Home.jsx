import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import personalImage from "../../assets/personal-image.jpg";
import Aurora from "../library/Aurora";
import { ScrambleText } from "../library/ScrambleText";
import { HeroDust } from "../components/HeroDust";
import MyDisplay from "../components/BentoGrid";
import { ITSkillsMarquee } from "../components/SkillsMarque";
import { About } from "../components/sections/About";
import { Projects } from "../components/sections/Projects";
import { Experience } from "../components/sections/Experience";
import { Contact } from "../components/sections/Contact";
import { SectionHeading } from "../library/Reveal";
import { StackShowcase } from "../components/stack/StackShowcase";
import { DotMatrixName } from "../components/DotMatrixName";
import { scrollToSection } from "../hooks/useSmoothScroll";
import { profile } from "../../data/content";

const Hero = () => {
  const reduce = useReducedMotion();

  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(8px)" },
          // `filter: none` once settled, so the live canvases inside aren't
          // pushed through a filter on every frame.
          animate: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transitionEnd: { filter: "none" },
          },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      id="home"
      // The page behind the hero carries a drifting purple/blue glow, while the
      // hero ends in solid colour — that met in a hard line. Fading the whole
      // hero out at the bottom lets the glow show through instead.
      className="relative flex h-screen flex-col gap-2 overflow-hidden [mask-image:linear-gradient(to_bottom,black_72%,transparent)] sm:gap-4"
    >
      {/* Portrait */}
      <div className="absolute inset-0 z-0 h-full w-full">
        <img
          src={personalImage}
          alt={`${profile.name}, ${profile.role}`}
          className="h-full w-full object-cover object-center brightness-[1.35] contrast-[1.05] saturate-[1.1]"
        />
      </div>

      {/* Scrim — the portrait is high-contrast, so the copy needs a floor to
          sit on. Radial darkening in the middle, linear fade at the edges. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba(6,0,16,0.5)_0%,rgba(6,0,16,0.25)_45%,rgba(6,0,16,0.1)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-transparent via-transparent to-[#060010]"
      />

      {/* Aurora fog rolling over the top of the portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        <Aurora
          colorStops={["#0f0c29", "#302b63", "#24243e"]}
          blend={0.5}
          amplitude={1.0}
          speed={0.5}
          height="h-full"
        />
      </div>

      {/* Floating grains that scatter around the cursor */}
      <HeroDust className="z-[3]" />

      {/* Copy */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 px-4 select-none sm:gap-10 sm:px-8 md:gap-12">
        <motion.div
          {...rise(0.1)}
          className="flex flex-col items-center justify-center gap-1 sm:gap-2"
        >
          <h1 className="sr-only">Hi, I'm {profile.name}</h1>
          <p
            aria-hidden="true"
            className="font-poiret text-center text-xl font-bold tracking-wide text-neutral-300/80 drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)] sm:text-2xl md:text-3xl"
          >
            Hi, I'm
          </p>
          {/* The name as a field of dots that swirl around the pointer */}
          <DotMatrixName
            text={profile.name.toUpperCase()}
            className="mt-2 w-[min(92vw,60rem)] sm:mt-3"
          />
        </motion.div>

        {/* Who I am — decodes out of random code, and again every few seconds
            or on hover */}
        <motion.div {...rise(0.25)} className="flex items-center justify-center">
          <p className="font-code flex items-center gap-1 text-center text-sm tracking-wide text-white/70 drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)] sm:text-base md:text-lg">
            <span className="text-violet-300/50">&lt;</span>
            <ScrambleText
              text={profile.headline}
              trigger="mount"
              delay={0.7}
              loopEvery={7000}
              replayOnHover
            />
            <span className="text-violet-300/50">/&gt;</span>
            <span
              aria-hidden="true"
              className="code-caret ml-1 inline-block h-[1.05em] w-[0.5em] translate-y-[1px] bg-violet-300/60"
            />
          </p>
        </motion.div>

        {/* Hero actions */}
        <motion.div
          {...rise(0.42)}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => scrollToSection("works")}
            className="glass-glow-btn group inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs text-white sm:text-[13px]"
          >
            View my work
            <ArrowRight
              size={13}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className="glass-glow-btn glass-glow-btn--quiet inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs text-white/80 hover:text-white sm:text-[13px]"
          >
            Get in touch
          </button>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollToSection("about")}
        aria-label="Scroll to about section"
        initial={reduce ? false : { opacity: 0 }}
        animate={reduce ? false : { opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="absolute bottom-24 left-1/2 z-30 hidden -translate-x-1/2 cursor-pointer text-white/35 transition-colors hover:text-white/70 md:block"
      >
        <ChevronDown size={22} className="animate-float-slow" />
      </motion.button>
    </section>
  );
};

export const Home = () => (
  <div className="flex min-h-screen flex-col">
    <Hero />

    <About />

    {/* Stack + playground */}
    <section id="stack" className="relative px-4 py-16 sm:px-8 md:px-14">
      <SectionHeading eyebrow="Stack" title="Tools of the trade" />
      <div className="mt-16">
        <StackShowcase />
      </div>
      <div className="mt-8 flex items-center justify-center">
        <MyDisplay />
      </div>
      <ITSkillsMarquee />
    </section>

    <Projects />

    <Experience />

    <Contact />
  </div>
);
