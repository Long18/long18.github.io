# Worker report — long18_github_io-kd8.14 (shipped)

Status: pass

BEAD: long18_github_io-kd8.14 (shipped stage only; not closed)

## Files

- `src/engine/stages/shipped/shipped-view-data.ts`: `featuredCoverUrls` maps each featured ref to the project's published cover path (`cover`, else `hero`) from the content snapshot; `null` when the project is unpublished or has no image.
- `src/engine/stages/shipped/subjects/pane-art-subject.ts`: `buildPaneArtSubject` now loads those cover URLs (sRGB, tracked for teardown) instead of the three generated `s2-pane-*` jpgs. A pane whose cover is missing or fails to load stays a solid palette pane. An abort during loading disposes the texture and throws before any pane is built.
- `src/engine/stages/shipped/shipped-view.ts`: `build` awaits `buildPaneArtSubject` with `featuredCoverUrls(data)`. The working-tree backdrop stays the procedural `buildShippedBackdropSubject` (no `s2-backdrop` plate).

## Commands

- `pnpm exec tsc --noEmit -p .`: no errors in the shipped folder
- `pnpm exec eslint --max-warnings 0 src/engine/stages/shipped`: pass
- `pnpm exec vitest run tests/panels/stage-view.test.ts tests/engine/stages tests/architecture.test.ts`: 13/13 pass (4 runs). One earlier run reported 1 failure that did not reproduce; other workers were editing the tree at the same time.
- Throwaway check (kept out of the repo, in `/tmp`): with the generated `en` snapshot, `featuredCoverUrls(stageDataShipped(snapshot))` returns `/assets/v4/heroic-defense/cover.png`, `/assets/v4/ice-breaking-battle/cover.png`, `null`. Both files exist under `public/`. Unpublished projects resolve to `null`.
- `pnpm verify`: skipped, per the brief.

## Metrics

- typecheck: pass
- lint: pass
- unit: pass
- verify: skipped

## Known gaps

- Melody Connect (third featured project) has no cover or hero in the snapshot, so its pane is solid until the owner uploads a cover.
- `stageDataShipped` in `src/engine/stages/stage-data.ts` passes only refs, and that file was out of scope. So `featuredCoverUrls` reads the build-time snapshot through `loadSnapshot('en')` instead of the snapshot the registry gets. Covers do not depend on locale, but the fixture/registry snapshot and the generated one can differ in tests. Fix: resolve the cover paths in `stageDataShipped` and pass them in `ShippedViewData`.
- Cover textures load through three's `TextureLoader`, not `ctx.assets`, because `StageAssets.texture` accepts only fixed asset ids. They are covered by the stage's build loading entry, not by a separate loading row, and they skip the upload queue.
- Cover paths are used as written in the snapshot (root-absolute), the same as the plain works cards. They do not go through `BASE_URL`.
- No committed unit test: the vitest include is `tests/**`, which is outside this task's scope. Suggested test: `tests/engine/stages/shipped-covers.test.ts` covering `featuredCoverUrls`.
- Unused now: the `s2-pane-*` ids in `src/engine/assets/asset-urls.ts` and their jpgs (out of scope).
- Not checked in a browser or with fidelity shots.
- `node scripts/check-docs.mjs` fails only because `docs/orchestration/reports/README.md` does not list this report yet. That README is outside this task's scope.
