# Worker brief — long18_github_io-kab.19.1

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Other workers run at the same time: this wave (framing: `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel-slots.tsx`; project media: `src/plain/project/**`; docs drift: `docs/README.md`, docs/features/{stages,hud,i18n}) and another orchestrator's wave (`src/analytics/**`, `src/panels/consent/**`, `src/hud/**`, `src/plain/plain-layout.tsx`, `src/main.tsx`, `src/app.tsx`, `src/i18n/*.json` consent keys, `supabase/**`, `scripts/generate-event-allowlist.mjs`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).

## Bead

`long18_github_io-kab.19.1` — Subject framing from the DOM slot: setViewOffset, size-based distance, narrow band, eased

## Goal

Port: `/Users/long18/Desktop/Projects/Port/prototypes/layers/10-scene/scene.js` block "framing: put the subject where the outline is" (`narrowFrame`, `measure`, `applyFrame`, `MIN_NARROW_SIZE` 96, `GAP` 12, `FRAME_S` 0.45, fov 40 below 768px else 30, the `resize` and stage-change calls to `measure`), and `layers/10-scene/scene.css` `.scene__subject` with its `data-anchor` (right, left, low, full) and `data-size` rules including the narrow media query.

1. Pure maths in `src/engine/camera/framing.ts` (no DOM, no three): from rectangles (root, slot, headline, content blocks) and the viewport width, return the goal frame {cx, cy, size}; ease a frame toward its goal (`1 - exp(-dt / 0.45)`, instant when reduced motion); turn a frame into the view offset and the camera distance (`height / (size * tan(fov/2))`). Unit tests for each, using the prototype's numbers.
2. A small DOM reader under `src/engine/render/` (new sibling of `scene-director-camera.ts`) that reads those rectangles from elements marked with data attributes, on resize and on stage change only, never inside the frame loop. It creates nothing per frame.
3. `src/panels/stage-panel-slots.tsx` renders the subject outline element per stage with `data-anchor` and `data-size` as the prototype screens do (`/Users/long18/Desktop/Projects/Port/prototypes/screens/stage-*.html`), invisible, `aria-hidden`; its CSS goes in a new `src/styles/subject-slot.css` copying the `.scene__subject` rules. The panel marks its headline and content blocks with the data attributes the reader uses.
4. `scene-director-camera.ts`: apply `setViewOffset` and the distance along the active stage's existing path direction each frame from the eased frame; keep the stage camera paths for direction and motion. `scene-director.ts` must stay ≤ 200 lines.
5. Update `docs/features/camera/README.md`: describe framing, set Status honestly (it is not "Built" while authored paths, gyro and cover flights are missing), current Known gaps. Same for the framing line in `docs/features/rendering/README.md`.

Tests: framing maths above; a director test that a slot change re-measures and the frame eases over frames rather than jumping. `pnpm verify` passes. Check by eye: `http://localhost:5173/` is already running (do not start another server); Stage 0's hand must sit inside its outline at 1280×800 and 375×812.

## Owns

`src/engine/camera/**`, `src/engine/render/scene-director-camera.ts`, `src/engine/render/scene-director.ts`, new `src/engine/render/scene-director-*` or `subject-frame-*` files, `src/panels/stage-panel-slots.tsx`, `src/styles/subject-slot.css` (new) and its one import where stage-panels.css is imported, matching tests under `tests/engine/**` and `tests/panels/**`, `docs/features/camera/README.md`, `docs/features/rendering/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-kab.19.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
