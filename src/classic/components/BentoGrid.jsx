import React, { useEffect, useState } from "react";
import { LuArrowRight, LuMapPin } from "react-icons/lu";
import { ArrowRight, Code } from "lucide-react";
import { IconCloudDemo } from "./IconCloudDemo";
import { Globe } from "../library/Globe";
import { UserLogo } from "./UserLogo";
import { DotPattern } from "../library/DotBackground";
import { cn } from "../lib/utils";
import Technology from "./Technology";
import { Reveal } from "../library/Reveal";
import { profile, socials } from "../../data/content";

/** Live clock in Amir's timezone — the old one froze at first render. */
const useLocalTime = (timeZone) => {
  const format = React.useCallback(
    () =>
      new Date().toLocaleTimeString("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    [timeZone]
  );

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = setInterval(() => setTime(format()), 1000);
    return () => clearInterval(id);
  }, [format]);

  return time;
};

/** The ticking clock lives in its own component so only this text
 *  re-renders each second, not the whole grid (globe, icon cloud, iframe). */
const LocalTime = ({ timeZone }) => <>{useLocalTime(timeZone)}</>;

const TILE =
  "glass-panel group relative w-full overflow-hidden rounded-2xl";

const MyDisplay = () => {
  return (
    <div className="mx-auto my-14 grid w-full max-w-6xl auto-rows-[21rem] grid-cols-6 gap-4 md:auto-rows-[19rem]">
      {/* Tech stack marquee */}
      <Reveal className="col-span-6 md:col-span-3 lg:col-span-4" direction="right">
        <div className={cn(TILE, "h-full")}>
          <div className="absolute inset-0 z-0 h-full w-full overflow-hidden">
            <Technology />
          </div>
          <div className="pointer-events-none absolute bottom-0 z-20 flex w-full transform-gpu flex-col gap-1 p-6 transition-all duration-300 group-hover:-translate-y-10">
            <Code
              size={38}
              className="mb-1 text-neutral-400 transition-all duration-300 ease-in-out group-hover:scale-75"
            />
            <h3 className="font-outfit max-w-lg text-neutral-300">
              Tech Stack
            </h3>
          </div>
          <div className="font-outfit absolute bottom-0 z-20 flex w-full translate-y-10 transform-gpu flex-row items-center p-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex cursor-pointer items-center gap-2 font-bold text-neutral-200 hover:text-white"
            >
              Explore stack
              <span className="pt-[2px]">
                <ArrowRight size={16} />
              </span>
            </a>
          </div>
        </div>
      </Reveal>

      {/* Globe / availability */}
      <Reveal
        className="col-span-6 md:col-span-3 md:row-span-2 lg:col-span-2"
        direction="left"
        delay={0.08}
      >
        <div className={cn(TILE, "h-full")}>
          <h3 className="absolute z-30 mt-4 w-full bg-gradient-to-b from-[#edeffd] to-[#7b9cda] bg-clip-text text-center text-2xl leading-[100%] font-bold tracking-tighter text-balance text-transparent select-none md:mt-12">
            I'm available for communication
            <br /> regardless of the time zone
          </h3>

          <div className="absolute -bottom-44 -left-24 z-10 w-[1200px]">
            <Globe />
          </div>

          <div className="pointer-events-none absolute inset-0 z-20 rounded-2xl bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

          <div className="pointer-events-none absolute bottom-0 z-30 flex w-full transform-gpu flex-col gap-1 p-6 transition-all duration-300 group-hover:-translate-y-10">
            <LuMapPin
              size={44}
              className="mb-1 text-neutral-200 transition-all duration-300 ease-in-out group-hover:scale-75"
            />
            <p className="font-outfit max-w-lg text-neutral-300">Remote</p>
            <p className="font-outfit text-xl font-semibold text-white">
              India — <LocalTime timeZone={profile.timezone} />
            </p>
          </div>

          <div className="font-outfit absolute bottom-0 z-40 flex w-full translate-y-10 transform-gpu flex-row items-center p-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <a
              href={socials.mail}
              className="flex cursor-pointer items-center gap-2 font-bold text-white"
            >
              Connect now
              <span className="pt-[2px]">
                <LuArrowRight />
              </span>
            </a>
          </div>
        </div>
      </Reveal>

      {/* Icon cloud */}
      <Reveal
        className="col-span-6 md:col-span-3 md:row-span-2 lg:col-span-2"
        direction="right"
        delay={0.16}
      >
        <div className={cn(TILE, "h-full")}>
          <div className="absolute inset-0 h-full w-full overflow-hidden">
            <DotPattern
              className={cn(
                "[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
              )}
            />
          </div>
          <div className="absolute top-0 left-0 h-full w-full">
            <h3 className="absolute z-30 mt-4 w-full bg-gradient-to-b from-[#edeffd] to-[#901f00] bg-clip-text text-center text-2xl leading-[100%] font-bold tracking-tighter text-balance text-transparent select-none md:mt-12">
              Tools that help me turn
              <br /> visions into reality
            </h3>
            <IconCloudDemo />
          </div>
        </div>
      </Reveal>

      {/* Contact card */}
      <Reveal
        className="col-span-6 md:col-span-3 lg:col-span-2"
        direction="left"
        delay={0.24}
      >
        <div className={cn(TILE, "h-full")}>
          <UserLogo />
        </div>
      </Reveal>

      {/* Now playing */}
      <Reveal
        className="col-span-6 md:col-span-6 lg:col-span-4"
        direction="up"
        delay={0.32}
      >
        {/* Spotify switches to a cramped compact layout below 352px tall, so
            the embed keeps its full height and the tile scrolls the overflow
            (scrollbar hidden) instead of squashing it. */}
        <div className={cn(TILE, "hide-scrollbar h-full overflow-y-auto")}>
          <iframe
            title="Amir's playlist on Spotify"
            data-testid="embed-iframe"
            src="https://open.spotify.com/embed/playlist/5UPKIYN3QMs7CP0xfVoDPQ?utm_source=generator&theme=0"
            width="100%"
            height="352"
            className="block rounded-2xl"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      </Reveal>
    </div>
  );
};

export default MyDisplay;
