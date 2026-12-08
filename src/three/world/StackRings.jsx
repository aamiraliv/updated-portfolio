import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { stack, stackCategories } from "../../data/stack";
import { ACID, FONT_LABEL, near } from "./assets";
import { world, firstStationOf } from "./journey";

/**
 * The stack as orbit rings round the operator: one ring per pair of
 * categories, each chip a technology from data/stack.js. Faint while you're
 * elsewhere, bright when the Stack section is on screen.
 */
const RINGS = [
  { cats: ["languages", "frameworks"], radius: 2.35, y: 1.95, tilt: 0.16, speed: 0.07 },
  { cats: ["data", "infra"], radius: 3.15, y: 1.55, tilt: -0.12, speed: -0.05 },
  { cats: ["tools", "design"], radius: 3.95, y: 1.2, tilt: 0.08, speed: 0.035 },
];

const chipMat = (lead) =>
  new THREE.MeshBasicMaterial({
    color: lead ? new THREE.Color(ACID).multiplyScalar(1.2) : new THREE.Color("#0f1114"),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

function Ring({ ring }) {
  const group = useRef();
  const chips = useMemo(() => {
    const names = ring.cats.flatMap((c) => (stack[c] ?? []).map((t, i) => ({ name: t.name, lead: i === 1, cat: c })));
    return names.map((n, i) => ({ ...n, angle: (i / names.length) * Math.PI * 2 }));
  }, [ring]);
  const mats = useMemo(() => chips.map((c) => chipMat(c.lead)), [chips]);
  const edgeMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: new THREE.Color(ACID), transparent: true, opacity: 0, toneMapped: false }),
    [],
  );
  const orbitMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#7d828c", transparent: true, opacity: 0, toneMapped: false }),
    [],
  );
  const texts = useRef([]);
  const stackStation = firstStationOf("stack");

  useFrame((_, dt) => {
    group.current.rotation.y += dt * ring.speed * (1 + near(world.f, stackStation, 1) * 1.5);
    const on = near(world.f, stackStation, 0.9);
    group.current.visible = on > 0.01;
    mats.forEach((m, i) => (m.opacity = (chips[i].lead ? 0.9 : 0.82) * on));
    edgeMat.opacity = 0.7 * on;
    orbitMat.opacity = 0.35 * on;
    texts.current.forEach((t) => t && (t.fillOpacity = on));
  });

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 0.26)), []);
  return (
    <group position-y={ring.y} rotation-x={ring.tilt}>
      <mesh rotation-x={Math.PI / 2} material={orbitMat}>
        <torusGeometry args={[ring.radius, 0.004, 4, 160]} />
      </mesh>
      <group ref={group}>
        {chips.map((c, i) => {
          const w = 0.22 + c.name.length * 0.062;
          return (
            <group
              key={c.name}
              position={[Math.sin(c.angle) * ring.radius, 0, Math.cos(c.angle) * ring.radius]}
              rotation-y={c.angle}
            >
              <mesh material={mats[i]} scale={[w, 1, 1]}>
                <planeGeometry args={[1, 0.26]} />
              </mesh>
              <lineSegments geometry={edges} material={edgeMat} scale={[w, 1, 1]} />
              <Text
                ref={(el) => (texts.current[i] = el)}
                font={FONT_LABEL}
                fontSize={0.095}
                letterSpacing={0.04}
                color={c.lead ? "#0a0614" : "#e7e9ec"}
                anchorX="center"
                anchorY="middle"
                position-z={0.004}
              >
                {c.name.toUpperCase()}
              </Text>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function StackRings() {
  return (
    <group>
      {RINGS.map((r) => (
        <Ring key={r.radius} ring={r} />
      ))}
    </group>
  );
}

export const STACK_GROUPS = stackCategories.map((c) => ({ ...c, items: (stack[c.id] ?? []).map((t) => t.name) }));
