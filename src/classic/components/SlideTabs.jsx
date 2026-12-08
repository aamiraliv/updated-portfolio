import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { navItems } from "../../data/content";
import { useActiveSection } from "../hooks/useActiveSection";
import { scrollToSection } from "../hooks/useSmoothScroll";

// Module-level so the identity is stable across renders and the observer
// inside useActiveSection is not torn down and rebuilt on every paint.
const SECTION_IDS = navItems.map((item) => item.id);

export const SlideTabs = () => {
  const [position, setPosition] = React.useState({
    left: 0,
    width: 0,
    height: 0,
    opacity: 0,
  });
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const active = useActiveSection(SECTION_IDS);

  const go = (id) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      {/* Desktop / tablet pill nav */}
      <nav aria-label="Primary" className="hidden sm:block">
        <ul
          onMouseLeave={() => setPosition((pv) => ({ ...pv, opacity: 0 }))}
          className="glass-nav relative mx-auto flex w-fit rounded-full p-1"
        >
          {navItems.map((item) => (
            <Tab
              key={item.id}
              setPosition={setPosition}
              onSelect={() => go(item.id)}
              isActive={active === item.id}
            >
              {item.label}
            </Tab>
          ))}
          <Cursor position={position} />
        </ul>
      </nav>

      {/* Mobile: compact trigger that expands into a frosted sheet */}
      <div className="relative sm:hidden">
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="glass-nav flex items-center gap-2 rounded-full px-4 py-2 text-xs text-white/75"
        >
          {mobileOpen ? <X size={14} /> : <Menu size={14} />}
          <span className="capitalize">
            {navItems.find((i) => i.id === active)?.label ?? "Menu"}
          </span>
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.ul
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-nav absolute left-1/2 mt-3 flex w-44 -translate-x-1/2 flex-col gap-0.5 rounded-2xl p-1.5"
            >
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item.id)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      active === item.id
                        ? "bg-white/15 text-white"
                        : "text-white/60 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

const Tab = ({ children, setPosition, onSelect, isActive }) => {
  const ref = React.useRef(null);

  const track = () => {
    if (!ref.current) return;
    const { width, height } = ref.current.getBoundingClientRect();
    setPosition({
      left: ref.current.offsetLeft,
      width,
      height,
      opacity: 1,
    });
  };

  return (
    <li ref={ref} className="relative z-10 block">
      <button
        type="button"
        onMouseEnter={track}
        onFocus={track}
        onClick={onSelect}
        aria-current={isActive ? "true" : undefined}
        className={`block cursor-pointer rounded-full px-3 py-1.5 text-xs transition-colors duration-200 md:px-4 md:text-sm ${
          isActive ? "text-white" : "text-white/55 hover:text-white"
        }`}
      >
        {children}
        {isActive && (
          <motion.span
            layoutId="nav-active-dot"
            className="mx-auto mt-0.5 block h-[3px] w-[3px] rounded-full bg-white/80"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
      </button>
    </li>
  );
};

const Cursor = ({ position }) => (
  <motion.li
    aria-hidden="true"
    animate={{ ...position }}
    transition={{ type: "spring", stiffness: 400, damping: 32 }}
    style={{ height: position.height || 0 }}
    className="absolute z-0 rounded-full border border-white/20 bg-white/15 shadow-inner backdrop-blur-sm"
  />
);
