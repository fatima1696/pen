import { V3 } from '../lib/vec';

/** 1 unit = 1 dm, miniature props on one mahogany desk. Stops are built from these anchors. */
export const WORLD = {
  cap: [0, 0, 0] as V3, // hero cap, upright, closed end (with the hole) up; height 4
  capTopY: 4.0,
  airway: [8.5, 0, -1.5] as V3, // acrylic airway model; tube axis = +y
  airwayCollarY: 3.0, // soft collar the cap wedges into (cap spans y 1.0..5.0 once lodged)
  airwayTop: 6.6,
  airwayBottom: 0.6,
  rig: [-8.5, 0, -1.5] as V3, // pen standing nib-up; cap covers the nib
  gauge: [-4.8, 2.8, 1.8] as V3, // pressure dial
  lyingPen: [-3.6, 0.5, 4.2] as V3,
} as const;
export const at = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
