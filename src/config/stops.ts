import { compile, Stop, Pose } from '../lib/camera';
import { V3, sub, mul } from '../lib/vec';
import { sec } from './video';
import { S, SENT_END } from './script';
import { WORLD as W, at } from './world';

/**
 * Hold/flight choreography, keyed to the SCRIPT (sentence n starts at S(n)).
 * Rhythm copied from the reference: HOLD 1-4 s -> WHIP ~1 s -> HOLD, ending on the opening pose
 * so the video loops. POSES are starting values; tune in Studio with SHOW_DEBUG.
 * Flights run T(n,-0.85) -> T(n,+0.35): the camera is already moving when the next sentence begins.
 */
const P = (pos: V3, look: V3, fov = 30, roll = 0): Pose => ({ pos, look, fov, roll });
const T = (n: number, off = 0) => sec(S(n, off));
const IN = -0.85;
const OUT = 0.35;
const pullBack = (p: Pose, k: number): Pose => ({ ...p, pos: mul(sub(p.pos, mul(p.look, k)), 1 / (1 - k)) });

const capTop = at(W.cap, [0, W.capTopY, 0]);
const hero = P(at(capTop, [3.2, 2.6, 5.2]), at(capTop, [0, -0.3, 0]), 30);
const HERO_PUSH = 0.3;
const wide = P([0, 8.0, 15], [0, 2.8, -1], 40);
const END = sec(SENT_END[SENT_END.length - 1] + 0.8);

export const STOPS: Stop[] = [
  { id: 'hero-top', from: 0, to: T(2, IN), pose: hero, push: HERO_PUSH, orbitDeg: -4 },
  {
    id: 'hole-macro', from: T(2, OUT), to: T(4, -1.15), push: 0.22,
    pose: P(at(capTop, [0.7, 1.9, 1.4]), capTop, 16), flightIn: { ease: 'inOutSine' },
  },
  {
    id: 'ink-cartridge', from: T(4, OUT), to: T(5, IN), slide: [0, 0.5, 0],
    pose: P(at(W.rig, [2.2, 2.4, 3.8]), at(W.rig, [0, 2.4, 0]), 26),
    flightIn: { arc: 1.4, fovKick: 4, rollKickDeg: 2, lookLag: 0 },
  },
  { // short waypoint: the "two jobs" overview the camera passes through
    id: 'two-jobs', from: T(5, OUT), to: T(5, 0.6), pose: wide, flightIn: { arc: 1.2, fovKick: 3 },
  },
  {
    id: 'airway-wide', from: T(6, OUT), to: T(8, IN), push: 0.1,
    pose: P(at(W.airway, [3.5, 4.6, 8.2]), at(W.airway, [0, 3.8, 0]), 30),
    flightIn: { arc: 1.0, fovKick: 5, rollKickDeg: -2 },
  },
  {
    id: 'airway-block', from: T(8, OUT), to: T(9, IN),
    pose: P(at(W.airway, [2.0, 5.0, 4.4]), at(W.airway, [0, 4.4, 0]), 26),
    flightIn: { ease: 'inOutCubic' },
  },
  {
    id: 'airway-hole', from: T(9, OUT), to: T(10, -1.15), push: 0.1,
    pose: P(at(W.airway, [1.3, 6.0, 2.8]), at(W.airway, [0, 4.6, 0]), 22),
    flightIn: { ease: 'inOutSine' },
  },
  {
    id: 'pressure-pull', from: T(10, OUT), to: T(11, IN), push: 0.06,
    pose: P(at(W.rig, [3.4, 7.8, 7.2]), at(W.rig, [0, 7.4, 0]), 28),
    flightIn: { arc: 1.6, fovKick: 5, rollKickDeg: 2, lookLag: 0 },
  },
  {
    id: 'gauge', from: T(11, OUT), to: T(12, IN),
    pose: P(at(W.gauge, [0.6, 0.2, 4.2]), W.gauge, 24),
    flightIn: { ease: 'inOutCubic' },
  },
  {
    id: 'hole-orbit', from: T(12, OUT), to: T(13, -0.2), orbitDeg: 18,
    pose: P(at(capTop, [0.9, 2.0, 1.9]), capTop, 18),
    flightIn: { arc: 0.8, fovKick: 4 },
  },
  { id: 'wide-out', from: T(13, 0.7), to: T(14, -0.5), slide: [-1.5, 0, 0], pose: wide, flightIn: { arc: 1.0, fovKick: 3 } },
  {
    // ends exactly on hero-top's START pose => seamless loop back to "Look closely at the top..."
    id: 'loop-hero', from: T(14, 0.6), to: END, pose: pullBack(hero, HERO_PUSH), push: HERO_PUSH,
    flightIn: { ease: 'inOutSine' },
  },
];

export const TIMELINE = compile(STOPS);
