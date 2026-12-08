import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import { easing } from "maath";
import { stack } from "../../data/stack";
import { ACID, acidHot, canvasTexture, near } from "./assets";
import { world, firstStationOf } from "./journey";
import { playVisor } from "../../lib/sound";

/**
 * The operator: a glossy black android at a console, typing, with a visor
 * that shows its "face". Everything is built from primitives, no model file.
 * It glances at the cursor, looks at the camera, and changes expression per
 * section.
 */

const shell = new THREE.MeshPhysicalMaterial({
  color: "#0c0a14",
  metalness: 0.6,
  roughness: 0.2,
  clearcoat: 1,
  clearcoatRoughness: 0.06,
});
const joint = new THREE.MeshStandardMaterial({ color: "#1b1d22", metalness: 0.85, roughness: 0.32 });
const glow = new THREE.MeshBasicMaterial({ color: acidHot(2.4), toneMapped: false });

/* ---------- the visor: an LED dot-matrix face ----------
 * Faces are drawn into a tiny canvas, one pixel per LED. The visor shader
 * samples it once per cell and draws a round dot, so text and eyes come out
 * as glowing dots, with the unlit LEDs faintly visible between them. */
const LED_W = 144;
const LED_H = 88;
const GREETING = "HI, I AM AMIR ALI";

const FACES = {
  eyes: (g, w, h, p) => {
    const eh = p.blink ? 4 : 30;
    const cy = h * 0.4 + p.lookY * 6;
    g.fillStyle = "#fff";
    [w * 0.33, w * 0.67].forEach((x) => roundRect(g, x + p.lookX * 9 - 13, cy - eh / 2, 26, eh, 7));
  },
  smile: (g, w, h) => {
    g.strokeStyle = "#fff";
    g.lineWidth = 7;
    g.lineCap = "round";
    [w * 0.33, w * 0.67].forEach((x) => {
      g.beginPath();
      g.arc(x, h * 0.5, 15, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    });
  },
  wink: (g, w, h) => {
    g.fillStyle = "#fff";
    roundRect(g, w * 0.33 - 13, h * 0.4 - 15, 26, 30, 7);
    g.strokeStyle = "#fff";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.arc(w * 0.67, h * 0.48, 13, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  },
  code: (g, w, h) => {
    g.fillStyle = "#fff";
    g.font = "800 40px Unbounded, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("</>", w / 2, h * 0.46);
  },
  hi: (g, w, h) => {
    g.fillStyle = "#fff";
    g.font = "800 38px Unbounded, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("HI_", w / 2, h * 0.46);
  },
  marquee: (g, w, h, p) => {
    g.fillStyle = "#fff";
    g.font = "800 34px Unbounded, sans-serif";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(GREETING, w - p.scroll, h * 0.46);
  },
};
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.min(r, h / 2));
  g.fill();
}
function drawFace(tex, face, p) {
  const { ctx: g, canvas } = tex.userData;
  const { width: w, height: h } = canvas;
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  FACES[face](g, w, h, p);
  tex.needsUpdate = true;
}
function ledTexture() {
  const t = canvasTexture(LED_W, LED_H, () => {});
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.anisotropy = 1;
  return t;
}
// Turn the visor's emissive map into round LEDs.
function ledify(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#ifdef USE_EMISSIVEMAP
        vec2 ledGrid = vec2(${LED_W}.0, ${LED_H}.0);
        vec2 ledUv = vEmissiveMapUv * ledGrid;
        vec2 ledCell = (floor(ledUv) + 0.5) / ledGrid;
        float ledDot = 1.0 - smoothstep(0.28, 0.46, length(fract(ledUv) - 0.5));
        // far away the dots would shimmer: blend toward their average
        float ledFar = smoothstep(0.35, 0.9, fwidth(ledUv.x));
        ledDot = mix(ledDot, 0.45, ledFar);
        vec3 ledOn = texture2D(emissiveMap, ledCell).rgb;
        totalEmissiveRadiance = totalEmissiveRadiance * ledOn * ledDot + vec3(0.006, 0.005, 0.012) * ledDot;
      #endif`,
    );
  };
  material.customProgramCacheKey = () => "led-visor";
}

/* ---------- the holo monitors: scrolling code ---------- */
const SNIPPETS = Object.values(stack)
  .flat()
  .map((t) => t.visual?.code)
  .filter(Boolean);

