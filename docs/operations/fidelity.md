# Fidelity shots

Status: Draft

The owner reviews each ink stage against `docs/design/stages-redesign.md` §15 (Q1–Q12) at **1440×900** and **500×900**. `scripts/fidelity-shots.mjs` captures reference PNGs; acceptance is manual on those pairs plus the checklist below.

## Run order (after owner confirms tests)

1. `perl -e 'alarm 600; exec @ARGV' pnpm verify`
2. `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` — plain axe (`tests/e2e/a11y.spec.ts`) and experience smoke (`tests/e2e/experience-smoke.spec.ts`)
3. Experience smoke only (optional): `pnpm exec playwright test tests/e2e/experience-smoke.spec.ts`
4. `pnpm build` then `node scripts/fidelity-shots.mjs` (or one `stage-id`)

Outputs: `evidence/ink/review/<stage>-mid-<width>.png`, `<stage>-<width>.png`, and `explore-card-<width>.png`. `evidence/` is git-ignored.

## Capture script

```bash
pnpm build
node scripts/fidelity-shots.mjs [stage-id]
```

- Serves `dist/` on port 4179 unless `FIDELITY_URL` is set. Uses system Chrome with software WebGL flags.
- Waits for `.world-canvas[data-drawn="true"]` (first world frame).
- For each stage: ruler jump, wheel to **mid** and **end** local progress, screenshot both. Explore also opens a map pin card (`explore-card`).

Stage ids: `press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`.

## Manual checklist — Q1–Q12 by stage

Use the mid and end shots plus a short live pass (`/?experience`). Mark pass/fail per row.

| Rule | What to check | press-start | player | shipped | stack | timeline | explore |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Q1** First screenful: subject + first line at `t = 0`; enter hold until first line or 1 s | Loader closed; hero/trio + headline readable; no empty frame at stage entry | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Q2** Triggered text with timed arrival (0.8 s in, 0.3 s out) | Lines ease in on thresholds, not tied only to scroll speed | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| **Q3** Scroll drives camera/depth; overlapping windows | Camera moves with scroll; no single master S-curve across whole stage | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (pan/zoom) |
| **Q4** Pointer camera rig; fades last 15% before hold | Subtle parallax while scrolling; still on reduced/coarse pointer | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| **Q5** Scroll speed stirs secondary motion | Crowd/coins/road react to smoothed scroll speed | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| **Q6** Scroll feel (7.5% ease, clamp, ×0.7 &lt;768 px) | Ruler matches stage bounds; 500 px shot has no spill | all | all | all | all | all | all |
| **Q7** Holds 95%/90%; gate visuals | Yellow hold pill on segments that end in hold/auto | ✓ | — | ✓ | — | — | auto→explore |
| **Q8** Next set prebuilt during current stage | No hitch at transitions; loader lists real boot units | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Q9** Visual match only on Timeline→Explore cut | Timeline end frame lines up with Explore entry | — | — | — | — | ✓ | ✓ |
| **Q10** Safe zones at 1440 and 500 | No 3D subject or card under HUD/headline/panels | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Q11** One focal subject, centred, ≥⅓ free height | Dominant set object in frame centre | ✓ | ✓ | ✓ | ✓ | ✓ | map |
| **Q12** Explore CTA: inset map, pin card, guide | 10 px inset; card has title, facts, project link; guide points | — | — | — | — | — | ✓ |

**Explore list path:** toggle **List**, tile shows title and project link (smoke test); map pin card is the primary CTA (Q12).

## Owner review flow

1. Worker runs the script and lists files under `evidence/ink/review/`.
2. Owner compares 1440 and 500 pairs per stage (mid + end) against this table.
3. Stage bead closes after acceptance; gaps become new beads.

## Known gaps

- Mid shots are a single wheel position (~50% local progress), not a video of motion.
- Software WebGL in the script may differ slightly from owner Chrome; live check still matters on Q4–Q5.
- Admin and Marsipan are out of scope for these shots.