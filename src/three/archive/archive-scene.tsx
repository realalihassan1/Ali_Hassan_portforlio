"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useSceneShape } from "../core/capabilities";
import { Boxes, Floor, doorway, doorwayEdge, withReflection, type Box, type Door } from "../core/hall";
import { SceneCanvas } from "../core/scene-canvas";
import { SCREEN, environments, fallbackEnvironment, rooms, type Environment } from "./environments";

export type ArchiveStation = { slug: string; aspect?: number; stage: "theatre" | "left" | "right"; room?: "paper" | "green" | "rose" };

type Props = {
  stations: ArchiveStation[];
  /** Written by native scroll. See use-archive-position.ts. */
  positionRef: RefObject<number>;
  /** The HTML screenshots. The file each one picked is reused as the texture, from cache. */
  imagesRef: RefObject<(HTMLImageElement | null)[]>;
  /** Silent recordings that replace a screenshot while they play. */
  clipsRef: RefObject<(HTMLVideoElement | null)[]>;
  /** Stops drawing while something covers the hall. */
  paused: boolean;
  onReadyChange: (ready: boolean) => void;
};

const FOV = 35;
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const DOOR: Door = { width: 15, height: 6.2, post: 0.16, depth: 0.5 };

/** Where the screen sits in the viewport. Must match the HTML layout in archive.tsx. */
const LAYOUT = {
  wide: { spacing: 15, weave: 2.6, x: 0.17, y: 0.02, width: 0.56, height: 0.7 },
  tall: { spacing: 24, weave: 0, x: 0, y: -0.2, width: 0.92, height: 0.42 },
  short: { spacing: 15, weave: 0, x: 0, y: 0.08, width: 0.9, height: 0.74 },
};
type Layout = (typeof LAYOUT)["wide"];

/** Past this width the text column stops growing, so the screen stops growing with it. */
const WIDEST = 1760;

/** On wide screens a project can stand left, right, or centred above its text. */
function placement(stage: ArchiveStation["stage"], layout: Layout) {
  const { y, width, height, weave } = layout;
  if (weave && stage === "theatre") return { side: 0, y: -0.1, width: 0.74, height: 0.57 };
  return { side: stage === "left" ? -1 : 1, y, width, height };
}

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;

/** 1 while settled at a station, gone before the camera would pass through its screen. */
function presence(position: number, index: number) {
  const offset = position - index;
  return offset > 0 ? 1 - smoothstep(offset, 0.05, 0.34) : smoothstep(offset, -0.6, -0.12);
}

/**
 * On phones the words scroll over the hall. A screen shows only while the words above and below
 * it are clear of it, measured from the HTML figure that reserves its place.
 */
