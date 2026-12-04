import { sec } from './video';
import { S } from './script';

/** Prop animation windows (frames), all keyed to the script. */
const T = (n: number, off = 0) => sec(S(n, off));
export const EV = {
  holeRing: [T(2, 0.0), T(4, 0.0)] as const, // pulsing ring around the hole ("a tiny hole")
  badges: [T(5, 0.3), T(11, 3.6)] as const, // numbered 1/2 sprites over the two demos
  capFall: [T(7, 0.1), T(7, 1.7)] as const, // cap falls into the airway model
  lodged: T(7, 1.7),
  blocked: [T(8, 0.0), T(9, 0.2)] as const, // air piles up against the cap
  // after blocked[1]: only a thin stream passes through the hole
  pull: [T(10, 1.0), T(10, 1.9)] as const, // cap lifts off the pen
  arrows: [T(10, 1.2), T(11, 3.2)] as const, // air flows in through the hole
  dip: [T(10, 1.3), T(10, 2.0)] as const, // sealed-cap needle swings (ghost) while the real needle holds
  orbit: [T(12, 0.0), T(13, 0.2)] as const, // two icons orbit the hole
} as const;
