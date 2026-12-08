import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { projects } from "../../data/content";
import { ACID, canvasTexture, near } from "./assets";
import { world, SCREEN_ARC, screenCenter, firstStationOf } from "./journey";

/**
 * Selected works: four curved screens on an arc behind the operator. Each one
 * is drawn once into a canvas (name, stack, and a little service diagram
 * built from the project's own tech list) and powers on as the camera
 * arrives.
 */
const W = 3.1;
const H = 1.85;

function drawScreen(g, w, h, p, i) {
  g.fillStyle = "#07080a";
  g.fillRect(0, 0, w, h);
  // grid
  g.strokeStyle = "rgba(255,255,255,0.05)";
  g.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  const pad = 56;
  // header
  g.fillStyle = ACID;
  g.font = "500 22px 'Geist Mono Variable', monospace";
  g.fillText(`0${i + 1} // ${p.subtitle.toUpperCase()}`, pad, pad + 10);
  g.fillStyle = "rgba(255,255,255,0.45)";
  g.textAlign = "right";
  g.fillText(p.year, w - pad, pad + 10);
  g.textAlign = "left";
  // name
  g.fillStyle = "#f2f3f4";
  const name = p.name.toUpperCase();
  let size = 120;
  g.font = `800 ${size}px Unbounded, sans-serif`;
  while (g.measureText(name).width > w - pad * 2 && size > 40) {
    size -= 4;
    g.font = `800 ${size}px Unbounded, sans-serif`;
  }
  g.fillText(name, pad, pad + 40 + size);

  // service diagram: the tech list as connected nodes
  const top = pad + 90 + size;
  const tech = p.tech.slice(0, 8);
  const cols = 4;
  const bw = (w - pad * 2 - (cols - 1) * 28) / cols;
  const bh = 64;
  const pos = tech.map((_, k) => [pad + (k % cols) * (bw + 28), top + Math.floor(k / cols) * (bh + 46)]);
  g.strokeStyle = "rgba(155,125,255,0.55)";
  g.lineWidth = 2;
  pos.forEach(([x, y], k) => {
    if (k % cols) {
      g.beginPath();
      g.moveTo(x - 28, y + bh / 2);
      g.lineTo(x, y + bh / 2);
      g.stroke();
    }
    if (k >= cols) {
      g.beginPath();
      g.moveTo(x + bw / 2, y - 46);
      g.lineTo(x + bw / 2, y);
      g.stroke();
    }
  });
  pos.forEach(([x, y], k) => {
    const lead = k === 0;
    g.fillStyle = lead ? ACID : "rgba(255,255,255,0.04)";
    g.fillRect(x, y, bw, bh);
    g.strokeStyle = lead ? ACID : "rgba(255,255,255,0.25)";
    g.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);
    g.fillStyle = lead ? "#0a0614" : "#dfe2e6";
    g.font = "500 22px 'Geist Mono Variable', monospace";
    g.fillText(tech[k].toUpperCase().slice(0, 16), x + 18, y + bh / 2 + 8);
  });
  // footer
  g.fillStyle = "rgba(255,255,255,0.4)";
  g.font = "500 20px 'Geist Mono Variable', monospace";
  g.fillText(`> deploy ${p.id} --env=prod`, pad, h - pad + 6);
  g.fillStyle = ACID;
  g.fillText("● ONLINE", w - pad - 130, h - pad + 6);
}

const screenVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += (p.x * p.x) * 0.09; // curve toward the viewer
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const screenFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOn;      // 0 off … 1 on (power-on wipe)
  uniform float uFocus;   // brightness when it's the active screen
  uniform float uTime;
  uniform vec3 uAcid;
  varying vec2 vUv;
  void main() {
    vec3 tex = texture2D(uMap, vUv).rgb;
    float scan = 0.85 + 0.15 * sin(vUv.y * 900.0);
    float roll = 0.9 + 0.1 * smoothstep(0.0, 0.05, abs(fract(vUv.y - uTime * 0.12) - 0.5));
    vec3 col = tex * scan * roll * (0.45 + 0.75 * uFocus);
    // power-on: reveal from the top down with a bright leading edge
    float front = uOn * 1.1;
    float y = 1.0 - vUv.y;
    float shown = 1.0 - smoothstep(front - 0.04, front, y);
    float lead = (1.0 - smoothstep(0.0, 0.025, abs(y - front))) * (1.0 - step(0.999, uOn));
    col = mix(vec3(0.012), col, shown) + uAcid * lead * 1.4;
    // border
    vec2 d = min(vUv, 1.0 - vUv);
    float b = 1.0 - smoothstep(0.0, 0.006, min(d.x * 0.6, d.y));
    col += uAcid * b * (0.35 + 0.8 * uFocus);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Screen({ p, i }) {
  const tex = useMemo(() => canvasTexture(1600, 955, (g, w, h) => drawScreen(g, w, h, p, i)), [p, i]);
  const uniforms = useMemo(
    () => ({
      uMap: { value: tex },
      uOn: { value: 0 },
      uFocus: { value: 0 },
      uTime: { value: 0 },
      uAcid: { value: new THREE.Color(ACID) },
    }),
    [tex],
  );
  const station = firstStationOf("works") + i;
  const s = screenCenter(i);
  const center = SCREEN_ARC.center;
  const on = useRef(0);
  const mat = useRef();

  useFrame((st, dt) => {
    // write through the material: R3F hands the material its own copy of `uniforms`
    const u = mat.current?.uniforms;
    if (!u) return;
    const focus = near(world.f, station, 1);
    const arrived = near(world.f, station, 2.2) > 0 ? 1 : 0;
    on.current += (arrived - on.current) * Math.min(1, dt * 1.6);
    u.uOn.value = on.current;
    u.uFocus.value += (focus - u.uFocus.value) * Math.min(1, dt * 4);
    u.uTime.value = st.clock.elapsedTime;
  });

  return (
    <mesh
      position={s}
      onUpdate={(m) => m.lookAt(center[0], center[1], center[2])}
    >
      <planeGeometry args={[W, H, 32, 1]} />
      <shaderMaterial ref={mat} vertexShader={screenVert} fragmentShader={screenFrag} uniforms={uniforms} toneMapped={false} />
    </mesh>
  );
}

/* "SELECTED WORKS" ticker running round the arc, under the screens */
function Ticker() {
  const tex = useMemo(
    () =>
      canvasTexture(
        2048,
        96,
        (g, w, h) => {
          g.fillStyle = "#000";
          g.fillRect(0, 0, w, h);
          g.font = "800 58px Unbounded, sans-serif";
          g.textBaseline = "middle";
          const word = "SELECTED WORKS  —  2024 / 2025  —  ";
          let x = 0;
          let k = 0;
          while (x < w) {
            g.fillStyle = k++ % 2 ? "rgba(155,125,255,0.85)" : "rgba(236,237,238,0.7)";
            g.fillText(word, x, h / 2 + 3);
            x += g.measureText(word).width;
          }
        },
        { repeat: true },
      ),
    [],
  );
  tex.repeat.set(-3, 1); // seen from inside the ring, so flip to read left-to-right
  const mat = useRef();
  const worksStart = firstStationOf("works");
  useFrame((_, dt) => {
    tex.offset.x += dt * 0.02;
    if (mat.current) mat.current.opacity = 0.8 * near(world.f, worksStart + 1.5, 2.4);
  });
  const [cx, cy, cz] = SCREEN_ARC.center;
  return (
    <mesh position={[cx, cy + 1.32, cz]} rotation-y={Math.PI}>
      <cylinderGeometry args={[SCREEN_ARC.radius + 0.2, SCREEN_ARC.radius + 0.2, 0.3, 128, 1, true, -1.6, 3.2]} />
      <meshBasicMaterial
        ref={mat}
        map={tex}
        side={THREE.BackSide}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export function WorkScreens() {
  const group = useRef();
  // hidden on the welcome close-up, where the wheel owns the background
  useFrame(() => {
    if (group.current) group.current.visible = world.f > 0.35;
  });
  return (
    <group ref={group}>
      {projects.slice(0, 4).map((p, i) => (
        <Screen key={p.id} p={p} i={i} />
      ))}
      <Ticker />
    </group>
  );
}
