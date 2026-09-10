# Worker brief — long18_github_io-3fm.7

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- One other worker edits `src/i18n/` at the same time; ignore it.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/engine/README.md` §1–§3. Reuse the existing core modules; read their exports first: `src/engine/core/{scroll,timeline,gates,covers,quality,loading}`. Do not reimplement them.
- Time is injected; no `Date`, `performance`, timers or DOM. Files over 200 lines are split (e.g. `engine.ts`, `snapshot.ts`, `jump.ts`).

## Bead

`long18_github_io-3fm.7` — Core engine facade: intents in, snapshot out

## Goal

`createEngine({ segments, narrow, reducedMotion, loading })` in `src/engine/core/engine/`:

- **Intents:** `scrollBy(delta)`, `holdStart()`, `holdEnd()`, `next()`, `jumpTo(stageId)`, `setSound(on)`, `pause()`, `resume()`; plus `frameKept()` for the renderer and `step(dt)`.
- **step(dt):** no-op while paused. Scroll steps, scroll is clamped to the active segment's range (a gate cannot be scrolled past), timeline `setPosition`, gate visibility via `gateVisible`, hold steps, hand-over steps, timeline `update(dt)`, quality stepper samples `dt*1000`.
- **Stage end:** gate `hold` → hold completes → hand-over with `segment.cover ?? defaultCover(index)` → at swap move to the next segment's start and widen the clamp; `auto` → advance at its threshold; `click` → `next()` advances.
- **jumpTo:** phase `jumping`; hand-over; at swap replay `enter`, `scrub(1)`, `teardown` of every earlier segment, then land at the target's start. A jumped-to stage is identical to a scrolled-to one.
- **Snapshot:** exactly Port §2 fields: `{ phase, loadProgress, stageId, stageIndex, totalProgress, localProgress, gate: { shown, holdProgress, holding, cover } | null, handover: { cover, t, swapped } | null, hint, tier, soundOn, sceneTone }`. `phase`: `loading` while load percent < 100, `jumping` during a jump, `gate` when the active segment's kind is `gate`, else `running`. `hint`: `hold` when the gate is shown, `scroll` when running, else null. `sceneTone` from an optional `tone: 'dark'|'light'` you may add to `Segment` (additive change only; default dark). Frozen object; a new one only when a field changed; `getSnapshot()` and `subscribe(listener) → unsubscribe`.
- Export the intent names as a type `EngineIntent` for input and store beads.

## Tests

`tests/engine/core/engine.test.ts` with spy segments: scroll clamps at a hold gate; gate shows at 95%; full hold advances after the hand-over; reduced motion → cut; jump replays earlier segments in order and lands identical to scrolling; snapshot identity is stable when nothing changed; pause stops step.

## Owns

`src/engine/core/engine/**`, additive optional fields in `src/engine/core/timeline/` `Segment` type, `tests/engine/core/engine.test.ts`, `docs/features/engine/README.md` (status of built parts + Known gaps; add: hold resume-within-0.5 s is the gate ring's rule, not the hold timeline's).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-3fm.7.txt` (the orchestrator files it under docs/orchestration/reports/).

## Known gaps

- None recorded yet.