function codeTexture(seed) {
  return canvasTexture(
    512,
    1024,
    (g, w, h) => {
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      g.font = "500 19px 'Geist Mono Variable', monospace";
      let y = 30;
      let k = seed;
      while (y < h) {
        const lines = SNIPPETS[k++ % SNIPPETS.length].split("\n");
        for (const line of lines) {
          if (y > h) break;
          const indent = line.match(/^\s*/)[0].length;
          const keyword = /^(public|const|import|@|return|type|def|SELECT|FROM|kubectl|docker|\$|class)/.test(line.trim());
          g.fillStyle = keyword ? ACID : `rgba(220,224,230,${0.35 + ((y * 13) % 40) / 100})`;
          g.fillText(line.trim().slice(0, 34), 24 + indent * 10, y);
          y += 28;
        }
        y += 22;
      }
    },
    { repeat: true },
  );
}

function Monitor({ position, rotation, seed, size = [0.95, 1.2] }) {
  const tex = useMemo(() => codeTexture(seed), [seed]);
  const mat = useRef();
  const group = useRef();
  useFrame((_, dt) => {
    // out of the way on the welcome close-up
    group.current.visible = world.f > 0.5;
    tex.offset.y += dt * 0.035;
    if (mat.current) mat.current.opacity = 0.42 + Math.sin(performance.now() / 900 + seed) * 0.04;
  });
  return (
    <group ref={group} position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={size} />
        <meshBasicMaterial
          ref={mat}
          map={tex}
          transparent
          opacity={0.6}
          color={new THREE.Color(1.15, 1.2, 1.1)}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
        <Edges color={ACID} threshold={1} />
      </mesh>
      {/* header bar */}
      <mesh position={[0, size[1] / 2 + 0.05, 0]}>
        <planeGeometry args={[size[0], 0.05]} />
        <meshBasicMaterial color={acidHot(1.6)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- keyboard ---------- */
const COLS = 14;
const ROWS = 4;
function Keyboard() {
  const ref = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const off = useMemo(() => new THREE.Color("#22252b"), []);
  const on = useMemo(() => acidHot(2.2), []);
  const heat = useMemo(() => new Float32Array(COLS * ROWS), []);

  useEffect(() => {
    let i = 0;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        dummy.position.set((c - (COLS - 1) / 2) * 0.075, 0, (r - (ROWS - 1) / 2) * 0.075);
        dummy.updateMatrix();
        ref.current.setMatrixAt(i, dummy.matrix);
        ref.current.setColorAt(i++, off);
      }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [dummy, off]);

  const c = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    // the operator types: a few random keys light up and cool down
    if (Math.random() < dt * 14) heat[(Math.random() * heat.length) | 0] = 1;
    for (let i = 0; i < heat.length; i++) {
      heat[i] = Math.max(0, heat[i] - dt * 4);
      c.copy(off).lerp(on, heat[i]);
      ref.current.setColorAt(i, c);
    }
    ref.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, COLS * ROWS]} position={[0, 0.935, 0.62]} rotation-x={0.08}>
      <boxGeometry args={[0.062, 0.018, 0.062]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/* ---------- a limb between two points ---------- */
const UP = new THREE.Vector3(0, 1, 0);
function Limb({ from, to, radius = 0.08 }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const d = b.clone().sub(a);
    return {
      pos: a.clone().add(b).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()),
      len: d.length(),
    };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} material={shell}>
      <capsuleGeometry args={[radius, Math.max(0.01, len - radius), 6, 16]} />
    </mesh>
  );
}

