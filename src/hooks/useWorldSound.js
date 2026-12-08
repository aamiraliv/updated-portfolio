import { useEffect } from "react";
import { STATIONS, useActiveStation, world } from "../three/world/journey";
import { playArrive, setCue, setScrollSpeed } from "../lib/sound";
import { isEntered } from "../lib/boot";

/**
 * Ties the sound to the journey: the score follows the section you're in,
 * wind rises with scroll speed, and the camera "docks" with a soft thunk
 * when it settles on a station.
 */
export function useWorldSound() {
  const active = useActiveStation();

  useEffect(() => {
    setCue(STATIONS[active]?.section);
    if (!isEntered()) return;
    // only when the visitor lands here, not while flying past
    const id = setTimeout(playArrive, 380);
    return () => clearTimeout(id);
  }, [active]);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let lastF = world.f;
    let speed = 0;
    const loop = (now) => {
      const dt = Math.max(0.001, (now - last) / 1000);
      last = now;
      const v = (world.f - lastF) / dt;
      lastF = world.f;
      speed += (v - speed) * Math.min(1, dt * 8);
      setScrollSpeed(isEntered() ? speed : 0);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}
