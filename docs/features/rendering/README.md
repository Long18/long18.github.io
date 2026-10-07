# Rendering

Status: Planned (renderer removed in the greenfield reset; the M1 canvas is a clear placeholder)

Three.js renderer, composer passes, materials and shaders.

## As built

| Piece | Status |
|---|---|
| `createRendererHost` (`renderer-host.ts`) | Built — WebGLRenderer, tier pixel-ratio caps, resize, context loss/restored, render scale |
| `pixelRatioFor` (`pixel-ratio.ts`) | Built — pure min(device, tier cap) × scale |
| Tier caps (`render-config.ts`) | Built — high 2, medium 1.75, low 1.5 |
| Scene director (`scene-director.ts`) | Built — one scene and camera, prebuilds stage views, pointer → active view, `mountFront` on pass chain, subject swap scales, ink/paper backdrop crossfade, DOM slot framing via `setViewOffset` + size-based distance (`subject-frame-read.ts`) |
| `readPalette` / `scene-director-config` | Built — token palette once per build; swap timings from stages spec §6 |
| Pass chain (`passes/pass-chain.ts`) | Built — 4× MSAA HalfFloat; scene → DoF (off on low) → frost (gate) → front → bloom → tone map → grade → cover |
| Grade pass (`passes/grade-pass.ts`, `shaders/grade.glsl.ts`) | Built — exposure, contrast, saturation, tint, ripple, rays, grain, vignette, paper; `GradeLook` eases 0.25 s (0.05 s on hold) |
| Frost / front passes (`frost-pass.ts`, `front-pass.ts`) | Built — gate frost (D43) driven by gate state (freeze ramp, trail, octagon melt); front scene slot with per-stage visibility; warm-up once |
| Cover pass (`passes/cover-pass.ts`) | Built — paper/shatter/tunnel; outgoing RT + `frameKept`; disabled for cut |
| Hold look feed (`scene-director-frame.ts`, `hold-grade-target.ts`) | Built — numeric `look` + gate cover (shatter ripple 0.4+0.6p); `GradeLook` from active view; camera zoom for shatter/tunnel |
| Handover render scale (`handover-render.ts`) | Built — 0.8× for non-cut covers; reduced motion forces cut at core |
| Context loss recovery (`context-recovery.ts`, `App`) | Built — pause render, `dataset.webgl=lost`, director dispose/rebuild on restore |
| GPU particles (`render/vfx/`) | Built — `spark`, `petal`, `dust`, `ember`; one instanced mesh per effect; stage CPU sparks/embers unchanged until a later wave |
| Clay / knit materials (`materials/clay-material.ts`, `knit-material.ts`) | Built — MeshPhysical params from prototype palette |
| Ink outline (`materials/ink-outline.ts`) | Built — inverted hull in ink |
| Contact shadow blob (`materials/contact-shadow.ts`) | Built — on every tier |
| Scene environment (`materials/scene-environment.ts`, director) | Built — RoomEnvironment PMREM + key light; blob not tied to tier |
| Real shadow map | Built — 2048 px on high tier only |
| Stage 2 pane glass (`shipped/subjects/pane-glass-*.ts`) | Built — bevel, rim, channel split, solid fallback |
| Other subject VFX shaders | Not built — shatter cells stay pass-chain approximations |

`App` builds stage segments with `viewFor`, prebuilds registered views in the scene director, and renders each frame through the director host.

Per decision **D27**, stage views no longer mount painted JPEG plates (`s1-*`, `s2-backdrop`, pane art, `s3-tunnel`, `clouds-atlas`); they call the existing paper, ink, and geometric backdrop subjects instead. Licensed glTF subjects (hand, knight, workshop hexagon) and the timeline town-map texture are unchanged.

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
- Stage views still use placeholder MeshStandard materials until a later wave swaps in clay, knit, outlines and blob shadows per subject.