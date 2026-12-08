import { useEffect, useMemo, useRef, useState } from "react";

/** Live local time in India (where Amir is), ticking every second. */
export function Clock({ tz = "Asia/Kolkata", label = "IST" }) {
  const fmt = useMemo(
    () => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
    [tz],
  );
  const [now, setNow] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setNow(fmt.format(new Date())), 1000);
    return () => clearInterval(id);
  }, [fmt]);
  return (
    <span>
      {label} {now}
    </span>
  );
}

/** A decorative barcode drawn from a string (stable for the same input). */
export function Barcode({ value = "AAV", bars = 34, className = "" }) {
  const widths = useMemo(() => {
    let h = 2166136261;
    const out = [];
    for (let i = 0; i < bars; i++) {
      h ^= value.charCodeAt(i % value.length) + i;
      h = Math.imul(h, 16777619) >>> 0;
      out.push(1 + (h % 3));
    }
    return out;
  }, [value, bars]);
  return (
    <svg aria-hidden="true" className={className} height="14" viewBox={`0 0 ${widths.reduce((a, w) => a + w + 1, 0)} 14`}>
      {widths.reduce(
        (acc, w, i) => {
          if (i % 2 === 0) acc.nodes.push(<rect key={i} x={acc.x} y="0" width={w} height="14" fill="currentColor" />);
          acc.x += w + 1;
          return acc;
        },
        { x: 0, nodes: [] },
      ).nodes}
    </svg>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-.";
/**
 * Mono label that decodes into place once (instrument-panel style). Only for
 * short HUD labels; the real copy never scrambles.
 */
export function Decode({ text, delay = 0, speed = 28, className = "" }) {
  const [out, setOut] = useState(() => text.replace(/[^\s]/g, " "));
  const done = useRef(false);
  useEffect(() => {
    if (done.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    let frame = 0;
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => {
        frame++;
        const revealed = Math.floor(frame / 2);
        setOut(
          text
            .split("")
            .map((c, i) => (c === " " ? " " : i < revealed ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
            .join(""),
        );
        if (revealed >= text.length) {
          clearInterval(id);
          done.current = true;
        }
      }, speed);
    }, delay * 1000);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [text, delay, speed]);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}
