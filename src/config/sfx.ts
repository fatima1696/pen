import { WHIPS } from './whips';
import { EV } from './events';

/** SUGGESTED SFX (nothing measured for a new script). Files go in public/audio/sfx/. */
export type SfxCue = { t: number; file: string; vol: number; lead?: number; loopUntil?: number };
const f = (frames: number) => frames / 30;
export const SFX: SfxCue[] = [
  ...WHIPS.map((w, i): SfxCue => ({ t: w.peak, file: `whoosh-${(i % 3) + 1}.wav`, vol: Math.min(1, 0.35 + w.peakSpeed / 200), lead: 0.3 })),
  { t: f(EV.badges[0]), file: 'pop.wav', vol: 0.5 },
  { t: f(EV.lodged), file: 'thunk.wav', vol: 0.7 },
  { t: f(EV.blocked[0]), file: 'air-pile.wav', vol: 0.4, loopUntil: f(EV.blocked[1]) },
  { t: f(EV.blocked[1]), file: 'air-hiss-thin.wav', vol: 0.35, loopUntil: f(EV.blocked[1]) + 3.2 },
  { t: f(EV.pull[0]), file: 'cap-pop.wav', vol: 0.8 },
  { t: f(EV.arrows[0]), file: 'air-in.wav', vol: 0.4, loopUntil: f(EV.arrows[1]) },
  { t: f(EV.dip[0]), file: 'gauge-swing.wav', vol: 0.4 },
  { t: f(EV.orbit[0]), file: 'rise-chime.wav', vol: 0.4 },
];
