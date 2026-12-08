import React, { useState } from "react";
import copy from "copy-to-clipboard";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, Mail, Phone } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { TbBrandLeetcode } from "react-icons/tb";
import { Reveal, SectionHeading } from "../../library/Reveal";
import { Spotlight, TiltCard } from "../../library/Glass";
import { profile, socials } from "../../../data/content";

const links = [
  { label: "GitHub", href: socials.github, Icon: FaGithub },
  { label: "LinkedIn", href: socials.linkedin, Icon: FaLinkedin },
  { label: "LeetCode", href: socials.leetcode, Icon: TbBrandLeetcode },
];

export const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    if (!copy(profile.email)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 px-4 pt-24 pb-16 sm:px-8 md:px-14 md:pt-32"
    >
      <SectionHeading
        eyebrow="Contact"
        title="Let's build something"
        description="Open to full-time and remote roles, freelance work, or just a conversation about an interesting problem."
      />

      <div className="mx-auto mt-16 w-full max-w-4xl">
        <Reveal>
          <TiltCard max={3} className="group overflow-hidden rounded-3xl p-8 sm:p-12">
            <Spotlight size={520} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 h-64 w-96 -translate-x-1/2 bg-gradient-to-b from-violet-500/25 to-transparent blur-3xl"
            />

            <div className="relative flex flex-col items-center text-center">
              <p className="font-mono text-[11px] tracking-[0.25em] text-white/40 uppercase">
                Say hello
              </p>

              {/* Email — click anywhere on it to copy */}
              <button
                type="button"
                onClick={copyEmail}
                aria-label={`Copy email address ${profile.email}`}
                className="group/mail mt-5 inline-flex cursor-pointer items-center gap-3 rounded-2xl px-2 py-1 transition-colors"
              >
                <span className="font-poiret text-2xl break-all text-neutral-100 transition-colors group-hover/mail:text-white sm:text-4xl">
                  {profile.email}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="done"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      className="text-emerald-400"
                    >
                      <Check size={18} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      className="text-white/35 group-hover/mail:text-white/70"
                    >
                      <Copy size={18} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <p className="mt-2 h-4 font-mono text-[11px] text-emerald-400/90">
                {copied ? "Copied to clipboard" : ""}
              </p>

              {/* Primary actions */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={socials.mail}
                  className="group/cta inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.12] px-6 py-3 text-sm text-white backdrop-blur-md transition-all duration-200 hover:border-white/35 hover:bg-white/[0.2]"
                >
                  <Mail size={15} />
                  Send an email
                  <ArrowUpRight
                    size={15}
                    className="transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5"
                  />
                </a>
                <a
                  href={profile.resumeUrl}
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-6 py-3 text-sm text-white/75 backdrop-blur-md transition-all duration-200 hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
                >
                  <Download size={15} />
                  Download résumé
                </a>
              </div>

              <a
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
                className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-white/45 transition-colors hover:text-white/80"
              >
                <Phone size={12} />
                {profile.phone}
              </a>

              {/* Socials */}
              <div className="mt-10 flex items-center gap-3">
                {links.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/60 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.12] hover:text-white"
                  >
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </div>
    </section>
  );
};
