import { useEffect, useState } from "react";

/**
 * Returns the id of the section the reader is currently in.
 *
 * An IntersectionObserver was the first attempt, but the page has stretches
 * between the tracked sections (the stack/bento strip) where nothing is
 * intersecting, and the nav would freeze on whatever was last seen. Measuring
 * against scroll position always has an answer: the last section whose top has
 * passed the trigger line, and the final section once the page bottoms out.
 */
export function useActiveSection(ids, offset = 140) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    let frame = null;

    const measure = () => {
      frame = null;
      const y = window.scrollY;

      // Bottom of the page: the last section is the one being read, even if
      // it is too short to reach the trigger line.
      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActive(ids[ids.length - 1]);
        return;
      }

      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, offset]);

  return active;
}
