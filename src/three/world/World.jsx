import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { preloadFont } from "troika-three-text";
import { setPart, useEntered } from "../../lib/boot";
import { TIER, stepDown, useTier } from "../quality";
import { ACID, VOID, FONT_DISPLAY, FONT_LABEL } from "./assets";
import { CameraRig } from "./CameraRig";
import { CoderBot } from "./CoderBot";
import { Welcome } from "./Welcome";
import { Chamber } from "./Chamber";
import { StackRings } from "./StackRings";
import { WorkScreens } from "./WorkScreens";
import { CommitLine } from "./CommitLine";
import { world } from "./journey";

/**
 * The single WebGL canvas behind the whole page. It mounts during the boot
 * screen so every font, texture and shader is ready (and compiled on the GPU)
 * before the visitor is let in; that's what keeps scrolling smooth later.
 */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 —-/>()._,:&+•";
const fontsReady = Promise.all(
  [FONT_DISPLAY, FONT_LABEL].map((font) => new Promise((res) => preloadFont({ font, characters: CHARS }, res))),
);

/** Compile everything up front, then render a few frames, then report ready. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  const frames = useRef(-1);
  useEffect(() => {
    let alive = true;
    setPart("scene", 0.2);
    fontsReady.then(async () => {
      if (!alive) return;
      setPart("scene", 0.5);
      // let troika build its text meshes before compiling
      await new Promise((r) => setTimeout(r, 120));
      try {
        await gl.compileAsync(scene, camera);
      } catch {
        gl.compile(scene, camera);
      }
      if (!alive) return;
      setPart("scene", 1);
      frames.current = 0;
      // never trap anyone on the loader: if frames are throttled, finish anyway
      setTimeout(() => {
        if (!alive || world.ready) return;
        setPart("warm", 1);
        world.ready = true;
      }, 2500);
    });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  useFrame(() => {
    if (frames.current < 0 || frames.current > 30) return;
    frames.current++;
    setPart("warm", frames.current / 30);
    if (frames.current === 30) world.ready = true;
  });
  return null;
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 6, 5]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-5, 3, -4]} intensity={0.9} color={ACID} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#060010"]} />
        {/* soft key from above: the long highlight on the helmet */}
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[6, 1.2, 1]} />
        {/* acid rim strips either side */}
        <Lightformer form="rect" intensity={2.2} color={ACID} position={[-4, 1, -1]} rotation-y={Math.PI / 2.4} scale={[0.4, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} color={ACID} position={[4, 1.5, -2]} rotation-y={-Math.PI / 2.4} scale={[0.3, 5, 1]} />
        {/* cool fill from the front */}
        <Lightformer form="rect" intensity={0.8} color="#c8d4ff" position={[0, 1, 6]} scale={[5, 2, 1]} />
      </Environment>
    </>
  );
}

function Effects({ tier }) {
  if (tier === 0) return null;
  return (
    <EffectComposer multisampling={tier === 2 ? 4 : 0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.7} luminanceSmoothing={0.2} radius={0.72} />
      <Noise opacity={0.045} blendFunction={BlendFunction.OVERLAY} />
      <Vignette offset={0.28} darkness={0.72} />
    </EffectComposer>
  );
}

function Scene({ tier }) {
  return (
    <>
      <color attach="background" args={[VOID]} />
      <fog attach="fog" args={[VOID, 14, 46]} />
      <Lights />
      <Chamber tier={tier} />
      <CoderBot />
      <Welcome />
      <StackRings />
      <WorkScreens />
      <CommitLine />
      <CameraRig />
      <Warmup />
    </>
  );
}

export default function World() {
  const tier = useTier();
  const entered = useEntered();
  const [lost, setLost] = useState(false);
  useEffect(() => setPart("code", 1), []);

  if (lost) return null;
  return (
    <Canvas
      className="!fixed inset-0"
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      dpr={TIER.dpr[tier]}
      camera={{ position: [0, 2.05, 1.05], fov: 38, near: 0.1, far: 120 }}
      gl={{ antialias: tier === 0, powerPreference: "high-performance", stencil: false }}
      eventSource={document.body}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener("webglcontextlost", () => setLost(true));
      }}
    >
      {entered && <PerformanceMonitor onDecline={stepDown} flipflops={2} />}
      <Suspense fallback={null}>
        <Scene tier={tier} />
        <Effects tier={tier} />
      </Suspense>
    </Canvas>
  );
}
