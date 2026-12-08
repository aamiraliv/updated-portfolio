import React from "react";
import { ArrowUp } from "lucide-react";
import { profile } from "../../data/content";
import { scrollToSection } from "../hooks/useSmoothScroll";

export const Footer = () => (
  <footer className="relative z-20 border-t border-white/[0.07] px-4 py-8 sm:px-8 md:px-14">
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 pb-20 text-center sm:flex-row sm:text-left">
      <p className="font-mono text-[11px] text-white/35">
        © {new Date().getFullYear()} {profile.name} — built with React, Tailwind
        &amp; Motion.
      </p>

      <button
        type="button"
        onClick={() => scrollToSection("home", 0)}
        className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-[11px] text-white/45 backdrop-blur-md transition-all duration-200 hover:border-white/22 hover:bg-white/[0.09] hover:text-white/85"
      >
        Back to top
        <ArrowUp
          size={12}
          className="transition-transform duration-200 group-hover:-translate-y-0.5"
        />
      </button>
    </div>
  </footer>
);
