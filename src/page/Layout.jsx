import { lazy, Suspense, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { CustomCursor } from "../components/CustomCursor";
import { Frame } from "../components/hud/Frame";
import { Overlay } from "../components/world/Overlay";
import { BootScreen } from "../components/boot/BootScreen";
import { WebGLFallback, hasWebGL } from "../components/world/Fallback";
import { useSmoothScroll } from "../hooks/useSmoothScroll";
import { useWorldSound } from "../hooks/useWorldSound";
import { installSound } from "../lib/sound";
import { installVoice } from "../lib/voice";
import { setPart, startBoot, setEntered } from "../lib/boot";
import { world } from "../three/world/journey";

// Start fetching the 3D right away, in parallel with fonts.
const loadWorld = () => import("../three/world/World");
const World = lazy(loadWorld);

export const Layout = () => {
  const [webgl] = useState(hasWebGL);
  const [booting, setBooting] = useState(true);
  useSmoothScroll();
  useWorldSound();
  useEffect(() => installSound(), []);
  useEffect(() => installVoice(), []);
  useEffect(() => {
    startBoot();
    if (!webgl) {
      // no 3D possible: skip straight to the content
      ["code", "scene", "warm"].forEach((p) => setPart(p, 1));
      world.ready = true;
      world.intro = 1;
      setEntered();
      setBooting(false);
      return;
    }
    setPart("code", 0.15);
    loadWorld().then(() => setPart("code", 0.9));
  }, [webgl]);

  return (
    <div className="relative min-h-screen bg-void text-ink">
      {webgl ? (
        <Suspense fallback={null}>
          <World />
        </Suspense>
      ) : (
        <WebGLFallback />
      )}

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[600] focus:bg-acid focus:px-4 focus:py-2 focus:text-sm focus:text-void"
      >
        Skip to content
      </a>

      <main id="main" className="relative z-10">
        <Outlet />
      </main>
      <Overlay />
      <Frame />
      <CustomCursor />

      {booting && <BootScreen onDone={() => setBooting(false)} />}
    </div>
  );
};
