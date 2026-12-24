"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useSceneShape } from "../core/capabilities";
import { Boxes, Floor, doorway, doorwayEdge, withReflection, type Door } from "../core/hall";
import { SceneCanvas } from "../core/scene-canvas";
import { SCREEN, environments, fallbackEnvironment, type Environment } from "./environments";

export type ArchiveStation = { slug: string; aspect?: number };

type Props = {
  stations: ArchiveStation[];
  /** Written by native scroll. See use-archive-position.ts. */
  positionRef: RefObject<number>;
  /** The HTML screenshots. The file each one picked is reused as the texture, from cache. */
  imagesRef: RefObject<(HTMLImageElement | null)[]>;
  /** Silent recordings that replace a screenshot while they play. */
  clipsRef: RefObject<(HTMLVideoElement | null)[]>;
  onReadyChange: (ready: boolean) => void;
};

const FOV = 35;
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const DOOR: Door = { width: 15, height: 6.2, post: 0.16, depth: 0.5 };

const GATE = withReflection(doorwayEdge({ width: 9, height: 5, post: 0.1, depth: 0 }, 0).map(({ position, scale }) => ({
  position,
  scale: [Math.max(scale[0], 0.05), Math.max(scale[1], 0.05), 0.05],
})));

/** Where the screen sits in the viewport. Must match the HTML layout in archive.tsx. */
const LAYOUT = {
  wide: { spacing: 15, weave: 2.6, x: 0.17, y: 0.02, width: 0.56, height: 0.7 },
  tall: { spacing: 24, weave: 0, x: 0, y: -0.2, width: 0.92, height: 0.42 },
  short: { spacing: 15, weave: 0, x: 0, y: 0.08, width: 0.9, height: 0.74 },
};
type Layout = (typeof LAYOUT)["wide"];

/** Past this width the text column stops growing, so the screen stops growing with it. */
const WIDEST = 1760;

/** Odd stations mirror even ones, so the camera weaves down the hall. */
const sideOf = (index: number) => (index % 2 === 0 ? 1 : -1);
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;

/** 1 while settled at a station, gone before the camera would pass through its screen. */
function presence(position: number, index: number) {
  const offset = position - index;
  return offset > 0 ? 1 - smoothstep(offset, 0.05, 0.34) : smoothstep(offset, -0.6, -0.12);
}

function useScreenTexture(imagesRef: Props["imagesRef"], index: number) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const image = imagesRef.current[index];
    if (!image) return;
    let cancelled = false;
    let created: THREE.Texture | undefined;
    const create = () => {
      if (created) return;
      // Reload the chosen file from cache: a srcset image reports density-corrected
      // dimensions, which do not match its pixels and make the GPU upload fail.
      created = new THREE.TextureLoader().load(image.currentSrc, (loaded) => {
        if (cancelled) return;
        image.toggleAttribute("data-in-scene", true);
        setTexture(loaded);
      });
      created.colorSpace = THREE.SRGBColorSpace;
      created.anisotropy = 8;
    };
    image.setAttribute("loading", "eager");
    if (image.complete && image.currentSrc) create();
    image.addEventListener("load", create);
    return () => {
      cancelled = true;
      image.removeEventListener("load", create);
      image.toggleAttribute("data-in-scene", false);
      created?.dispose();
    };
  }, [imagesRef, index]);

  return texture;
}

/** The recording as a texture, only while it is playing. */
function useClipTexture(clipsRef: Props["clipsRef"], index: number) {
  const [texture, setTexture] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    const clip = clipsRef.current[index];
    if (!clip) return;
    let created: THREE.VideoTexture | undefined;
    const start = () => {
      if (!created) {
        created = new THREE.VideoTexture(clip);
        created.colorSpace = THREE.SRGBColorSpace;
      }
      setTexture(created);
    };
    const stop = () => setTexture(null);
    if (!clip.paused) start();
    clip.addEventListener("playing", start);
    clip.addEventListener("ended", stop);
    return () => {
      clip.removeEventListener("playing", start);
      clip.removeEventListener("ended", stop);
      created?.dispose();
    };
  }, [clipsRef, index]);

  return texture;
}

