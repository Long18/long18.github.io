# Rendering

Status: Retired (D33: the three.js renderer, passes, materials and shaders are removed)

Stages no longer render through WebGL. Per decision **D33** in `docs/decisions.md`, each stage is a React component in a DOM section whose look is driven by CSS variables; see `docs/features/stages/README.md`. `src/engine/render/**`, `src/engine/camera/**`, `src/engine/assets/**`, `public/models/**` and the old `public/art` plates are deleted, and `three` is no longer used for stages (D34 keeps it only for the actors layer, `docs/features/actors/README.md`).

## 1. Scope

None. This document stays as a pointer for older links and decisions (D2, D24, D27) that name the renderer.

## Known gaps

- Older orchestration briefs and reports under `docs/orchestration/` still describe the WebGL renderer; they are history, not the current build.
