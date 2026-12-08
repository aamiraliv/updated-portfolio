import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { ACID, FONT_DISPLAY, FONT_LABEL, acidHot, near } from "./assets";
import { world, COMMIT_PATH, COMMIT_NODES, TIMELINE, firstStationOf } from "./journey";

/**
 * Experience as a git history drawn in space: a glowing branch leaves the
 * chamber, with a commit node per role (newest first) and packets of light
 * running along it.
 */
const hash = (s) => {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};

function Node({ item, k }) {
  const ring = useRef();
  const core = useRef();
  const station = firstStationOf("experience") + k;
  const [x, y, z] = COMMIT_NODES[k];
  useFrame((st, dt) => {
    const on = near(world.f, station, 1);
    ring.current.rotation.z += dt * (0.4 + on * 1.4);
    const s = 1 + on * 0.25 + Math.sin(st.clock.elapsedTime * 2 + k) * 0.03;
    ring.current.scale.setScalar(s);
    core.current.scale.setScalar(0.6 + on * 0.5);
  });
  return (
    <group position={[x, y, z]}>
      <mesh ref={ring}>
        <torusGeometry args={[0.36, 0.014, 8, 64, Math.PI * 1.6]} />
        <meshBasicMaterial color={acidHot(2)} toneMapped={false} />
      </mesh>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial color="#0c0d10" metalness={0.7} roughness={0.25} emissive={ACID} emissiveIntensity={0.25} flatShading />
      </mesh>
      <Text font={FONT_LABEL} fontSize={0.11} letterSpacing={0.06} color={ACID} anchorX="right" anchorY="bottom" position={[-0.6, 0.5, 0]}>
        {`commit ${hash(item.org + item.period)}${item.current ? "  (HEAD -> main)" : ""}`}
      </Text>
      <Text
        font={FONT_DISPLAY}
        fontSize={0.24}
        letterSpacing={-0.02}
        maxWidth={3.2}
        lineHeight={0.95}
        textAlign="right"
        color="#eef0f2"
        anchorX="right"
        anchorY="top"
        position={[-0.6, 0.42, 0]}
      >
        {item.org.toUpperCase()}
      </Text>
      <Text font={FONT_LABEL} fontSize={0.1} letterSpacing={0.06} color="#8c9099" anchorX="right" anchorY="top" position={[-0.6, -0.12, 0]}>
        {item.period.toUpperCase()}
      </Text>
    </group>
  );
}

function Packets({ curve, count = 7 }) {
  const ref = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const u = (i / count + t * 0.035) % 1;
      curve.getPointAt(u, p);
      dummy.position.copy(p);
      dummy.scale.setScalar(0.6 + 0.4 * Math.sin(u * Math.PI));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <sphereGeometry args={[0.05, 12, 8]} />
      <meshBasicMaterial color={acidHot(3)} toneMapped={false} />
    </instancedMesh>
  );
}

export function CommitLine() {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(COMMIT_PATH.map((v) => new THREE.Vector3(...v)), false, "centripetal"),
    [],
  );
  const group = useRef();
  const start = firstStationOf("experience");
  useFrame(() => {
    // only draw it when the camera is anywhere near
    group.current.visible = world.f > start - 2.2 && world.f < start + TIMELINE.length + 1.2;
  });
  return (
    <group ref={group}>
      <mesh>
        <tubeGeometry args={[curve, 200, 0.018, 8, false]} />
        <meshBasicMaterial color={acidHot(1.7)} toneMapped={false} />
      </mesh>
      {/* faint side branches */}
      {COMMIT_NODES.map(([x, y, z], k) => (
        <mesh key={k} position={[x - 1.4, y - 0.9, z - 0.6]} rotation-z={0.55}>
          <cylinderGeometry args={[0.006, 0.006, 2.2, 6]} />
          <meshBasicMaterial color="#3a3e46" toneMapped={false} />
        </mesh>
      ))}
      <Packets curve={curve} />
      {TIMELINE.map((item, k) => (
        <Node key={k} item={item} k={k} />
      ))}
    </group>
  );
}