function clearOfText(image: HTMLImageElement | null, aspect: number, layout: Layout, size: { width: number; height: number }) {
  const figure = image?.closest("figure")?.getBoundingClientRect();
  if (!figure) return 1;
  const unit = Math.min((size.width * layout.width) / SCREEN.width, (size.height * layout.height * 1.6) / SCREEN.width);
  const half = (SCREEN.width / aspect / 2) * unit;
  const centre = (0.5 + layout.y) * size.height;
  // Padding around the text in archive.tsx: pt-16 above it, pb-24 below.
  const below = figure.bottom + 64 - (centre + half);
  const above = centre - half - (figure.top - 96);
  return smoothstep(below / size.height, 0.01, 0.08) * smoothstep(above / size.height, 0.01, 0.08);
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
          <meshBasicMaterial color={environment.accent} transparent userData={{ opacity: environment.strength }} />
        </Boxes>
      )}
      {!mirrored && environment.rings?.map(([radius, z], index) => (
        <mesh key={radius} position={[0, SCREEN.y, z]}>
          <torusGeometry args={[radius, 0.022, 8, 120]} />
          <meshBasicMaterial color={environment.accent} transparent userData={{ opacity: environment.strength * (1 - index * 0.2) }} />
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
            <meshStandardMaterial color="#111a2b" roughness={0.6} metalness={0.1} transparent userData={{ opacity: 1 }} />
          </mesh>
          {texture && (
            // Unlit, without fog or tone mapping: the interface keeps its exact colours.
            <mesh>
              <planeGeometry args={[SCREEN.width, height]} />
              <meshBasicMaterial key={texture.uuid} map={texture} toneMapped={false} fog={false} transparent userData={{ opacity: mirrored ? 0.22 : 1 }} />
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
  const { side } = placement(station.stage, layout);
  const wide = layout.weave > 0;
  const [environment, beside] = useMemo(() => {
    const surroundings = environments[station.slug] ?? fallbackEnvironment;
    // Nothing stands behind the text.
    const clear = ({ position }: Box) => position[0] * side > -3.4;
    return [surroundings, { ...surroundings, boxes: surroundings.boxes.filter(clear) }];
  }, [station.slug, side]);
  const contents = { environment: wide && side ? beside : environment, texture: clip ?? texture, aspect: station.aspect };
  const { gl, scene, camera } = useThree();

  // Upload the picture and compile materials before the station is visible, so its first frame does not stall.
  useEffect(() => {
    if (texture) gl.initTexture(texture);
    void gl.compileAsync(scene, camera);
  }, [gl, scene, camera, texture]);

  useFrame(({ clock, size }) => {
    if (!group.current) return;
    let alpha = presence(positionRef.current, index);
    if (!wide && alpha > 0 && station.aspect) alpha *= clearOfText(imagesRef.current[index], station.aspect, layout, size);
    group.current.visible = alpha > 0.002;
    if (!group.current.visible) return;
    group.current.rotation.y = -side * (layout.weave ? 0.13 : 0) - (positionRef.current - index) * 0.35;
    group.current.traverse((object) => {
      if (object.name === "scan") object.position.x = Math.sin(clock.elapsedTime * 0.5) * 6.6;
      const material = (object as THREE.Mesh).material as THREE.Material | undefined;
      if (material) material.opacity = alpha * (material.userData.opacity ?? 1);
    });
  });

  return (
    <group ref={group} visible={false} position={[side * layout.weave, 0, -index * layout.spacing]}>
      <group renderOrder={2}><Contents {...contents} /></group>
      {/* Cream floors are matte: a dark reflection there would sit behind the text as a stain. */}
      {station.room !== "paper" && <group renderOrder={0} scale-y={-1}><Contents {...contents} mirrored /></group>}
    </group>
  );
}

function Rig({ stations, layout, targetRef, currentRef, wallRef, edgeRef, onStation }: {
  stations: ArchiveStation[];
  layout: Layout;
  targetRef: RefObject<number>;
  currentRef: RefObject<number>;
  wallRef: RefObject<THREE.MeshStandardMaterial | null>;
  edgeRef: RefObject<THREE.MeshBasicMaterial | null>;
  onStation: (index: number) => void;
}) {
  const floor = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const colors = useState(() =>
    stations.map(({ room = "navy" }) => {
      const { air, wall, edge, floor } = rooms[room as keyof typeof rooms];
      return { air: new THREE.Color(air), wall: new THREE.Color(wall), edge: new THREE.Color(edge), floor: new THREE.Color(floor) };
    }),
  )[0];
  const [air] = useState(() => new THREE.Color(rooms.navy.air));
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

  useFrame(({ camera, scene }, delta) => {
    const step = Math.min(delta, 0.05);
    const goal = targetRef.current;
    // After a jump through the index, arrive from nearby instead of racing past every project.
    if (Math.abs(goal - currentRef.current) > 1.5) currentRef.current = goal - Math.sign(goal - currentRef.current) * 0.6;
    currentRef.current = damp(currentRef.current, goal, 9, step);

    const from = clamp(Math.floor(currentRef.current), 0, stations.length - 1);
    const to = Math.min(from + 1, stations.length - 1);
    const mix = currentRef.current - from;
    const between = clamp(mix, 0, 1);
    const here = placement(stations[from].stage, layout);
    const next = placement(stations[to].stage, layout);
    const side = lerp(here.side, next.side, between);
    const y = lerp(here.y, next.y, between);
    onStation(clamp(Math.round(currentRef.current), 0, stations.length - 1));

    const lens = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const fit = Math.min(1, WIDEST / size.width);
    const distance = Math.max(
      SCREEN.width / 2 / (HALF * aspect * lerp(here.width, next.width, between) * fit),
      SCREEN.width / 1.6 / 2 / (HALF * lerp(here.height, next.height, between)),
    );
    camera.position.x = side * layout.weave + damp(camera.position.x - side * layout.weave, pointer.current.x * 0.22, 3, step);
    camera.position.y = damp(camera.position.y, SCREEN.y - pointer.current.y * 0.1, 3, step);
    camera.position.z = -currentRef.current * layout.spacing + distance;
    // Glance toward the next screen while crossing the hall, then straighten up.
    const crossing = Math.sin(between * Math.PI);
    camera.rotation.y = layout.weave ? crossing * (here.side - next.side) * 0.05 : 0;
    // Shift the picture, not the camera, so the screen sits beside the text without skewed verticals.
    lens.setViewOffset(size.width, size.height, -side * layout.x * fit * size.width, -y * size.height, size.width, size.height);

    if (floor.current) floor.current.position.z = camera.position.z - distance;
    if (light.current) {
      light.current.position.set(side * layout.weave, 4.6, -currentRef.current * layout.spacing + 1.5);
    }

    // The paint changes while the camera passes the doorway between two rooms.
    const paint = smoothstep(between, 0.45, 0.55);
    const [before, after] = [colors[from], colors[to]];
    air.lerpColors(before.air, after.air, paint);
    scene.background = air;
    scene.fog?.color.copy(air);
    wallRef.current?.color.lerpColors(before.wall, after.wall, paint);
    edgeRef.current?.color.lerpColors(before.edge, after.edge, paint);
    floor.current?.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      material?.color.lerpColors(before.floor, after.floor, paint);
    });
  }, -1);

  return (
    <>
      <pointLight ref={light} color="#fff4de" intensity={26} distance={13} />
      <group ref={floor} renderOrder={1}>
        <Floor shadows={false} flat={rooms.navy.floor} z={0} />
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

export default function ArchiveScene({ stations, positionRef, imagesRef, clipsRef, paused, onReadyChange }: Props) {
  const shape = useSceneShape();
  const layout = LAYOUT[shape];
  const currentRef = useRef(0);
  const wall = useRef<THREE.MeshStandardMaterial>(null);
  const edge = useRef<THREE.MeshBasicMaterial>(null);
  const [active, setActive] = useState(0);
  const [halls] = useState(() => ({
    near: buildHall(stations.length, LAYOUT.wide.spacing),
    far: buildHall(stations.length, LAYOUT.tall.spacing),
  }));
  const hall = shape === "tall" ? halls.far : halls.near;

  return (
    <SceneCanvas paused={paused} onReadyChange={onReadyChange} camera={{ fov: FOV, near: 1, far: 60, position: [0, SCREEN.y, 9], rotation: [0, 0, 0] }}>
      <fog attach="fog" args={[rooms.navy.air, shape === "tall" ? 16 : 8, shape === "tall" ? 44 : 30]} />
      <hemisphereLight args={["#e8e6df", "#6f7480", 1.1]} />
      <directionalLight position={[4, 8, 6]} intensity={1.4} color="#fff6e6" />
      <Rig stations={stations} layout={layout} targetRef={positionRef} currentRef={currentRef} wallRef={wall} edgeRef={edge} onStation={setActive} />

      <Boxes boxes={hall.frames}>
        <meshStandardMaterial ref={wall} color={rooms.navy.wall} roughness={0.85} />
      </Boxes>
      <Boxes boxes={hall.edges}>
        <meshBasicMaterial ref={edge} color={rooms.navy.edge} />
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
