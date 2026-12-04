import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random, useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { ease, prog } from '../lib/ease';
import { PenCapMesh, CAP_H } from './PenCap';
import { labelTexture } from './textures';

const CAP_Y0 = 5.55; // cap base while it sits over the nib
const LIFT = 3.4;

const Gauge: React.FC<{ frame: number }> = ({ frame }) => {
  const dip = ease('inOutCubic', prog(frame, EV.dip[0], EV.dip[1], 'linear'));
  const real = 0.02 * Math.sin(frame * 0.31); // with the hole: needle stays ~0
  const ghost = -1.05 * dip; // sealed cap: needle swings negative (suction)
  const tHole = useMemo(() => labelTexture('WITH HOLE', C.air), []);
  const tSeal = useMemo(() => labelTexture('SEALED CAP', '#ff8f84'), []);
  return (
    <group position={W.gauge as unknown as [number, number, number]}>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[1.25, 1.25, 0.14, 48]} />
        <meshStandardMaterial color="#f1e8d2" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <torusGeometry args={[1.25, 0.1, 12, 56]} />
        <meshStandardMaterial color={C.brass} metalness={1} roughness={0.28} />
      </mesh>
      {Array.from({ length: 13 }, (_, i) => {
        const a = -1.9 + (i / 12) * 3.8;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.08]} rotation-z={-a}>
            <boxGeometry args={[0.04, i % 6 === 0 ? 0.28 : 0.16, 0.02]} />
            <meshBasicMaterial color="#2b1a0c" />
          </mesh>
        );
      })}
      <group position={[0, 0, 0.14]} rotation-z={ghost}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.07, 0.95, 0.02]} /><meshBasicMaterial color={C.block} transparent opacity={0.8} /></mesh>
      </group>
      <group position={[0, 0, 0.18]} rotation-z={real}>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.07, 1.05, 0.03]} /><meshStandardMaterial color={C.brass} metalness={1} roughness={0.3} /></mesh>
      </group>
      <mesh position={[0, 0, 0.2]}><sphereGeometry args={[0.1, 12, 12]} /><meshStandardMaterial color={C.brass} metalness={1} roughness={0.3} /></mesh>
      <mesh position={[-0.9, -1.75, 0.05]}><planeGeometry args={[1.7, 0.42]} /><meshBasicMaterial map={tHole} transparent /></mesh>
      <mesh position={[0.95, -1.75, 0.05]}><planeGeometry args={[1.7, 0.42]} /><meshBasicMaterial map={tSeal} transparent /></mesh>
    </group>
  );
};

/** Pen standing nib-up under a half-cut cap. Pull the cap and air streams in through the hole. */
export const PressureRig: React.FC = () => {
  const frame = useCurrentFrame();
  const lift = ease('inOutCubic', prog(frame, EV.pull[0], EV.pull[1], 'linear')) * LIFT;
  const capY = CAP_Y0 + lift;
  const capTop = capY + CAP_H;
  const geo = useMemo(() => new THREE.SphereGeometry(0.05, 8, 8), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.air }), []);
  const [a, b] = EV.arrows;
  const on = prog(frame, a, a + 12, 'outCubic') * (1 - prog(frame, b - 12, b, 'inOutSine'));
  const t = frame / 30;
  const flow = [];
  if (on > 0.01) {
    for (let i = 0; i < 28; i++) {
      const u = (i / 28 + t * 0.7) % 1;
      const y0 = capTop + 2.4;
      const y1 = capY + 0.9;
      const y = y0 - u * (y0 - y1);
      const r0 = 0.1 + random(`pr${i}`) * 0.8;
      const ang = random(`pa${i}`) * Math.PI * 2;
      const r = y > capTop ? r0 * Math.min(1, (y - capTop) / 1.4) : r0 * 0.28; // funnels into the hole
      flow.push(<mesh key={i} geometry={geo} material={mat} scale={on} position={[Math.cos(ang) * r, y, Math.sin(ang) * r]} />);
    }
  }
  return (
    <group>
      <group position={W.rig as unknown as [number, number, number]}>
        <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.2, 0.3, 2.2]} />
          <meshStandardMaterial color={C.mahoganyDark} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.05, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 5.5, 40]} />
          <meshPhysicalMaterial color="#eef3f5" transparent opacity={0.4} roughness={0.12} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 3.4, 24]} />
          <meshStandardMaterial color={C.inkBlue} roughness={0.35} />
        </mesh>
        <mesh position={[0, 6.4, 0]} castShadow>
          <coneGeometry args={[0.5, 1.2, 32]} />
          <meshStandardMaterial color={C.metal} metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 7.05, 0]}><sphereGeometry args={[0.06, 10, 10]} /><meshStandardMaterial color={C.inkBlue} /></mesh>
        <group position={[0, capY, 0]} rotation-z={lift * 0.04}>
          <PenCapMesh half />
        </group>
        <group>{flow}</group>
      </group>
      <Gauge frame={frame} />
    </group>
  );
};
