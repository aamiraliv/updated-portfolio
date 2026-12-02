import React, { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { TOKEN_COLORS, tokenizeLine } from "./highlight";

/** Cycles 0..n-1 every `ms` while `on` — drives the "live" highlights. */
const useCycle = (n, on, ms = 1500) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on || n < 2) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(id);
  }, [n, on, ms]);
  return on ? i : 0;
};

const fadeBottom =
  "[mask-image:linear-gradient(to_bottom,black_62%,transparent)]";

/* ------------------------------------------------------------------ code */

const CodeVisual = ({ visual, active }) => {
  const reduce = useReducedMotion();
  const lines = useMemo(
    () => visual.code.split("\n").map((l) => tokenizeLine(l, visual.lang)),
    [visual.code, visual.lang]
  );

  return (
    <div
      className={`h-full overflow-hidden px-6 pt-5 font-mono text-[12px] leading-[1.8] sm:text-[12.5px] ${fadeBottom}`}
    >
      {lines.map((tokens, i) => (
        <motion.div
          key={i}
          className="whitespace-pre"
          initial={false}
          animate={{ opacity: active ? 1 : 0.45, x: active ? 0 : -3 }}
          transition={{
            delay: active && !reduce ? i * 0.035 : 0,
            duration: reduce ? 0 : 0.4,
          }}
        >
          {tokens.length === 0
            ? " "
            : tokens.map((t, j) => (
                <span key={j} style={{ color: TOKEN_COLORS[t.kind] }}>
                  {t.text}
                </span>
              ))}
        </motion.div>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------- terminal */

const TONES = {
  ok: "#4ade80",
  warn: "#fbbf24",
  muted: "rgba(255,255,255,0.4)",
  default: "rgba(255,255,255,0.8)",
};

const TerminalVisual = ({ visual, color, active }) => {
  const reduce = useReducedMotion();
  return (
    <div
      className={`h-full overflow-hidden px-6 pt-5 font-mono text-[11.5px] leading-[1.95] sm:text-[12px] ${fadeBottom}`}
    >
      {visual.lines.map((line, i) => (
        <motion.div
          key={i}
          className="whitespace-pre"
          initial={false}
          animate={{ opacity: active ? 1 : 0.4 }}
          transition={{
            delay: active && !reduce ? 0.1 + i * 0.12 : 0,
            duration: reduce ? 0 : 0.3,
          }}
          style={{
            color:
              line.k === "cmd"
                ? "rgba(255,255,255,0.92)"
                : line.tone === "accent"
                  ? color
                  : TONES[line.tone ?? "default"],
          }}
        >
          {line.k === "cmd" && <span style={{ color }}>$ </span>}
          {line.text}
        </motion.div>
      ))}
      <div className="mt-0.5 flex items-center">
        <span style={{ color }}>$&nbsp;</span>
        <span
          className={`inline-block h-[14px] w-[7px] ${
            active ? "animate-[caret_1s_steps(1)_infinite]" : "opacity-40"
          }`}
          style={{ background: color }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------- requests */

const METHOD_COLORS = {
  GET: "#4ade80",
  POST: "#fbbf24",
  PUT: "#60a5fa",
  PATCH: "#c084fc",
  DELETE: "#f87171",
};

const RequestsVisual = ({ visual, active }) => {
  const hot = useCycle(visual.rows.length, active, 1300);
  return (
    <div className={`flex h-full flex-col gap-1.5 px-5 pt-5 ${fadeBottom}`}>
      {visual.rows.map((r, i) => {
        const isHot = active && i === hot;
        return (
          <div
            key={`${r.method}-${r.path}`}
            className="flex items-center gap-3 rounded-lg border px-3 py-2 font-mono text-[11.5px] transition-all duration-300"
            style={{
              borderColor: isHot
                ? "rgba(255,255,255,0.14)"
                : "rgba(255,255,255,0.05)",
              background: isHot
                ? "rgba(255,255,255,0.07)"
                : "rgba(255,255,255,0.02)",
            }}
          >
            <span
              className="w-12 shrink-0 text-[10px] font-bold tracking-wide"
              style={{ color: METHOD_COLORS[r.method] }}
            >
              {r.method}
            </span>
            <span className="min-w-0 flex-1 truncate text-white/80">
              {r.path}
            </span>
            {r.status && (
              <span className="shrink-0 text-[#4ade80]/90">{r.status}</span>
            )}
            {r.time && (
              <span className="hidden w-11 shrink-0 text-right text-white/35 sm:inline">
                {r.time}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------- metric */

const MetricVisual = ({ visual, icon, color, active }) => {
  const reduce = useReducedMotion();
  return (
    <div className="relative h-full overflow-hidden px-6 pt-8">
      {/* The "before" state, pushed back and to the right */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: active ? 0.55 : 0.35, x: active ? 0 : -8 }}
        transition={{ duration: reduce ? 0 : 0.5 }}
        className="absolute top-6 right-[-12%] left-[44%] h-[112px] rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
      >
        <span className="font-mono text-sm text-white/40 line-through decoration-white/25">
          {visual.ghost}
        </span>
      </motion.div>

      {/* The result */}
      <motion.div
        initial={false}
        animate={{ y: active ? 0 : 10, opacity: active ? 1 : 0.6 }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 220, damping: 22, delay: 0.1 }
        }
        className="relative mt-8 w-[64%] rounded-xl border border-white/15 bg-white/[0.06] p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md"
      >
        <p className="text-[24px] font-light tracking-tight text-white/90 sm:text-[26px]">
          {visual.value}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-white/50">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: color }}
          />
          {visual.caption}
        </p>
      </motion.div>

      {/* Command bar */}
      <div className="relative mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-3 py-3 backdrop-blur-md">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#0b0b0f]">
          <img
            src={icon}
            alt=""
            className="size-3.5"
            draggable={false}
            loading="lazy"
          />
        </span>
        <span className="min-w-0 flex-1 truncate text-[13px] text-white/85">
          {visual.command}
        </span>
        <span className="shrink-0 text-[12px] text-white/35">
          {visual.hint}
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ menu */

const MenuVisual = ({ visual, icon, name, active }) => {
  const hot = useCycle(visual.items.length, active, 1400);
  return (
    <div className="relative h-full overflow-hidden">
      <img
        src={icon}
        alt={`${name} logo`}
        draggable={false}
        loading="lazy"
        className={`absolute top-[14%] left-[14%] size-24 object-contain transition-transform duration-700 ${
          active ? "animate-float-slow" : ""
        }`}
        style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.55))" }}
      />

      {/* Arc-style floating menu, flush to the card's bottom-right edge */}
      <div className="absolute right-0 bottom-0 w-[60%] rounded-tl-xl border-t border-l border-white/10 bg-[#0b0b10]/80 py-2.5 backdrop-blur-xl">
        <p className="px-4 py-1.5 text-[12px] text-white/40">{visual.title}</p>
        {visual.items.map((item, i) => {
          const isHot = active && i === hot;
          return (
            <div
              key={item}
              className="relative mx-1.5 truncate rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors duration-300"
              style={{
                color: isHot ? "#fff" : "rgba(255,255,255,0.68)",
                background: isHot ? "rgba(255,255,255,0.07)" : "transparent",
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VISUALS = {
  code: CodeVisual,
  terminal: TerminalVisual,
  requests: RequestsVisual,
  metric: MetricVisual,
  menu: MenuVisual,
};

export const CardVisual = (props) => {
  const Visual = VISUALS[props.visual.type];
  return Visual ? <Visual {...props} /> : null;
};
