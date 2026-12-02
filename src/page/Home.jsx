import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import personalImage from "../assets/personal-image.jpg";
import Aurora from "../library/Aurora";
import { ShineBorder } from "../library/ShineBorder";
import { cn } from "../lib/utils";
import { AnimatedShinyText } from "../library/AnimatedShinyText";
import { TextShimmer } from "../library/TextShimmer";
import MyDisplay from "../components/BentoGrid";
import { ITSkillsMarquee } from "../components/SkillsMarque";
import { About } from "../components/sections/About";
import { Projects } from "../components/sections/Projects";
import { Experience } from "../components/sections/Experience";
import { Contact } from "../components/sections/Contact";
import { SectionHeading } from "../library/Reveal";
import { StackShowcase } from "../components/stack/StackShowcase";
import { scrollToSection } from "../hooks/useSmoothScroll";
import { profile } from "../data/content";

const Hero = () => {
  const reduce = useReducedMotion();

  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(8px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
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

      {/* Copy */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-10 px-4 select-none sm:gap-6 sm:px-8 md:gap-14">
        <motion.div
          {...rise(0.05)}
          className="flex flex-col items-center justify-center gap-1 sm:gap-2"
        >
          <div
            className={cn(
              "group glass-nav rounded-full text-base text-white transition-all ease-in hover:cursor-default"
            )}
          >
            <AnimatedShinyText className="inline-flex items-center justify-center px-3 py-1 text-xs transition ease-out select-none sm:px-4 sm:text-sm">
              <span>✨ I help brands turn bold ideas</span>
              <ArrowRight className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
            </AnimatedShinyText>
          </div>
          <TextShimmer
            className="text-center font-mono text-xs sm:text-[15px]"
            duration={2}
          >
            into beautiful & functional digital products.
          </TextShimmer>
        </motion.div>

        <motion.div
          {...rise(0.18)}
          className="flex flex-col items-center justify-center gap-1 sm:gap-2"
        >
          <h1 className="font-poiret text-center text-4xl font-bold tracking-wide text-neutral-300/80 drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)] sm:text-5xl md:text-6xl lg:text-7xl">
            Hi, I'm <span className="text-white">{profile.name}</span>
          </h1>
          <p className="text-center font-mono text-sm tracking-wide text-neutral-300/70 drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)] sm:text-base md:text-lg">
            {profile.tagline}
          </p>
        </motion.div>

        <motion.div
          {...rise(0.3)}
          className="flex flex-col items-center justify-center gap-1 sm:gap-2"
        >
          <TextShimmer
            className="text-center font-mono text-xs sm:text-[15px]"
            duration={2}
          >
            crafting seamless web experiences.
          </TextShimmer>
          <p className="font-poiret max-w-md text-center text-xs tracking-wide text-neutral-300/65 sm:max-w-none sm:text-sm">
            Currently building full-stack apps using React, Tailwind, Spring
            Boot &amp; Microservices ☁️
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
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.12] px-5 py-2.5 text-xs text-white backdrop-blur-xl transition-all duration-200 hover:border-white/35 hover:bg-white/[0.2] sm:text-sm"
          >
            View my work
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-5 py-2.5 text-xs text-white/75 backdrop-blur-xl transition-all duration-200 hover:border-white/25 hover:bg-white/[0.1] hover:text-white sm:text-sm"
          >
            Get in touch
          </button>
        </motion.div>
      </div>

      {/* Mobile: top/bottom shine borders */}
      <div className="absolute -top-1 left-0 z-20 flex h-[100px] w-full rounded-b-full sm:hidden">
        <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} />
      </div>
      <div className="absolute -bottom-1 left-0 z-20 flex h-[100px] w-full rounded-t-full sm:hidden">
        <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} />
      </div>

      {/* Desktop: left/right shine borders */}
      <div className="hidden sm:absolute sm:top-0 sm:-right-2 sm:z-20 sm:flex sm:h-full sm:w-[150px] sm:rounded-l-full md:w-[200px]">
        <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} />
      </div>
      <div className="hidden sm:absolute sm:top-0 sm:-left-2 sm:z-20 sm:flex sm:h-full sm:w-[150px] sm:rounded-r-full md:w-[200px]">
        <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} />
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
