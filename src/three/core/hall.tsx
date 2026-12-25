"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";

export type Box = { position: [number, number, number]; scale: [number, number, number] };

export type Door = { width: number; height: number; post: number; depth: number };

export function doorway({ width, height, post, depth }: Door, z: number): Box[] {
  return [
    { position: [-width / 2, height / 2, z], scale: [post, height, depth] },
    { position: [width / 2, height / 2, z], scale: [post, height, depth] },
    { position: [0, height, z], scale: [width + post, post, depth] },
  ];
}

/** Light strips along the inside front edge of a doorway. */
export function doorwayEdge({ width, height, post, depth }: Door, z: number): Box[] {
  const x = width / 2 - post / 2;
  const front = z + depth / 2;
  return [
    { position: [-x, height / 2, front], scale: [0.018, height, 0.018] },
    { position: [x, height / 2, front], scale: [0.018, height, 0.018] },
    { position: [0, height - post / 2, front], scale: [width - post, 0.018, 0.018] },
  ];
}

/** The floor reflection is the same geometry upside down beneath a translucent floor. */
export const withReflection = (boxes: Box[]): Box[] => [
  ...boxes,
  ...boxes.map(({ position: [x, y, z], scale }): Box => ({ position: [x, -y, z], scale })),
];

export function Boxes({ boxes, shadows, children }: { boxes: Box[]; shadows?: boolean; children: ReactNode }) {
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

/** Fades to nothing at its edges, so no hall has a visible horizon line. */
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

/** `flat` paints it one exact colour, without lighting. */
export function Floor({ shadows, flat, z = -4 }: { shadows: boolean; flat?: string; z?: number }) {
  return (
    <mesh geometry={floorGeometry} dispose={null} rotation-x={-Math.PI / 2} position={[0, 0, z]} receiveShadow={shadows}>
      {flat ? (
        <meshBasicMaterial vertexColors color={flat} toneMapped={false} transparent opacity={0.88} />
      ) : (
        <meshStandardMaterial vertexColors color="#0c1424" roughness={0.75} transparent opacity={0.84} />
      )}
    </mesh>
  );
}
