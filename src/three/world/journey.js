import { useSyncExternalStore } from "react";
import { projects, experience, education } from "../../data/content";

/**
 * The whole site is one continuous 3D world. Scrolling moves a camera through
 * a list of "stations" (one screen-height of scroll each). Every section of
 * the page owns one or more stations; the DOM for a section shows the copy
 * for whichever of its stations is active.
 */

// Works: four screens on an arc behind the robot.
export const SCREEN_ARC = { center: [0, 2.35, -1.2], radius: 5.6, angles: [-1.02, -0.34, 0.34, 1.02] };
export const screenCenter = (i) => {
  const a = SCREEN_ARC.angles[i];
  const [cx, cy, cz] = SCREEN_ARC.center;
  return [cx + Math.sin(a) * SCREEN_ARC.radius, cy, cz - Math.cos(a) * SCREEN_ARC.radius];
};

// Experience: a commit line outside the chamber, newest first.
export const TIMELINE = [
  ...experience.map((e) => ({
    kind: "work",
    title: e.role,
    org: e.company,
    period: e.period,
    location: e.location,
    points: e.points,
    current: e.current,
  })),
  ...education.map((e) => ({
    kind: "study",
    title: e.degree,
    org: e.institution,
    period: e.period,
    location: e.location,
    points: [e.note],
  })),
];
// Path through space: a lead-in point, one point per entry, a tail point.
export const COMMIT_NODES = TIMELINE.map((_, k) => [15 + k * 6, k % 2 ? 2.05 : 2.6, k % 2 ? 0.9 : -1.4]);
export const COMMIT_PATH = [[9.6, 2.2, 0.4], ...COMMIT_NODES, [15 + TIMELINE.length * 6, 2.4, 0.2]];

function worksStations() {
  return projects.slice(0, 4).map((p, i) => {
    const a = SCREEN_ARC.angles[i];
    const [cx, cy, cz] = SCREEN_ARC.center;
    const dir = [Math.sin(a), 0, -Math.cos(a)];
    const tangent = [Math.cos(a), 0, Math.sin(a)];
    const s = screenCenter(i);
    return {
      section: "works",
      index: i,
      label: p.name,
      pos: [cx - dir[0] * 0.7 - tangent[0] * 0.3, cy + 0.2, cz - dir[2] * 0.7 - tangent[2] * 0.3],
      // aim a little left of the screen so the copy has room on the left
      target: [s[0] - tangent[0] * 1.05, s[1] + 0.05, s[2] - tangent[2] * 1.05],
      // phones: centre the screen, and aim low so it sits above the copy sheet
      targetMobile: [s[0], s[1] - 1.5, s[2]],
    };
  });
}

function timelineStations() {
  return TIMELINE.map((t, k) => {
    const [x, y, z] = COMMIT_NODES[k];
    // node left of centre with its label to its left; the card sits on the right
    return { section: "experience", index: k, label: t.org, pos: [x + 0.8, y + 1.5, z + 10], target: [x + 1.7, y + 0.1, z], targetMobile: [x - 0.9, y - 2.2, z] };
  });
}

export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "works", label: "Works" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const STATIONS = [
  // welcome: the operator's head, close up (phones get a little nearer)
  { section: "home", index: 0, label: "Welcome", pos: [0, 2.06, 2.6], posMobile: [0, 2.0, 2.2], target: [0, 2.04, 0] },
  { section: "home", index: 1, label: "Operator", pos: [0, 1.95, 7.6], target: [0, 1.62, 0] },
  { section: "about", index: 0, label: "About", pos: [-3.3, 2.15, 3.6], target: [0.75, 1.62, 0], targetMobile: [0, 0.5, 0] },
  { section: "stack", index: 0, label: "Stack", pos: [0, 5.4, 8.6], target: [0, 1.7, 0], targetMobile: [0, 0.2, 0] },
  ...worksStations(),
  ...timelineStations(),
  { section: "contact", index: 0, label: "Contact", pos: [0.01, 23, 0.8], target: [0, 0, 0] },
];

export const sectionStations = (id) => STATIONS.map((s, i) => [s, i]).filter(([s]) => s.section === id);
export const firstStationOf = (id) => STATIONS.findIndex((s) => s.section === id);

/* ---------------- shared, mutable state (read inside useFrame) ---------------- */
export const world = {
  f: 0, // scroll position in stations (0 … STATIONS.length-1)
  intro: 0, // 0 → 1 as the camera settles after boot
  ready: false,
};

/* ---------------- the active station, for the DOM ---------------- */
let active = 0;
const listeners = new Set();
export function setActive(i) {
  if (i === active) return;
  active = i;
  listeners.forEach((l) => l());
}
export const getActive = () => active;
export const useActiveStation = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => active,
    () => 0,
  );
