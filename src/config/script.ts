/**
 * THE SCRIPT = THE TIMELINE. Edit sentences/cues here; everything else (captions, camera stops,
 * prop events, SFX) is keyed to SENT_START, so re-timing to a real voiceover is a one-place change:
 * measure each sentence's start in your VO and paste them into OVERRIDE_STARTS (seconds).
 * Until then, starts are estimated from the reference pace (2.8 words/s) plus a short gap.
 * Cue DSL: "/" = line break, [..] = teal pill.
 */
export const WPS = 2.8;
export const GAP = 0.2;
export const OVERRIDE_STARTS: number[] | null = null;

export const SENTENCES: ReadonlyArray<{ cues: ReadonlyArray<string> }> = [
  { cues: ['Look closely / at the top', 'of a [pen cap].'] },
  { cues: ['There is / [a tiny hole].'] },
  { cues: ['Most people / never notice it.'] },
  { cues: ['It was not made / for [the ink].'] },
  { cues: ['It has / [two jobs].'] },
  { cues: ['First, pen caps / are small and light.'] },
  { cues: ['Sometimes they get / [breathed in] by accident.'] },
  { cues: ['A stuck cap / can [block the airway].'] },
  { cues: ['The hole keeps / [a thin path open]', 'for air to pass.'] },
  { cues: ['Second, when you / pull the cap off,', 'air flows in / through [the hole].'] },
  { cues: ['This keeps / [the pressure even],', 'so nothing tugs / at the ink.'] },
  { cues: ['[Two jobs,] / [one tiny hole.]'] },
  { cues: ['Next time / you open a pen,', 'look for it.'] },
  { cues: ['It is a small detail,', 'and it was designed / to [keep you safe].'] },
];

export const wordsIn = (s: string): number => s.replace(/[\[\]\/]/g, ' ').trim().split(/\s+/).filter((t) => /[A-Za-z0-9]/.test(t)).length;
const sentWords = SENTENCES.map((s) => s.cues.reduce((n, c) => n + wordsIn(c), 0));

const auto: number[] = [];
{
  let t = 0;
  for (const w of sentWords) {
    auto.push(t);
    t += w / WPS + GAP;
  }
}
export const SENT_START: number[] = OVERRIDE_STARTS ?? auto;
export const SENT_END: number[] = SENT_START.map((s, i) =>
  i + 1 < SENT_START.length ? SENT_START[i + 1] - GAP : s + sentWords[i] / WPS,
);

/** seconds -> time at sentence n (1-based) plus an offset */
export const S = (n: number, off = 0): number => SENT_START[n - 1] + off;

export const RAW_CUES: Array<readonly [number, string]> = (() => {
  const out: Array<readonly [number, string]> = [];
  SENTENCES.forEach((s, i) => {
    const dur = SENT_END[i] - SENT_START[i];
    let before = 0;
    for (const c of s.cues) {
      out.push([SENT_START[i] + (before / sentWords[i]) * dur, c] as const);
      before += wordsIn(c);
    }
  });
  return out;
})();
