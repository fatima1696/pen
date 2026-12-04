import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { prog } from '../lib/ease';
import { PenCapMesh } from './PenCap';

/** The star: an upright pen cap on the desk, closed end (and its tiny hole) facing up. */
export const HeroCap: React.FC = () => {
  const frame = useCurrentFrame();
  const [a, b] = EV.holeRing;
  const vis = prog(frame, a, a + 8, 'outCubic') * (1 - prog(frame, b - 10, b, 'inOutSine'));
  const pulse = 1 + 0.35 * Math.sin(frame * 0.22);
  return (
    <group position={W.cap as unknown as [number, number, number]}>
      <PenCapMesh clip />
      {vis > 0.01 ? (
        <mesh position={[0, W.capTopY + 0.012, 0]} rotation-x={Math.PI / 2} scale={pulse * vis}>
          <torusGeometry args={[0.13, 0.012, 8, 40]} />
          <meshBasicMaterial color={C.air} transparent opacity={0.9 * vis} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Desk dressing: a capless pen and a sheet of paper, so the macro shots have context. */
export const DeskProps: React.FC = () => (
  <group>
    <mesh position={[-1.0, 0.012, 5.8]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[9, 12]} />
      <meshStandardMaterial color={C.paper} roughness={0.9} />
    </mesh>
    <group position={W.lyingPen as unknown as [number, number, number]} rotation-y={0.35}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 9, 32]} />
        <meshPhysicalMaterial color={C.barrel} roughness={0.35} transmission={0} clearcoat={0.5} />
      </mesh>
      <mesh position={[4.9, 0, 0]} rotation-z={-Math.PI / 2} castShadow>
        <coneGeometry args={[0.5, 1.1, 32]} />
        <meshStandardMaterial color={C.metal} metalness={1} roughness={0.25} />
      </mesh>
    </group>
  </group>
);
