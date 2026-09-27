# Rendering

Status: In progress

Three.js renderer, composer passes, materials and shaders.

## As built

| Piece | Status |
|---|---|
| `createRendererHost` (`renderer-host.ts`) | Built — WebGLRenderer, tier pixel-ratio caps, resize, context loss/restored, render scale |
| `pixelRatioFor` (`pixel-ratio.ts`) | Built — pure min(device, tier cap) × scale |
| Tier caps (`render-config.ts`) | Built — high 2, medium 1.75, low 1.5 |
| Scene director (`scene-director.ts`) | Built — one scene and camera, prebuilds stage views, subject swap scales, ink/paper backdrop crossfade |
| `readPalette` / `scene-director-config` | Built — token palette once per build; swap timings from stages spec §6 |
| Pass chain (`passes/pass-chain.ts`) | Built — RenderPass → grade → cover → OutputPass; resizes with host |
| Grade pass (`passes/grade-pass.ts`, `shaders/grade.glsl.ts`) | Built — exposure, contrast, tint, vignette, grain, paper; eases 0.25 s (0.05 s on hold) |
| Cover pass (`passes/cover-pass.ts`) | Built — paper/shatter/tunnel; outgoing RT + `frameKept`; disabled for cut |
| Hold look feed (`scene-director-frame.ts`, `hold-grade-target.ts`) | Built — gate cover defaults + view `look`; camera zoom for shatter/tunnel |
| Handover render scale (`handover-render.ts`) | Built — 0.8× for non-cut covers; reduced motion forces cut at core |
| Context loss recovery (`context-recovery.ts`, `App`) | Built — pause render, `dataset.webgl=lost`, director dispose/rebuild on restore |
| Materials / shaders (subjects) | Not built |
| Ink outlines, shadows by tier | Not built |

`App` builds stage segments with `viewFor`, prebuilds registered views in the scene director, and renders each frame through the director host.

## 1. Scope

Settled during the milestone that builds this feature. Until then, follow `docs/foundation/architecture.md` and `docs/decisions.md`.

## 2. Source folders (planned)

Listed in `docs/foundation/project-structure.md`.

- Do not restore a shared element's attributes on detach without counting live attaches: React StrictMode runs the setup effect twice, and the cancelled run's detach wiped the canvas `tabIndex` and label set by the live one (`src/engine/render/attach-subject-touch.ts`).
- Do not rebuild a bare scene director after context loss: the runtime slot (touch, quality follow, place-scroll dispatch) is only wired by `buildAndWireSceneDirector` / `rebuildSceneDirector`, so `renderSceneFrame` silently skips those hooks.
- Do not install a director after `build()` when teardown already ran: if `isAlive` returns false, the fresh director must be disposed or GPU objects and pointer listeners leak.
- Do not leave context recovery paused after a failed rebuild: catch the error, clear `dataset.webgl`, and fall back to plain mode or the user stays stuck on a dead canvas.
- Do not call `viewFor` after the first `await` in scene startup: StrictMode's second effect resets the view cache while the first build is still in flight, so pre-resolve views in `prepareSceneRuntimeContent` and pass `stageViews` into the director.

## Known gaps

- GPU re-upload after context restore relies on director rebuild; subject textures may need explicit reload when subject assets land.
- Shatter cells and tunnel rings are shader approximations; not tuned on device GPUs.
- Subject materials and ink outlines are not built yet.