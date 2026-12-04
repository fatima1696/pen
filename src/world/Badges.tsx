import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W, at } from '../config/world';
import { EV } from '../config/events';
import { ease, prog } from '../lib/ease';
import { badgeTexture } from './textures';

/** Numbered sprites (always face the camera): 1 = airway job, 2 = pressure job. */
export const NumberBadges: React.FC = () => {
  const frame = useCurrentFrame();
  const t1 = useMemo(() => badgeTexture('1'), []);
  const t2 = useMemo(() => badgeTexture('2'), []);
  const [a, b] = EV.badges;
  const pop = (delay: number) => ease('outBack', prog(frame, a + delay, a + delay + 10, 'linear')) * (1 - prog(frame, b - 10, b, 'inOutSine'));
  const s1 = 1.5 * pop(0);
  const s2 = 1.5 * pop(10);
  if (frame < a || frame > b) return null;
  return (
    <group>
      <sprite position={at(W.airway, [-2.6, 6.2, 0.6]) as unknown as [number, number, number]} scale={[s1, s1, 1]}>
        <spriteMaterial map={t1} transparent depthTest={false} />
      </sprite>
      <sprite position={at(W.rig, [-2.2, 6.8, 0.6]) as unknown as [number, number, number]} scale={[s2, s2, 1]}>
        <spriteMaterial map={t2} transparent depthTest={false} />
      </sprite>
    </group>
  );
};

/** "Two jobs, one tiny hole": an airway ring and a mini dial orbit the hole. */
export const OrbitIcons: React.FC = () => {
  const frame = useCurrentFrame();
  const [a, b] = EV.orbit;
  if (frame < a || frame > b) return null;
  const vis = ease('outBack', prog(frame, a, a + 12, 'linear')) * (1 - prog(frame, b - 10, b, 'inOutSine'));
  const ang = (frame - a) * 0.07;
  const R = 1.15;
  const y = W.capTopY + 0.45;
  return (
    <group position={[0, y, 0]} scale={vis}>
      <group position={[Math.cos(ang) * R, 0, Math.sin(ang) * R]}>
        <mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.22, 0.07, 12, 32]} /><meshStandardMaterial color={C.airway} roughness={0.5} /></mesh>
        <mesh><sphereGeometry args={[0.07, 10, 10]} /><meshBasicMaterial color={C.air} /></mesh>
      </group>
      <group position={[Math.cos(ang + Math.PI) * R, 0, Math.sin(ang + Math.PI) * R]}>
        <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.26, 0.26, 0.05, 28]} /><meshStandardMaterial color="#f1e8d2" /></mesh>
        <mesh position={[0, 0.04, 0.06]} rotation-x={Math.PI / 2} rotation-z={0.4}><boxGeometry args={[0.03, 0.2, 0.02]} /><meshBasicMaterial color={C.brass} /></mesh>
        <mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.26, 0.03, 8, 28]} /><meshStandardMaterial color={C.brass} metalness={1} roughness={0.3} /></mesh>
      </group>
    </group>
  );
};
