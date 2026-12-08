import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import copy from "copy-to-clipboard";
import SiteLogo from "../../assets/siteLogo.png";
import wings from "../../assets/wings.svg";
import crumpledPaper from "../../assets/crumpled-paper.avif";
import { profile } from "../../data/content";

export const UserLogo = () => {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = () => {
    if (!copy(profile.email)) return;
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="relative size-full">
      <div className="flex size-full flex-col items-center justify-center bg-cover bg-center">
        <div className="absolute inset-0 h-1/2 w-full max-w-md items-start justify-center rounded-lg backdrop-blur-md">
          <img
            src={crumpledPaper}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 h-full w-full bg-gradient-to-t from-[#060010] to-transparent to-40%" />
        </div>

        <div className="relative mt-2">
          <img
            aria-hidden="true"
            draggable="false"
            alt=""
            className="animate-float-slow select-none"
            src={wings}
          />
          <div className="absolute top-1/2 left-1/2 z-50 h-16 w-16 -translate-x-1/2 -translate-y-1/2 md:h-20 md:w-20">
            <img src={SiteLogo} alt={`${profile.name} monogram`} />
          </div>
        </div>

        <p className="relative w-full -translate-y-4 px-4 py-2 text-center text-3xl leading-tight font-bold text-balance">
          <span className="text-gradient-shine">
            Let's work together on your next project
          </span>
        </p>

        <div className="relative flex">
          <button
            type="button"
            onClick={copyToClipboard}
            aria-label={`Copy email address ${profile.email}`}
            className="relative z-10 flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md bg-white/10 px-8 py-3 text-base font-light text-white/75 shadow-[inset_0_3px_10px_#ffffff3f] transition-all duration-300 outline-none hover:text-white/90"
          >
            {isCopied ? (
              <Check size={18} className="text-emerald-400" />
            ) : (
              <Copy size={18} />
            )}
            {isCopied ? "Copied to clipboard!" : profile.email}
          </button>
        </div>
      </div>
    </div>
  );
};
