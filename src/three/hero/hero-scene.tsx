"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useCompactScene, useReducedMotion, useStackedHero } from "../core/capabilities";
import { Boxes, Floor, doorway, withReflection, type Door } from "../core/hall";
import { SceneCanvas } from "../core/scene-canvas";

/**
 * A dark hall of doorways opening onto a cream wall in daylight, centred behind the portrait. The portrait itself and
 * the front doorway are HTML (see hero-portrait.tsx), so they never depend on WebGL.
 */
const EYES = {
  wide: { y: 1.7, z: 9 },
  // Further back and higher, so on narrow screens the doorway frames the portrait below the name.
  tall: { y: 2.6, z: 18.5 },
};
const DOOR: Door = { width: 4.3, height: 4.15, post: 0.13, depth: 0.42 };
const SPACING = 2.1;
const PORTRAIT_DOOR_Z = -1.2;
const HALL_END = -10.4;
const FOV = 35;
/** Horizontal centre of the portrait, as a fraction of the viewport. Matches hero-portrait.tsx. */
const CENTRE = 0.73;

const hall = (count: number) =>
  Array.from({ length: count }, (_, index) => PORTRAIT_DOOR_Z - index * SPACING);

function buildHall(count: number) {
  const doors = hall(count);
  return {
    frames: withReflection(doors.filter((_, index) => index !== 1).flatMap((z) => doorway(DOOR, z))),
    /** One doorway is painted green. */
    painted: withReflection(doorway({ ...DOOR, post: 0.2 }, doors[1])),
  };
}

const HALLS = { full: buildHall(5), compact: buildHall(4) };

const OPENING = 3;
const lerpPace = (seconds: number) => THREE.MathUtils.lerp(1.6, 6, Math.min(seconds / 2.5, 1));

function Rig({ tall, still }: { tall: boolean; still: boolean }) {
  const eye = tall ? EYES.tall : EYES.wide;
  const pointer = useRef({ x: 0, y: 0 });
  const sweep = useRef<THREE.PointLight>(null);

  useEffect(() => {
    if (still || !window.matchMedia("(pointer: fine)").matches) return;
    const track = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, [still]);

  useFrame(({ camera, clock }, delta) => {
    // Shift the lens, not the camera, so the hall sits right of centre with straight verticals.
    const lens = camera as THREE.PerspectiveCamera;
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * lens.aspect;
    const offset = tall ? 0 : -(CENTRE * 2 - 1) * halfWidth * lens.getFilmWidth();
    if (Math.abs(lens.filmOffset - offset) > 0.001) {
      lens.filmOffset = offset;
      lens.updateProjectionMatrix();
    }
    if (still) {
      camera.position.set(0, eye.y, eye.z);
      return;
    }

    const step = Math.min(delta, 0.05);
    const scrolled = Math.min(window.scrollY / window.innerHeight, 1);
    // The opening move glides in slowly; after that the camera answers scroll quickly.
    const pace = lerpPace(clock.elapsedTime);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.32, 3, step);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, eye.y - pointer.current.y * 0.12, 3, step);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, eye.z - scrolled * 3.2, pace, step);

    if (sweep.current) {
      sweep.current.position.z = THREE.MathUtils.lerp(-13, 0, (Math.sin(clock.elapsedTime * 0.22) + 1) / 2);
    }
  });

  return <pointLight ref={sweep} position={[-1.6, 2.4, -3]} color="#fff0d2" intensity={7} distance={7} />;
}

export default function HeroScene() {
  const compact = useCompactScene();
  const still = useReducedMotion();
  const tall = useStackedHero();
  const eye = tall ? EYES.tall : EYES.wide;
  const { frames, painted } = compact ? HALLS.compact : HALLS.full;

  return (
    <SceneCanvas shadows={compact ? false : "percentage"} camera={{ fov: FOV, near: 0.1, far: 40, position: [0, eye.y, eye.z + (still ? 0 : OPENING)], rotation: [0, 0, 0] }}>
      <fog attach="fog" args={["#070c17", eye.z, eye.z + 18]} />
      <hemisphereLight args={["#dfe0dd", "#1a2130", 0.75]} />
      <directionalLight
        position={[4.5, 8, 5]}
        intensity={1.3}
        color="#fff2dc"
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 2.4, HALL_END + 1.5]} color="#fff0d2" intensity={70} distance={11} />
      <Rig tall={tall} still={still} />

      <Boxes boxes={frames} shadows={!compact}>
        <meshStandardMaterial color="#26344f" roughness={0.85} />
      </Boxes>
      <Boxes boxes={painted} shadows={!compact}>
        <meshStandardMaterial color="#2f8a64" roughness={0.9} />
      </Boxes>
      <mesh position={[0, DOOR.height / 2, HALL_END]}>
        <planeGeometry args={[DOOR.width, DOOR.height]} />
        <meshBasicMaterial color="#f2ede1" fog={false} toneMapped={false} />
      </mesh>

      <Floor shadows={!compact} />
    </SceneCanvas>
  );
}
