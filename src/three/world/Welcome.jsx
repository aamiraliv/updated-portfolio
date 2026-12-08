import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { ACID, FONT_DISPLAY, near } from "./assets";
import { world } from "./journey";

/**
 * The welcome shot: the operator's head close up, a segmented radar wheel
 * turning behind it, and two huge words — SOFTWARE above, DEVELOPER below —
 * set just behind the head so the helmet cuts into them.
 */
export const HEAD = [0, 2.05, 0];

/* ---------- the radar wheel behind the head ---------- */
const ringVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const ringFrag = /* glsl */ `
  uniform float uTime;
  uniform float uOn;
  uniform vec3 uAcid;
  varying vec2 vUv;
  #define TAU 6.28318530718
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = fract(atan(p.y, p.x) / TAU + 1.0);

    // six bands of cells between r = 0.3 and 0.96
    float band = (r - 0.3) / 0.11;
    float b = floor(band);
    float inside = step(0.0, band) * step(b, 5.0);
    float seg = 16.0 + b * 6.0;
    float ca = a * seg;
    float cell = floor(ca);
    // cell edges, measured in plane units so gaps stay even
    float ex = min(fract(ca), 1.0 - fract(ca)) * (TAU * r / seg);
    float ey = min(fract(band), 1.0 - fract(band)) * 0.11;
    float e = min(ex, ey);
    float body = smoothstep(0.006, 0.011, e);
    float outline = (1.0 - smoothstep(0.0, 0.004, abs(e - 0.012))) * inside;

    // the sweep: a lit wedge that trails behind a turning head
    float head = fract(uTime * 0.11);
    float cellA = (cell + 0.5) / seg;
    float behind = fract(head - cellA);
    float h = hash(vec2(cell, b));
    float trail = exp(-behind * 7.0) * step(0.18, h) * step(behind, 0.4);
    // a few cells blink on their own
    float idle = step(0.965, hash(vec2(cell, b + floor(uTime * 0.7)))) * 0.45;
    float lit = max(trail, idle) * body * inside;

    // fine outer ring with ticks
    float tickA = fract(a * 120.0);
    float ticks = (1.0 - smoothstep(0.0, 0.08, min(tickA, 1.0 - tickA))) * step(0.985, r) * step(r, 1.0);
    float rim = 1.0 - smoothstep(0.0, 0.004, abs(r - 0.975));

    vec3 col = uAcid * lit * (0.55 + 0.6 * h) + vec3(0.75, 0.72, 0.9) * (outline * 0.14 + (ticks + rim) * 0.14);
    col += uAcid * (1.0 - smoothstep(0.0, 0.004, abs(fract(a - head + 0.5) - 0.5) * TAU * r)) * inside * 0.5;
    // additive: alpha 1 adds the colour as is
    gl_FragColor = vec4(col * uOn * (1.0 - smoothstep(0.92, 1.02, r)), 1.0);
  }
`;

function RadarWheel() {
  const mat = useRef();
  const mesh = useRef();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uOn: { value: 0 }, uAcid: { value: new THREE.Color(ACID).multiplyScalar(1.1) } }),
    [],
  );
  useFrame((st) => {
    const on = near(world.f, 0, 0.85) * world.intro;
    mesh.current.visible = on > 0.002;
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = st.clock.elapsedTime;
    mat.current.uniforms.uOn.value = on;
  });
  return (
    <mesh ref={mesh} position={[HEAD[0], HEAD[1], -0.6]} renderOrder={-1}>
      <planeGeometry args={[4.4, 4.4]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={ringVert}
        fragmentShader={ringFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ---------- the two big words ---------- */
// Screen-space scan lines, like the phosphor of an old monitor.
function scanMaterial() {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color("#b9b4c8"), transparent: true, toneMapped: false });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      "#include <dithering_fragment>\n gl_FragColor.rgb *= 0.45 + 0.55 * step(1.0, mod(gl_FragCoord.y, 3.0));",
    );
  };
  m.customProgramCacheKey = () => "scan-text";
  return m;
}

const TEXT_Z = -0.28;

function Title() {
  const group = useRef();
  const top = useRef();
  const bottom = useRef();
  const size = useThree((s) => s.size);
  const material = useMemo(scanMaterial, []);

  useFrame((st) => {
    const g = group.current;
    if (!g) return;
    const on = near(world.f, 0, 0.75) * world.intro;
    g.visible = on > 0.002;
    if (!g.visible) return;

    // fit the wider word to ~90% of the visible width at the text's depth
    const cam = st.camera;
    const d = Math.max(0.5, cam.position.z - TEXT_Z);
    const visW = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * d * (size.width / size.height);
    const wOf = (t) => {
      const b = t?.textRenderInfo?.blockBounds;
      return b ? b[2] - b[0] : 0;
    };
    const w = Math.max(wOf(top.current), wOf(bottom.current));
    if (!w) {
      g.visible = false; // fonts not laid out yet
      return;
    }
    const s = Math.min(0.34, (visW * 0.74) / w);
    g.scale.setScalar(s);
    // tall phone screens have room to spare: move the words off the head a bit
    const narrow = THREE.MathUtils.clamp((1.25 - size.width / size.height) / 0.8, 0, 1);
    top.current.position.y = (0.52 + narrow * 0.12) / s;
    bottom.current.position.y = -(0.5 + narrow * 0.2) / s;

    // leaving the welcome: the words glitch out
    const glitch = on < 0.97 && Math.random() < 0.35 ? (1 - on) : 0;
    top.current.position.x = (Math.random() - 0.5) * glitch * 0.9;
    bottom.current.position.x = (Math.random() - 0.5) * glitch * 0.9;
    material.opacity = on * (glitch ? 0.6 + Math.random() * 0.4 : 1);
  });

  return (
    <group ref={group} position={[HEAD[0], HEAD[1], TEXT_Z]}>
      <Text ref={top} font={FONT_DISPLAY} fontSize={1} letterSpacing={-0.02} anchorX="center" anchorY="middle" material={material}>
        SOFTWARE
      </Text>
      <Text ref={bottom} font={FONT_DISPLAY} fontSize={1} letterSpacing={-0.02} anchorX="center" anchorY="middle" material={material}>
        DEVELOPER
      </Text>
    </group>
  );
}

export function Welcome() {
  return (
    <group>
      <RadarWheel />
      <Title />
    </group>
  );
}
