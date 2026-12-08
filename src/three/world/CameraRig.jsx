import { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { world, STATIONS, setActive } from "./journey";
import { prefersReducedMotion } from "../../lib/motion";

/**
 * Scroll drives the camera. Each station is one screen-height of scroll;
 * between stations the camera eases along smooth curves through every
 * station's position and aim. On boot it starts at the visor and pulls back.
 */
const INTRO_POS = new THREE.Vector3(0, 2.05, 1.5);
const INTRO_TGT = new THREE.Vector3(0, 2.02, 0);
const smooth = (x) => x * x * (3 - 2 * x);

export function CameraRig() {
  const { camera, size } = useThree();
  const reduced = useMemo(prefersReducedMotion, []);
  const curves = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(STATIONS.map((s) => new THREE.Vector3(...s.pos)), false, "centripetal", 0.5),
      tgt: new THREE.CatmullRomCurve3(STATIONS.map((s) => new THREE.Vector3(...s.target)), false, "centripetal", 0.5),
      posMobile: new THREE.CatmullRomCurve3(
        STATIONS.map((s) => new THREE.Vector3(...(s.posMobile ?? s.pos))),
        false,
        "centripetal",
        0.5,
      ),
      tgtMobile: new THREE.CatmullRomCurve3(
        STATIONS.map((s) => new THREE.Vector3(...(s.targetMobile ?? s.target))),
        false,
        "centripetal",
        0.5,
      ),
    }),
    [],
  );
  const v = useMemo(() => ({ pos: new THREE.Vector3(), posM: new THREE.Vector3(), tgt: new THREE.Vector3(), tgtM: new THREE.Vector3(), look: new THREE.Vector3(0, 2, 0), dir: new THREE.Vector3() }), []);

  useFrame((state, dt) => {
    const N = STATIONS.length - 1;
    const f = THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, N);
    world.f = f;
    setActive(Math.round(f));

    const i = Math.min(Math.floor(f), N - 1);
    const t = (i + smooth(f - i)) / N;
    curves.pos.getPoint(t, v.pos);
    curves.tgt.getPoint(t, v.tgt);

    // narrow screens: widen the lens (backing away would leave the dome),
    // and step back only a little
    const aspect = size.width / size.height;
    const narrow = THREE.MathUtils.clamp((1.25 - aspect) / 0.8, 0, 1);
    const fov = 38 + narrow * 30;
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (narrow > 0) {
      curves.tgtMobile.getPoint(t, v.tgtM);
      curves.posMobile.getPoint(t, v.posM);
      v.tgt.lerp(v.tgtM, narrow);
      v.pos.lerp(v.posM, narrow);
      v.dir.copy(v.pos).sub(v.tgt).multiplyScalar(1 + narrow * 0.12);
      v.pos.copy(v.tgt).add(v.dir);
    }

    // a touch of parallax from the cursor
    if (!reduced) {
      v.pos.x += state.pointer.x * 0.22;
      v.pos.y += state.pointer.y * 0.12;
    }

    // boot: from the visor out to the first station
    const a = smooth(Math.min(1, world.intro));
    v.pos.lerpVectors(INTRO_POS, v.pos, a);
    v.tgt.lerpVectors(INTRO_TGT, v.tgt, a);

    const lag = reduced ? 0.05 : 0.22;
    easing.damp3(camera.position, v.pos, lag, dt);
    easing.damp3(v.look, v.tgt, lag, dt);
    camera.lookAt(v.look);
  });

  return null;
}
