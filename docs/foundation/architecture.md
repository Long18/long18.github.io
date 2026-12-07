# Architecture

Status: Planned

Layers of the application, what each may import, and how data moves. Nothing here is built until M1–M2.

## 1. Layers

In words: input sends intents to the core. The core drives the stages (render, camera, audio) and publishes a read-only snapshot to a store. The interface reads the store and sends intents back to the core. Content is read from the build-time snapshot (and typed queries at build / in admin) and feeds the stages and the interface. The admin edits Supabase; it ships as a lazily loaded route.

| Layer | Owns | May import | Must not import |
|---|---|---|---|
| Core | Virtual scroll, timeline and segment progress, gates, quality tier, loading state; lives in `src/engine/core` (D59) | Nothing but TypeScript and its own modules | `three`, React, the DOM, Howler |
| Render | Renderer, passes, materials, camera, stage objects; the persistent world (sets, actors, camera rig) lives only in `packages/engine-world/src` (`@long18/engine-world`, D57) | Core (read only), `three` | React, the interface |
| Audio | Sound table and playback; lives in `src/engine/audio` (D59) | Core (read only), Howler | React |
| Input | Wheel, touch, pointer, keys → intents | Core | `three`, React |
| Store | Observable snapshot of core state for the interface | Core | `three` |
| Interface (HUD) | Controls, panels, overlays, plain mode | Store, content | `three`, engine internals |
| Content | Typed schemas, snapshot loaders, admin queries | Supabase client, zod | Engine, interface |
| Admin | Editing content | Refine, content | Engine |

## 2. Rules

1. **One number drives the experience.** Input changes a scroll target in the core. Everything else derives from the eased position.
2. **The core decides; the others draw.** Gate open, active stage, and local progress are core facts. A view never computes them.
3. **Intents go in, snapshots come out.** The interface sends intents such as `nextStage`, `jumpTo(stage)`, `holdStart`, `holdEnd`, `setSound(on)`, `setLocale`. It reads one snapshot object. It never calls the renderer.
4. **A segment is self-contained.** Length plus `enter`, `scrub`, `update`, `teardown`. A jump replays earlier segments; it does not teleport.
5. **Content is data.** Stages declare what they show; text and links come from the content layer in both modes.
6. **Boundaries are enforced by lint** (`no-restricted-imports` per folder) and by an architecture test that fails if `core/` imports anything outside itself.
7. **`three` is imported only under `packages/engine-world/src`.** `tests/architecture.test.ts` fails on a `three` import anywhere else in `src/` or `packages/`, and on any file under the removed `src/engine/world/` (D57).

## 3. Why the core is pure

The timeline, gates and quality manager stay testable in Node in milliseconds, and view code cannot quietly own rules. The store lets the interface be React and also run without the engine (plain mode).

## 4. Two modes, one content source

| Mode | When | What renders |
|---|---|---|
| Experience | WebGL available, motion allowed, visitor did not opt out | Canvas plus interface |
| Plain | No WebGL, reduced motion, a crawler, or by choice | Ordinary scrolling HTML with the same content |

## Known gaps

- Exact snapshot shape and intent list settle in M2.
- How a stage receives content (injected at `enter` vs read from content) settles in M2.