function Arm({ side }) {
  const s = side;
  const shoulder = [0.5 * s, 1.43, -0.02];
  const elbow = [0.56 * s, 1.08, 0.2];
  const wrist = [0.3 * s, 1.0, 0.56];
  const hand = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * (s > 0 ? 9.3 : 8.1);
    hand.current.position.y = wrist[1] - 0.03 + Math.max(0, Math.sin(t)) * 0.018;
    hand.current.rotation.x = 0.1 + Math.sin(t * 0.5) * 0.05;
  });
  return (
    <group>
      <mesh position={shoulder} material={shell}>
        <sphereGeometry args={[0.16, 32, 24]} />
      </mesh>
      <Limb from={shoulder} to={elbow} radius={0.085} />
      <mesh position={elbow} material={joint}>
        <sphereGeometry args={[0.075, 20, 16]} />
      </mesh>
      <Limb from={elbow} to={wrist} radius={0.07} />
      <group ref={hand} position={wrist}>
        <RoundedBox args={[0.13, 0.045, 0.17]} radius={0.02} position={[0, 0, 0.06]} material={shell} />
        <mesh position={[0, 0.026, 0.02]} material={glow}>
          <boxGeometry args={[0.07, 0.004, 0.004]} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- torso ---------- */
function Torso() {
  const geo = useMemo(() => {
    const pts = [
      [0.001, 0],
      [0.3, 0],
      [0.36, 0.12],
      [0.4, 0.3],
      [0.46, 0.46],
      [0.5, 0.55],
      [0.46, 0.62],
      [0.26, 0.69],
      [0.13, 0.72],
      [0.001, 0.72],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 64);
    g.scale(1, 1, 0.6);
    return g;
  }, []);
  return (
    <group position={[0, 0.8, -0.02]}>
      <mesh geometry={geo} material={shell} />
      {/* chest seam + core light */}
      <mesh position={[0, 0.42, 0.285]} material={glow}>
        <boxGeometry args={[0.006, 0.34, 0.004]} />
      </mesh>
      <mesh position={[0, 0.5, 0.29]} rotation-x={-0.25}>
        <ringGeometry args={[0.045, 0.06, 32]} />
        <meshBasicMaterial color={acidHot(2.6)} toneMapped={false} />
      </mesh>
      {/* collar */}
      <mesh position={[0, 0.72, 0]} rotation-x={Math.PI / 2} material={joint}>
        <torusGeometry args={[0.15, 0.03, 12, 48]} />
      </mesh>
    </group>
  );
}

/* ---------- head ---------- */
function Head() {
  const head = useRef();
  const face = useMemo(ledTexture, []);
  const visor = useRef();
  const state = useRef({ nextBlink: 2, blinkUntil: 0, nextLook: 1, look: [0, 0], cycle: -1 });
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), w: new THREE.Vector3() }), []);

  useEffect(() => {
    drawFace(face, "eyes", { lookX: 0, lookY: 0 });
    if (visor.current) {
      ledify(visor.current);
      visor.current.needsUpdate = true;
    }
  }, [face]);

  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    const f = world.f;
    const s = state.current;

    // On the welcome shot the face runs a loop: looking around, then the
    // greeting scrolls across the visor, then a smile. Elsewhere it reacts
    // to the section.
    let want = "eyes";
    let scroll = 0;
    if (near(f, 0, 0.5) > 0 && world.intro > 0.5) {
      if (s.cycle < 0) s.cycle = t;
      const c = (t - s.cycle) % 15;
      if (c > 4 && c < 11.5) {
        want = "marquee";
        scroll = Math.round((c - 4) * 82);
      } else if (c >= 11.5 && c < 13) want = "smile";
      else if (c >= 13 && c < 13.8) want = "wink";
    } else {
      s.cycle = -1;
      want =
        near(f, firstStationOf("about"), 0.5) > 0
          ? "smile"
          : near(f, firstStationOf("stack"), 0.5) > 0
            ? "code"
            : near(f, firstStationOf("contact"), 0.6) > 0
              ? "hi"
              : "eyes";
    }

    // blinks and little glances
    if (t > s.nextBlink) {
      s.blinkUntil = t + 0.12;
      s.nextBlink = t + 2.2 + Math.random() * 3;
    }
    if (t > s.nextLook) {
      s.look = Math.random() < 0.4 ? [0, 0] : [Math.random() * 2 - 1, Math.random() * 1.4 - 0.7];
      s.nextLook = t + 0.8 + Math.random() * 1.8;
    }
    const blink = t < s.blinkUntil;
    const lookX = Math.round((s.look[0] + st.pointer.x * 0.6) * 3) / 3;
    const lookY = Math.round((s.look[1] - st.pointer.y * 0.5) * 3) / 3;
    const key = want === "marquee" ? `m${scroll}` : want === "eyes" ? `e${blink}${lookX}${lookY}` : want;
    if (key !== s.key) {
      if (want === "marquee" && !s.key?.startsWith("m")) playVisor();
      s.key = key;
      drawFace(face, want, { blink, lookX, lookY, scroll });
    }

    // look at the camera (and a little toward the cursor), within limits
    const cam = st.camera.position;
    head.current.getWorldPosition(tmp.w);
    tmp.v.copy(cam).sub(tmp.w);
    let yaw = Math.atan2(tmp.v.x, tmp.v.z);
    let pitch = -Math.atan2(tmp.v.y, Math.hypot(tmp.v.x, tmp.v.z));
    if (tmp.v.z < 0) {
      // camera is behind: look at what it looks at instead
      yaw = Math.sign(tmp.v.x || 1) * 0.5;
      pitch = 0.1;
    }
    yaw += st.pointer.x * 0.25;
    pitch -= st.pointer.y * 0.15;
    yaw = THREE.MathUtils.clamp(yaw, -0.75, 0.75);
    pitch = THREE.MathUtils.clamp(pitch, -0.8, 0.45);
    // on the wide shot, between glances, it looks down at its work
    const working = 0.5 + 0.5 * Math.sin(t * 0.37);
    const homeish = near(f, 1, 0.6) * world.intro;
    pitch = THREE.MathUtils.lerp(pitch, 0.32, homeish * working * 0.6);
    // a curious head tilt while greeting
    const tilt = want === "marquee" ? 0.07 : want === "smile" || want === "wink" ? -0.08 : 0;
    easing.dampE(head.current.rotation, [pitch, yaw, tilt + Math.sin(t * 0.6) * 0.03], 0.35, dt);

    // the visor brightens on boot
    if (visor.current) visor.current.emissiveIntensity = 0.4 + 2.2 * Math.min(1, world.intro * 2);
  });

  return (
    <group position={[0, 1.78, 0]}>
      {/* neck */}
      <mesh position={[0, -0.08, 0]} material={joint}>
        <cylinderGeometry args={[0.09, 0.12, 0.26, 24]} />
      </mesh>
      <group ref={head} position={[0, 0.27, 0]}>
        {/* helmet */}
        <mesh scale={[0.9, 1.04, 1]} material={shell}>
          <sphereGeometry args={[0.36, 64, 48]} />
        </mesh>
        {/* visor band */}
        <mesh scale={[0.9, 1.04, 1]} rotation-x={0.02}>
          <sphereGeometry args={[0.366, 72, 36, Math.PI / 2 - 1.1, 2.2, 0.98, 1.12]} />
          <meshPhysicalMaterial
            ref={visor}
            color="#030208"
            metalness={0.3}
            roughness={0.08}
            clearcoat={1}
            emissive={ACID}
            emissiveMap={face}
            emissiveIntensity={0.4}
            toneMapped={false}
          />
        </mesh>
        {/* crest */}
        <RoundedBox args={[0.05, 0.05, 0.56]} radius={0.02} position={[0, 0.355, -0.02]} rotation-x={0.12} material={joint} />
        {/* ear pods */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.33 * s, 0.02, -0.02]} rotation-z={(Math.PI / 2) * s}>
            <mesh material={joint}>
              <cylinderGeometry args={[0.1, 0.11, 0.07, 32]} />
            </mesh>
            <mesh position={[0, 0.037 * -s * -1, 0]} rotation-x={Math.PI / 2} material={glow}>
              <torusGeometry args={[0.065, 0.007, 8, 40]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- console ---------- */
function Console() {
  return (
    <group>
      <RoundedBox args={[1.8, 0.92, 0.66]} radius={0.04} position={[0, 0.46, 0.66]} material={shell} />
      {/* front light strip */}
      <mesh position={[0, 0.86, 0.995]} material={glow}>
        <boxGeometry args={[1.5, 0.008, 0.004]} />
      </mesh>
      {/* status pips */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-0.75 + i * 0.05, 0.12, 0.995]}>
          <boxGeometry args={[0.025, 0.025, 0.004]} />
          <meshBasicMaterial color={i < 3 ? acidHot(1.8) : "#2a2d33"} toneMapped={false} />
        </mesh>
      ))}
      <Keyboard />
      {/* the seat back, so the robot isn't floating */}
      <RoundedBox args={[0.9, 1.1, 0.12]} radius={0.05} position={[0, 0.9, -0.48]} rotation-x={-0.08} material={joint} />
      <mesh position={[0, 0.3, -0.3]} material={joint}>
        <cylinderGeometry args={[0.07, 0.1, 0.6, 16]} />
      </mesh>
    </group>
  );
}

export function CoderBot() {
  const glowLight = useRef();
  useFrame((st) => {
    if (glowLight.current) glowLight.current.intensity = (2.2 + Math.sin(st.clock.elapsedTime * 3) * 0.2) * world.intro;
  });
  return (
    <group>
      <Console />
      <Torso />
      <Arm side={1} />
      <Arm side={-1} />
      <Head />
      <Monitor position={[-1.15, 1.55, 0.72]} rotation={[0, 0.55, 0]} seed={0} />
      <Monitor position={[1.15, 1.55, 0.72]} rotation={[0, -0.55, 0]} seed={5} />
      {/* screen glow on the operator's face and chest */}
      <pointLight ref={glowLight} position={[0, 1.35, 1.05]} color={ACID} intensity={0} distance={3.2} decay={2} />
    </group>
  );
}
