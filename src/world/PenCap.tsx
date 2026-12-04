import React, { useMemo } from 'react';
import * as THREE from 'three';
import { C } from '../config/palette';

export const CAP_H = 4.0;
export const CAP_R = 0.55;
export const HOLE_R = 0.07;

/** Shell cross-section (r, y): outer wall up, dome in to the hole rim, hole wall, inner dome, inner wall down. */
const profile = (): THREE.Vector2[] => {
  const pts: Array<[number, number]> = [[0.46, 0], [CAP_R, 0], [CAP_R, 3.6]];
  for (let k = 1; k <= 7; k++) {
    const a = (k / 7) * 1.45; // ends where the dome radius ~= hole radius
    pts.push([CAP_R * Math.cos(a), 3.6 + 0.4 * Math.sin(a)]);
  }
  pts.push([HOLE_R, 3.82], [0.2, 3.8], [0.34, 3.7], [0.46, 3.5], [0.46, 0]);
  return pts.map(([r, y]) => new THREE.Vector2(r, y));
};

/**
 * Hollow pen cap with a REAL through-hole in the closed top. `half` = cutaway: only the back (-z)
 * half-shell, so the camera (at +z) sees the interior air path from the hole to the open end.
 */
export const PenCapMesh: React.FC<{ half?: boolean; clip?: boolean }> = ({ half = false, clip = false }) => {
  const geo = useMemo(
    () => new THREE.LatheGeometry(profile(), 56, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2),
    [half],
  );
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial color={C.capBlue} roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      {!half ? (
        <mesh position={[0, 3.35, 0]} castShadow>
          <cylinderGeometry args={[CAP_R + 0.012, CAP_R + 0.012, 0.16, 40]} />
          <meshStandardMaterial color={C.barrel} roughness={0.4} />
        </mesh>
      ) : null}
      {clip ? (
        <mesh position={[CAP_R + 0.05, 2.9, 0]} castShadow>
          <boxGeometry args={[0.1, 1.9, 0.26]} />
          <meshStandardMaterial color={C.metal} metalness={1} roughness={0.25} />
        </mesh>
      ) : null}
    </group>
  );
};
