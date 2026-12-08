import React from "react";
import { Outlet } from "react-router-dom";
import { motion, useScroll, useSpring } from "motion/react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { TbBrandLeetcode } from "react-icons/tb";
import { Mail, Volume2, VolumeX } from "lucide-react";
import { SlideTabs } from "../components/SlideTabs";
import { Dock, DockIcon } from "../library/DockContainer";
import { Footer } from "../components/Footer";
import { CustomCursor } from "../components/CustomCursor";
import { GitTimeline } from "../components/GitTimeline";
import { useSmoothScroll } from "../hooks/useSmoothScroll";
import { installSound, setSoundEnabled, useSoundEnabled } from "../lib/sound";
import { socials } from "../../data/content";
import logo from "../../assets/logo.png";

export const Layout = () => {
  useSmoothScroll();
  React.useEffect(() => installSound(), []);

  // Music + click sounds. Off until the visitor turns it on.
  const soundOn = useSoundEnabled();
  const soundLabel = soundOn ? "Turn sound off" : "Turn sound on";
  const toggleSound = () => setSoundEnabled(!soundOn);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="relative min-h-screen bg-[#060010] select-none">
      {/* Reading progress — thin enough to ignore, useful enough to keep */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress, originX: 0 }}
        className="fixed top-0 right-0 left-0 z-[200] h-[2px] bg-gradient-to-r from-violet-400 via-fuchsia-400 to-sky-400"
      />

      {/* Ambient glow behind the sections, so the frosted cards always have
          colour to blur. Plain CSS: the WebGL aurora lives in the hero only,
          one GL loop is enough. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="ambient-blob absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[#302b63]/55 blur-[120px]" />
        <div className="ambient-blob ambient-blob--slow absolute top-1/3 -left-40 h-[420px] w-[420px] rounded-full bg-[#4c1d95]/30 blur-[120px]" />
        <div className="ambient-blob ambient-blob--rev absolute -right-40 bottom-0 h-[460px] w-[460px] rounded-full bg-[#1e3a8a]/25 blur-[120px]" />
      </div>

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-black"
      >
        Skip to content
      </a>

      <div className="logo fixed top-0 left-0 z-50 hidden md:block">
        <img src={logo} alt="Amir Ali V" className="h-20" />
      </div>

      {/* Way back to the 3D version */}
      <div className="fixed top-4 right-4 z-[110] hidden md:block">
        <a
          href="/"
          className="glass-glow-btn inline-flex items-center gap-2 px-3.5 py-2 text-xs text-white/85 hover:text-white"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
          3D experience
        </a>
      </div>
      <div className="fixed top-[76px] right-3 z-[110] md:hidden">
        <a
          href="/"
          aria-label="Open the 3D experience"
          className="glass-glow-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-white/85"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
          3D
        </a>
      </div>

      <header className="fixed top-0 right-0 left-0 z-[100] flex justify-center p-4">
        <SlideTabs />
      </header>

      <main id="main" className="relative z-10">
        <Outlet />
        <Footer />
      </main>

      <div className="fixed right-0 bottom-0 left-0 z-[100] flex justify-center p-4">
        <Dock
          iconSize={44}
          iconMagnification={64}
          iconDistance={140}
          direction="middle"
        >
          <DockIcon href={socials.github} label="GitHub">
            <FaGithub size={19} className="text-white/60" />
          </DockIcon>
          <DockIcon href={socials.linkedin} label="LinkedIn">
            <FaLinkedin size={19} className="text-white/60" />
          </DockIcon>
          <DockIcon href={socials.leetcode} label="LeetCode">
            <TbBrandLeetcode size={19} className="text-white/60" />
          </DockIcon>
          <DockIcon href={socials.mail} target="_self" label="Email">
            <Mail size={18} className="text-white/60" />
          </DockIcon>
          <DockIcon
            role="button"
            tabIndex={0}
            aria-label={soundLabel}
            aria-pressed={soundOn}
            title={soundLabel}
            onClick={toggleSound}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleSound();
              }
            }}
          >
            {soundOn ? (
              <Volume2 size={18} className="text-violet-300" />
            ) : (
              <VolumeX size={18} className="text-white/60" />
            )}
          </DockIcon>
        </Dock>
      </div>

      <GitTimeline />

      <CustomCursor />

      {/* Moving film grain over everything */}
      <div aria-hidden="true" className="film-grain" />
    </div>
  );
};
