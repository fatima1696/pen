import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random, useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { ease, prog } from '../lib/ease';
import { PenCapMesh, CAP_H } from './PenCap';

const N = 72;
const LODGED_Y = W.airwayCollarY - CAP_H / 2; // cap spans y 1.0..5.0 once wedged in the collar
const CAP_TOP = LODGED_Y + CAP_H;
const TOP = 6.4;
const BOT = 0.7;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Deterministic air stream. mode: free -> piles against the cap -> thin stream through the hole. */
const AirStream: React.FC<{ frame: number }> = ({ frame }) => {
  const airMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.air }), []);
  const blockMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.block }), []);
  const geo = useMemo(() => new THREE.SphereGeometry(0.06, 8, 8), []);
  const t = frame / 30;
  const lodged = frame >= EV.lodged;
  const blocked = frame >= EV.blocked[0] && frame < EV.blocked[1];
  const hole = frame >= EV.blocked[1];
  const dots = [];
  for (let i = 0; i < N; i++) {
    const r0 = 0.2 + random(`ar${i}`) * 1.2;
    const ang = random(`aa${i}`) * Math.PI * 2;
    const u = (i / N + t * 0.32) % 1;
    let y = TOP - u * (TOP - BOT);
    let r = r0;
    let red = false;
    if (!lodged || (!blocked && !hole)) {
      // open airway: air funnels through the collar opening
      r = r0 * (1 - 0.7 * Math.exp(-(((y - W.airwayCollarY) / 1.1) ** 2)));
    } else if (hole && i % 4 === 0) {
      // ~25% make it through the hole: converge to the axis above, travel inside the cap, spread below
      r = y > CAP_TOP ? r0 * smooth(Math.min(1, (y - CAP_TOP) / 1.6)) : y > LODGED_Y ? 0.0 : r0 * 0.5 * smooth(Math.min(1, (LODGED_Y - y) / 0.6));
    } else {
      // everyone else piles up against the closed top of the cap
      const rest = CAP_TOP + 0.12 + (i % 9) * 0.075;
      if (y < rest) {
        y = rest + 0.04 * Math.sin(t * 6 + i);
        red = blocked || hole;
      }
    }
    dots.push(
      <mesh key={i} geometry={geo} material={red ? blockMat : airMat} position={[Math.cos(ang) * r, y, Math.sin(ang) * r]} />,
    );
  }
  const thin = prog(frame, EV.blocked[1], EV.blocked[1] + 20, 'outCubic');
  return (
    <group>
      {dots}
      {hole ? (
        <mesh position={[0, (CAP_TOP + BOT) / 2 - 0.2, 0]} scale={[1, thin, 1]}>
          <cylinderGeometry args={[0.03, 0.03, CAP_TOP - BOT + 0.4, 8]} />
          <meshBasicMaterial color={C.air} transparent opacity={0.55} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Acrylic airway model: translucent tube, soft collar, and a half-cut cap that falls in and wedges. */
export const AirwayModel: React.FC = () => {
  const frame = useCurrentFrame();
  const collar = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 1.68, 0, Math.PI * 2, false);
    const h = new THREE.Path();
    h.absarc(0, 0, 0.56, 0, Math.PI * 2, true);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 48 });
  }, []);
  const fall = ease('outCubic', prog(frame, EV.capFall[0], EV.capFall[1], 'linear') ** 0.65);
  const hovering = frame < EV.capFall[0];
  const bob = hovering ? 0.12 * Math.sin(frame * 0.08) : 0;
  const capY = LODGED_Y + (1 - fall) * 7.2 + bob;
  const tilt = (1 - fall) * (0.5 + 0.2 * Math.sin(frame * 0.1));
  return (
    <group position={W.airway as unknown as [number, number, number]}>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.7, 2.9, 0.4, 48]} />
        <meshStandardMaterial color={C.mahoganyDark} roughness={0.35} />
      </mesh>
      <mesh position={[0, (W.airwayTop + W.airwayBottom) / 2, 0]}>
        <cylinderGeometry args={[1.7, 1.7, W.airwayTop - W.airwayBottom, 56, 1, true]} />
        <meshPhysicalMaterial color="#dff3f2" transparent opacity={0.14} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, (W.airwayTop + W.airwayBottom) / 2, 0]}>
        <cylinderGeometry args={[1.62, 1.62, W.airwayTop - W.airwayBottom, 56, 1, true]} />
        <meshStandardMaterial color={C.airway} transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[W.airwayTop, W.airwayBottom].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.7, 0.06, 10, 56]} />
          <meshStandardMaterial color={C.brass} metalness={1} roughness={0.3} />
        </mesh>
      ))}
      <mesh geometry={collar} position={[0, W.airwayCollarY - 0.25, 0]} rotation-x={-Math.PI / 2} castShadow>
        <meshStandardMaterial color={C.collar} roughness={0.7} />
      </mesh>
      <group position={[0, capY, 0]} rotation={[0, 0, tilt]}>
        <PenCapMesh half />
      </group>
      <AirStream frame={frame} />
    </group>
  );
};
