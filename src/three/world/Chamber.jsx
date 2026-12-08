import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ACID, near } from "./assets";
import { world, firstStationOf } from "./journey";

/**
 * The room the operator works in: a dome of HUD panels with a radar sweep
 * running round it, a ringed floor, and dust outside. The dome has a doorway
 * on the +x side that the camera leaves through for the Experience section.
 */

const R = 10;
function domeLayout() {
  const out = [];
  const rows = 9;
  for (let i = 0; i < rows; i++) {
    const e = 0.04 + (i / (rows - 1)) * 1.22; // elevation
    const ringR = R * Math.cos(e);
    const count = Math.max(6, Math.floor((Math.PI * 2 * ringR) / 1.55));
    const h = 1.05 * (1 - i * 0.045);
    for (let j = 0; j < count; j++) {
      const az = (j / count) * Math.PI * 2 + (i % 2) * (Math.PI / count);
      const azn = Math.atan2(Math.sin(az), Math.cos(az)); // -π…π, 0 = +x
      if (Math.abs(azn) < 0.62 && e < 0.56) continue; // the doorway
      const w = ((Math.PI * 2 * ringR) / count) * 0.9;
      const rnd = Math.random();
      out.push({
        pos: [ringR * Math.cos(az), R * Math.sin(e), ringR * Math.sin(az)],
        size: [w, h],
        lit: rnd < 0.06 ? 1 : 0,
        seed: Math.random(),
        az: (az / (Math.PI * 2)) % 1,
        kind: rnd > 0.8 ? 1 : 0,
      });
    }
  }
  return out;
}

const panelVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vData;
  varying float vDist;
  void main() {
    vUv = uv;
    vData = instanceColor;
    vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const panelFrag = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec3 uAcid;
  varying vec2 vUv;
  varying vec3 vData;
  varying float vDist;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float lit = step(0.5, fract(vData.x));
    float kind = step(1.0, vData.x);
    float seed = vData.y;
    float az = vData.z;
    vec2 d = min(vUv, 1.0 - vUv);
    float edge = 1.0 - smoothstep(0.0, 0.018, min(d.x * 0.7, d.y));
    float inner = 1.0 - smoothstep(0.0, 0.006, abs(min(d.x * 0.7, d.y) - 0.07));

    vec3 col = vec3(0.006, 0.0065, 0.008) + vec3(0.006) * vUv.y;
    col += edge * vec3(0.06, 0.063, 0.07) + inner * vec3(0.012);

    // data bars on some panels
    float rows = floor(vUv.y * 7.0);
    float bar = step(0.2, fract(vUv.y * 7.0)) * step(fract(vUv.y * 7.0), 0.7);
    float len = 0.2 + 0.6 * hash(rows + seed * 31.0 + floor(uTime * 0.7 + seed * 10.0));
    col += kind * bar * step(0.12, vUv.x) * step(vUv.x, len) * vec3(0.035);

    // steady acid panels, with a little flicker
    float flick = 0.75 + 0.25 * step(0.3, hash(floor(uTime * (2.0 + seed * 4.0)) + seed * 91.0));
    col = mix(col, uAcid * 0.55, lit * flick * (0.25 + 0.75 * vUv.y) * (1.0 - edge * 0.4));

    // radar sweep round the room
    float sweep = pow(1.0 - fract(az - uTime * 0.045), 10.0);
    col += uAcid * sweep * 0.18;

    // fade into the dark with distance
    col = mix(col, vec3(0.002), smoothstep(10.0, 34.0, vDist) * 0.8);
    gl_FragColor = vec4(col * uReveal, 1.0);
    #include <colorspace_fragment>
  }
`;

function Dome() {
  const layout = useMemo(domeLayout, []);
  const ref = useRef();
  const mat = useRef();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uReveal: { value: 0 }, uAcid: { value: new THREE.Color(ACID) } }),
    [],
  );

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    layout.forEach((p, i) => {
      m.position.set(...p.pos);
      m.lookAt(0, p.pos[1] * 0.35, 0);
      m.scale.set(p.size[0], p.size[1], 1);
      m.updateMatrix();
      ref.current.setMatrixAt(i, m.matrix);
      // r: lit (0/1) + kind (adds 1), g: seed, b: azimuth
      c.setRGB(p.lit * 0.5 + p.kind, p.seed, p.az);
      ref.current.setColorAt(i, c);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [layout]);

  useFrame((st) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = st.clock.elapsedTime;
    // the welcome close-up keeps the room dim so the wheel and title read
    u.uReveal.value = (0.25 + 0.75 * Math.min(1, world.intro * 1.4)) * (1 - 0.7 * near(world.f, 0, 0.9));
  });

  return (
    <instancedMesh ref={ref} args={[null, null, layout.length]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={panelVert}
        fragmentShader={panelFrag}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

const floorFrag = /* glsl */ `
  uniform float uTime;
  uniform float uPortal;
  uniform vec3 uAcid;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 60.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    // concentric rings
    float ring = 1.0 - smoothstep(0.0, 0.035, abs(fract(r / 0.8) - 0.5) * 0.8 - 0.36);
    ring *= smoothstep(1.4, 2.2, r);
    // radial spokes
    float spokes = 1.0 - smoothstep(0.0, 0.012, abs(fract(a / 6.28318 * 48.0) - 0.5) * r * 0.05);
    vec3 col = vec3(0.004, 0.0045, 0.005);
    col += ring * vec3(0.025) + spokes * vec3(0.01) * step(2.5, r);
    // the pad under the console
    col += uAcid * (1.0 - smoothstep(1.7, 1.75, r)) * (smoothstep(1.62, 1.7, r)) * 0.9;
    // portal: rings run outward when seen from above
    float wave = pow(1.0 - fract(r / 9.0 - uTime * 0.25), 6.0) * smoothstep(1.8, 3.0, r);
    col += uAcid * ring * wave * (0.05 + uPortal * 0.45);
    // fade out at the edge
    col *= 1.0 - smoothstep(12.0, 29.0, r);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Floor() {
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPortal: { value: 0 }, uAcid: { value: new THREE.Color(ACID) } }),
    [],
  );
  const contact = firstStationOf("contact");
  const mat = useRef();
  useFrame((st) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = st.clock.elapsedTime;
    u.uPortal.value = near(world.f, contact, 1.5);
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.001}>
      <planeGeometry args={[60, 60]} />
      <shaderMaterial
        ref={mat}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={floorFrag}
        uniforms={uniforms}
        toneMapped={false}
      />
    </mesh>
  );
}

function Dust({ count = 1400 }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 12 + Math.random() * 40;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.3) * 30;
      p.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.006;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.05} color="#8a8f98" transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export function Chamber({ tier }) {
  return (
    <group>
      <Dome />
      <Floor />
      <Dust count={tier === 0 ? 600 : 1400} />
    </group>
  );
}