function Contents({ environment, aspect, texture, mirrored = false }: {
  environment: Environment;
  aspect?: number;
  texture: THREE.Texture | null;
  mirrored?: boolean;
}) {
  const height = aspect ? SCREEN.width / aspect : 0;
  return (
    <>
      {environment.boxes.length > 0 && (
        <Boxes boxes={environment.boxes}>
          <meshBasicMaterial color={environment.accent} transparent userData={{ opacity: 0.34 }} />
        </Boxes>
      )}
      {!mirrored && environment.rings?.map(([radius, z], index) => (
        <mesh key={radius} position={[0, SCREEN.y, z]}>
          <torusGeometry args={[radius, 0.022, 8, 120]} />
          <meshBasicMaterial color={environment.accent} transparent userData={{ opacity: 0.7 - index * 0.14 }} />
        </mesh>
      ))}
      {environment.scan && (
        <mesh name="scan" position={[0, SCREEN.y + 0.2, -2.1]}>
          <boxGeometry args={[0.03, 5, 0.03]} />
          <meshBasicMaterial color={environment.accent} transparent userData={{ opacity: 0.9 }} />
        </mesh>
      )}
      {height > 0 && (
        <group position-y={SCREEN.y}>
          <mesh position-z={-0.12}>
            <boxGeometry args={[SCREEN.width + 0.1, height + 0.1, 0.1]} />
            <meshStandardMaterial color="#1a2436" roughness={0.4} metalness={0.4} transparent userData={{ opacity: 1 }} />
          </mesh>
          {texture && (
            // Unlit, without fog or tone mapping: the interface keeps its exact colours.
            <mesh>
              <planeGeometry args={[SCREEN.width, height]} />
              <meshBasicMaterial key={texture.uuid} map={texture} toneMapped={false} fog={false} transparent userData={{ opacity: mirrored ? 0.4 : 1 }} />
            </mesh>
          )}
        </group>
      )}
    </>
  );
}

function Station({ station, index, layout, positionRef, imagesRef, clipsRef }: {
  station: ArchiveStation;
  index: number;
  layout: Layout;
  positionRef: RefObject<number>;
  imagesRef: Props["imagesRef"];
  clipsRef: Props["clipsRef"];
}) {
  const group = useRef<THREE.Group>(null);
  const texture = useScreenTexture(imagesRef, index);
  const clip = useClipTexture(clipsRef, index);
  const environment = environments[station.slug] ?? fallbackEnvironment;
  const contents = { environment, texture: clip ?? texture, aspect: station.aspect };
  const { gl, scene, camera } = useThree();

  // Upload the picture and compile materials before the station is visible, so its first frame does not stall.
  useEffect(() => {
    if (texture) gl.initTexture(texture);
    void gl.compileAsync(scene, camera);
  }, [gl, scene, camera, texture]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const alpha = presence(positionRef.current, index);
    group.current.visible = alpha > 0.002;
    if (!group.current.visible) return;
    group.current.rotation.y = -sideOf(index) * (layout.weave ? 0.13 : 0) - (positionRef.current - index) * 0.35;
    group.current.traverse((object) => {
      if (object.name === "scan") object.position.x = Math.sin(clock.elapsedTime * 0.5) * 6.6;
      const material = (object as THREE.Mesh).material as THREE.Material | undefined;
      if (material) material.opacity = alpha * (material.userData.opacity ?? 1);
    });
  });

  return (
    <group ref={group} visible={false} position={[sideOf(index) * layout.weave, 0, -index * layout.spacing]}>
      <group renderOrder={2}><Contents {...contents} /></group>
      <group renderOrder={0} scale-y={-1}><Contents {...contents} mirrored /></group>
    </group>
  );
}

