# Report — long18_github_io-kd8.14 (timeline)

Status: Done

STATUS: pass
BEAD: long18_github_io-kd8.14
FILES: src/engine/stages/timeline/timeline-scrub.ts, src/engine/stages/timeline/subjects/years-subject.ts, docs/orchestration/reports/README.md (index row)
COMMANDS: node scripts/check-docs.mjs; vitest run (scratch check outside the repo, see notes); pnpm exec vitest run tests/engine/stages/beat-window.test.ts tests/architecture.test.ts; pnpm exec tsc --noEmit -p .; pnpm exec eslint --max-warnings 0 src/engine/stages/timeline
METRICS:
- typecheck: pass (no errors in src/engine/stages/timeline; there is a pre-existing error in src/plain/projects-index-page.tsx)
- lint: pass
- unit: pass (beat-window + architecture 6/6; scratch years check 2/2, failed 2/2 before the fix)
- verify: skipped (the brief says not to run it)
NOTES:
- Root cause: `buildYearsSubject` placed the year line at z = +41 (it used `map.z - 1` where Port `path.js` uses `-MAP_Z - 1`), so the line sat behind the camera and never showed. It now sits at z = -39, as in Port.
- `activeEntryIndex` stepped linearly. It now uses the shared `steppedIndex` (smoothstep over `entryFrom`..`entryTo`, then round), the same as Port `hv((p - from) / (to - from), 0, 1)`.
- Behaviour now matches Port: the year line for the entry being read pops in (0.18 s ease), swaps as scroll crosses each step, and hides from p ≥ 0.93.
- The scratch check (`buildYearsSubject` + `activeEntryIndex` at p = 0.1/0.5/0.9/0.95) was kept outside the repo because the prompt limited edits to the stage folder and vitest only collects `tests/**`.
- Not checked in a browser or with fidelity screenshots.
ASK: Should the scratch check be kept as `tests/engine/stages/timeline-years.test.ts`?

## Known gaps

- There is no committed unit test for the timeline years. The regression check lives only in the worker's temp folder.
- Years are painted in `system-ui`, not Port's `--font-display` token, and are not repainted after `document.fonts.ready`.
- `pnpm exec tsc` still fails in `src/plain/projects-index-page.tsx` (outside this bead).
- Not verified at 1440 / 500 against `story.html`.
