import React, { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const GLYPHS = "{}[]()<>/\\=+-*_;:#$@&%!?01";
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/**
 * Text that "decodes": every character starts as a random code glyph and
 * resolves left to right into the real text.
 *
 * The real text is always in the DOM (as the accessible name, and as an
 * invisible sizer) so the layout never jumps while the glyphs churn.
 *
 * trigger: "mount" plays on load, "inView" when it first scrolls into view.
 * loopEvery: replay every N ms (0 = never). replayOnHover: replay on hover.
 */
export const ScrambleText = ({
  text,
  as: Tag = "span",
  className = "",
  glyphClassName = "text-violet-300/90",
  trigger = "inView",
  delay = 0,
  stagger = 32,
  churn = 55,
  loopEvery = 0,
  replayOnHover = false,
}) => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [chars, setChars] = useState(() =>
    reduce ? null : Array.from(text, (c) => (c === " " ? " " : randomGlyph()))
  );
  const frame = useRef(null);
  const running = useRef(false);

  const play = useCallback(() => {
    if (reduce || running.current) return;
    running.current = true;
    const start = performance.now();
    let lastChurn = 0;
    let glyphs = Array.from(text, (c) => (c === " " ? " " : randomGlyph()));

    const tick = (now) => {
      const t = now - start;
      if (now - lastChurn > churn) {
        lastChurn = now;
        glyphs = glyphs.map((g, i) => (text[i] === " " ? " " : randomGlyph()));
      }
      let done = true;
      const next = Array.from(text, (c, i) => {
        if (t >= i * stagger + 240) return null; // resolved
        done = false;
        return glyphs[i];
      });
      setChars(done ? null : next);
      if (done) {
        running.current = false;
        frame.current = null;
      } else {
        frame.current = requestAnimationFrame(tick);
      }
    };
    frame.current = requestAnimationFrame(tick);
  }, [reduce, text, stagger, churn]);

  // First play.
  const armed = trigger === "mount" || inView;
  useEffect(() => {
    if (!armed || reduce) return;
    const id = setTimeout(play, delay * 1000);
    return () => clearTimeout(id);
  }, [armed, delay, play, reduce]);

  // Optional replay loop.
  useEffect(() => {
    if (!loopEvery || reduce || !armed) return;
    const id = setInterval(play, loopEvery);
    return () => clearInterval(id);
  }, [loopEvery, play, reduce, armed]);

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    },
    []
  );

  return (
    <Tag
      ref={ref}
      aria-label={text}
      className={`relative inline-block ${className}`}
      onPointerEnter={replayOnHover ? play : undefined}
    >
      {/* Sizer: the real text, invisible, so width never changes */}
      <span aria-hidden="true" className={chars ? "invisible" : undefined}>
        {text}
      </span>
      {chars && (
        <span
          aria-hidden="true"
          className="absolute inset-0 whitespace-pre-wrap"
          style={{ textAlign: "inherit" }}
        >
          {chars.map((g, i) =>
            g === null ? (
              <span key={i}>{text[i]}</span>
            ) : (
              <span key={i} className={glyphClassName}>
                {g}
              </span>
            )
          )}
        </span>
      )}
    </Tag>
  );
};
