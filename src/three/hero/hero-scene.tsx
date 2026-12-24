"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCompactScene, useReducedMotion } from "../core/capabilities";
import { SceneCanvas } from "../core/scene-canvas";

/**
 * A dark hall of doorways, centred behind the portrait. The portrait itself and
 * the front doorway are HTML (see hero-portrait.tsx), so they never depend on WebGL.
 */
const EYES = {
  full: { y: 1.7, z: 9 },
  // Further back and higher, so on narrow screens the doorway frames the portrait below the name.
  compact: { y: 2.6, z: 18.5 },
};
const DOOR = { width: 4.3, height: 4.15, post: 0.13, depth: 0.42 };
const SPACING = 2.1;
const PORTRAIT_DOOR_Z = -1.2;
const HALL_END = -17;
const FOV = 35;
/** Horizontal centre of the portrait, as a fraction of the viewport. Matches hero-portrait.tsx. */
const CENTRE = 0.73;

type Box = { position: [number, number, number]; scale: [number, number, number] };

function doorway(z: number): Box[] {
  const { width, height, post, depth } = DOOR;
  return [
    { position: [-width / 2, height / 2, z], scale: [post, height, depth] },
    { position: [width / 2, height / 2, z], scale: [post, height, depth] },
    { position: [0, height, z], scale: [width + post, post, depth] },
  ];
}

/** Light strips along the inside front edge of a doorway. */
function doorwayEdge(z: number): Box[] {
  const { width, height, post, depth } = DOOR;
  const x = width / 2 - post / 2;
  const front = z + depth / 2;
  return [
    { position: [-x, height / 2, front], scale: [0.018, height, 0.018] },
    { position: [x, height / 2, front], scale: [0.018, height, 0.018] },
    { position: [0, height - post / 2, front], scale: [width - post, 0.018, 0.018] },
  ];
}

/** The floor reflection is the same geometry upside down beneath a translucent floor. */
const withReflection = (boxes: Box[]): Box[] => [
  ...boxes,
  ...boxes.map(({ position: [x, y, z], scale }): Box => ({ position: [x, -y, z], scale })),
];

function Boxes({ boxes, shadows, children }: { boxes: Box[]; shadows?: boolean; children: React.ReactNode }) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const helper = new THREE.Object3D();
    boxes.forEach(({ position, scale }, index) => {
      helper.position.set(...position);
      helper.scale.set(...scale);
      helper.updateMatrix();
      target.setMatrixAt(index, helper.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [boxes]);

  return (
    <instancedMesh key={boxes.length} ref={mesh} args={[undefined, undefined, boxes.length]} castShadow={shadows}>
      <boxGeometry />
      {children}
    </instancedMesh>
  );
}

const hall = (count: number) =>
  Array.from({ length: count }, (_, index) => PORTRAIT_DOOR_Z - index * SPACING);

function buildHall(count: number) {
  const doors = hall(count);
  return {
    frames: withReflection(doors.flatMap(doorway)),
    edges: withReflection(doors.slice(1).flatMap(doorwayEdge)),
    accent: withReflection(doorwayEdge(PORTRAIT_DOOR_Z)),
  };
}

const HALLS = { full: buildHall(8), compact: buildHall(5) };

/** Fades to nothing at its edges, so the hall has no visible horizon line. */
const floorGeometry = (() => {
  const geometry = new THREE.PlaneGeometry(26, 34, 26, 34);
  const { position } = geometry.attributes;
  const colors = new Float32Array(position.count * 4).fill(1);
  for (let index = 0; index < position.count; index++) {
    const distance = Math.hypot(position.getX(index) / 13, position.getY(index) / 17);
    colors[index * 4 + 3] = 1 - THREE.MathUtils.smoothstep(distance, 0.35, 0.95);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 4));
  return geometry;
})();

function Floor({ shadows }: { shadows: boolean }) {
  return (
    <mesh geometry={floorGeometry} dispose={null} rotation-x={-Math.PI / 2} position={[0, 0, -4]} receiveShadow={shadows}>
      <meshStandardMaterial vertexColors color="#0f1729" roughness={0.55} metalness={0.1} transparent opacity={0.84} />
    </mesh>
  );
}

function Rig({ compact, still }: { compact: boolean; still: boolean }) {
  const eye = compact ? EYES.compact : EYES.full;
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
    const offset = compact ? 0 : -(CENTRE * 2 - 1) * halfWidth * lens.getFilmWidth();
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
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.32, 3, step);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, eye.y - pointer.current.y * 0.12, 3, step);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, eye.z - scrolled * 3.2, 6, step);

    if (sweep.current) {
      sweep.current.position.z = THREE.MathUtils.lerp(-13, 0, (Math.sin(clock.elapsedTime * 0.22) + 1) / 2);
    }
  });

  return <pointLight ref={sweep} position={[-1.6, 2.4, -3]} color="#3ecf8e" intensity={9} distance={7} />;
}

export default function HeroScene() {
  const compact = useCompactScene();
  const still = useReducedMotion();
  const eye = compact ? EYES.compact : EYES.full;
  const { frames, edges, accent } = compact ? HALLS.compact : HALLS.full;

  return (
    <SceneCanvas shadows={compact ? false : "percentage"} camera={{ fov: FOV, near: 0.1, far: 40, position: [0, eye.y, eye.z], rotation: [0, 0, 0] }}>
      <fog attach="fog" args={["#080b14", eye.z, eye.z + 18]} />
      <hemisphereLight args={["#5b7fc4", "#0a1020", 0.9]} />
      <directionalLight
        position={[4.5, 8, 5]}
        intensity={1.5}
        color="#c9d8ff"
        castShadow={!compact}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 2.4, HALL_END + 1.5]} color="#5f8dff" intensity={160} distance={18} />
      <Rig compact={compact} still={still} />

      <Boxes boxes={frames} shadows={!compact}>
        <meshStandardMaterial color="#33435f" roughness={0.42} metalness={0.25} />
      </Boxes>
      <Boxes boxes={edges}>
        <meshBasicMaterial color="#4a6596" />
      </Boxes>
      <Boxes boxes={accent}>
        <meshBasicMaterial color="#3ecf8e" />
      </Boxes>

      <Floor shadows={!compact} />
    </SceneCanvas>
  );
}
