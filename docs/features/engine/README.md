# Engine

Status: In progress

Virtual scroll, timeline, segments, gates, quality, loading state, and the store snapshot. Pure core with no Three.js or React imports.

## 1. Scope

Settled during the milestone that builds this feature. Until then, follow `docs/foundation/architecture.md` and `docs/decisions.md`.

## 2. Source folders (planned)

Listed in `docs/foundation/project-structure.md`.

## Known gaps

- Initial quality tier from device signals exists in `src/engine/core/quality/quality-manager.ts`; frame-time tier stepping is not built.
- Scroll, timeline, segments, gates, loading state, and the store snapshot are not built.
