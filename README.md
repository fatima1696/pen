# Why does a pen cap have a hole? (Remotion + @remotion/three)

Built with the `diorama-explainer-remotion` skill. 43.8 s, 720x1280 @ 30 fps (render `--scale=1.5` for 1080x1920). Loops seamlessly.

```
npm install
npm run validate   # camera continuity, loop seam, flight speeds, caption cues
npm run dev        # Studio. Set SHOW_DEBUG=true in src/Video.tsx while tuning camera poses
npm run still      # smoke-test headless WebGL
npm run render
```

## Re-timing to your voiceover (one place)
`src/config/script.ts` drives everything. Until you have a VO, sentence starts are estimated at 2.8 words/s
plus a 0.2 s gap. Record the narration, measure where each of the 14 sentences begins (seconds), and paste
them into `OVERRIDE_STARTS`. Captions, camera stops, prop animations and SFX all move with it.

## Story -> shots
| Lines | Shot |
|---|---|
| 1-3 | Hero cap on the desk, push in; macro on the hole with a pulsing ring |
| 4 | Whip to the pen rig: ink cartridge (the hole is "not for the ink") |
| 5 | "Two jobs": numbered badges 1 and 2 pop over the two demos |
| 6-9 | Job 1: acrylic airway model. Cap falls in, wedges in the collar, air piles up (red), then a thin stream passes through the hole and the cap interior |
| 10-11 | Job 2: pull the cap off the pen, air streams in through the hole; gauge: sealed cap (red ghost needle) swings, with-hole needle stays at 0 |
| 12 | Hole macro again, airway ring + dial icons orbit it |
| 13-14 | Pull back wide, then push in to the opening pose (loop) |

## Fact check (done before building)
- ISO 11540 requires pen caps that could be inhaled to be either too large to inhale or ventilated, with a
  minimum airflow of 8 L/min at a pressure drop of 1.33 kPa.
- Pressure equalization is real but secondary; the vent exists because of the safety standard.
- Soften line 14 if you like: the hole reduces risk and buys time, it does not make a swallowed cap safe.
  Choking is still an emergency.

## Known limits
Scene components are syntax-checked only (no three/Remotion installed in the build environment), so expect a
Studio tuning pass: light intensities, camera poses, particle density. Audio is not included: narration goes in
`public/audio/vo.mp3`, SFX filenames are in `src/config/sfx.ts`; set `ENABLE_AUDIO` in `src/Video.tsx`.
Pill colour and caption style are copied from the reference channel; change `C.pill` for your own brand.