function Rig({ stations, layout, targetRef, currentRef, onStation }: {
  stations: ArchiveStation[];
  layout: Layout;
  targetRef: RefObject<number>;
  currentRef: RefObject<number>;
  onStation: (index: number) => void;
}) {
  const floor = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const gate = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const colors = useState(() =>
    stations.map(({ slug }) => new THREE.Color((environments[slug] ?? fallbackEnvironment).accent)),
  )[0];
  const size = useThree((state) => state.size);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const track = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  useFrame(({ camera }, delta) => {
    const step = Math.min(delta, 0.05);
    const goal = targetRef.current;
    // After a jump through the index, arrive from nearby instead of racing past every project.
    if (Math.abs(goal - currentRef.current) > 1.5) currentRef.current = goal - Math.sign(goal - currentRef.current) * 0.6;
    currentRef.current = damp(currentRef.current, goal, 9, step);

    const from = clamp(Math.floor(currentRef.current), 0, stations.length - 1);
    const to = Math.min(from + 1, stations.length - 1);
    const mix = currentRef.current - from;
    const between = clamp(mix, 0, 1);
    const side = lerp(sideOf(from), sideOf(to), between);
    onStation(clamp(Math.round(currentRef.current), 0, stations.length - 1));

    const lens = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const fit = Math.min(1, WIDEST / size.width);
    const distance = Math.max(
      SCREEN.width / 2 / (HALF * aspect * layout.width * fit),
      SCREEN.width / 1.6 / 2 / (HALF * layout.height),
    );
    camera.position.x = side * layout.weave + damp(camera.position.x - side * layout.weave, pointer.current.x * 0.22, 3, step);
    camera.position.y = damp(camera.position.y, SCREEN.y - pointer.current.y * 0.1, 3, step);
    camera.position.z = -currentRef.current * layout.spacing + distance;
    // Glance toward the next screen while crossing the hall, then straighten up.
    const crossing = Math.sin(between * Math.PI);
    camera.rotation.y = layout.weave ? crossing * (sideOf(from) - sideOf(to)) * 0.05 : 0;
    // Shift the picture, not the camera, so the screen sits beside the text without skewed verticals.
    lens.setViewOffset(size.width, size.height, -side * layout.x * fit * size.width, -layout.y * size.height, size.width, size.height);

    if (floor.current) floor.current.position.z = camera.position.z - distance;
    if (light.current) {
      light.current.position.set(side * layout.weave, 4.6, -currentRef.current * layout.spacing + 1.5);
      light.current.color.lerpColors(colors[from], colors[to], between);
    }
    if (gate.current) {
      gate.current.position.z = -(from + 0.75) * layout.spacing;
      gate.current.visible = crossing > 0.01;
      gate.current.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
        material?.color.copy(colors[to]).multiplyScalar(crossing);
      });
    }
  }, -1);

  return (
    <>
      <pointLight ref={light} intensity={34} distance={13} />
      {/* A gate in the next project's colour lights up around it while the camera crosses. */}
      <group ref={gate} visible={false}>
        <Boxes boxes={GATE}>
          <meshBasicMaterial blending={THREE.AdditiveBlending} transparent depthWrite={false} />
        </Boxes>
      </group>
      <group ref={floor} renderOrder={1}>
        <Floor shadows={false} z={0} />
      </group>
    </>
  );
}

function buildHall(count: number, spacing: number) {
  const gap = spacing / 3;
  // Doorways fall between stations, never in line with a screen.
  const doors = Array.from({ length: count * 3 + 3 }, (_, index) => gap * 1.5 - index * gap);
  return {
    frames: withReflection(doors.flatMap((z) => doorway(DOOR, z))),
    edges: withReflection(doors.flatMap((z) => doorwayEdge(DOOR, z))),
  };
}

export default function ArchiveScene({ stations, positionRef, imagesRef, clipsRef, onReadyChange }: Props) {
  const shape = useSceneShape();
  const layout = LAYOUT[shape];
  const currentRef = useRef(0);
  const [active, setActive] = useState(0);
  const [halls] = useState(() => ({
    near: buildHall(stations.length, LAYOUT.wide.spacing),
    far: buildHall(stations.length, LAYOUT.tall.spacing),
  }));
  const hall = shape === "tall" ? halls.far : halls.near;

  return (
    <SceneCanvas onReadyChange={onReadyChange} camera={{ fov: FOV, near: 1, far: 60, position: [0, SCREEN.y, 9], rotation: [0, 0, 0] }}>
      <fog attach="fog" args={["#080b14", shape === "tall" ? 16 : 8, shape === "tall" ? 44 : 30]} />
      <hemisphereLight args={["#5b7fc4", "#0a1020", 0.8]} />
      <directionalLight position={[4, 8, 6]} intensity={0.9} color="#c9d8ff" />
      <Rig stations={stations} layout={layout} targetRef={positionRef} currentRef={currentRef} onStation={setActive} />

      <Boxes boxes={hall.frames}>
        <meshStandardMaterial color="#33435f" roughness={0.42} metalness={0.25} />
      </Boxes>
      <Boxes boxes={hall.edges}>
        <meshBasicMaterial color="#3a5078" />
      </Boxes>

      {/* Only the current project and its neighbours exist; the rest free their textures. */}
      {stations.map((station, index) =>
        Math.abs(index - active) <= 1 ? (
          <Station key={station.slug} station={station} index={index} layout={layout} positionRef={currentRef} imagesRef={imagesRef} clipsRef={clipsRef} />
        ) : null,
      )}
    </SceneCanvas>
  );
}
