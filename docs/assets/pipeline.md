# Asset pipeline

Status: In progress (stage models and art ship from `public/models` and `public/art`; legacy project media stays under `public/assets/`)

1. Source or generate assets in the Port research workspace (`prototypes/shared/{art,models,fonts}`) or record owner media under `public/assets/`.
2. For new 3D assets, run Port's `scripts/build-models.mjs` (meshopt GLB) or `scripts/build-art.mjs` (encoded `.art.js` for file:// prototypes). v4 stores runtime **binary** GLBs and images directly under `public/models/` and `public/art/` (no `.glb.js` / `.art.js` wrappers).
3. Copy or rebuild into the matching v4 `public/` path; add a row in [manifest.md](manifest.md) with licence and source in the same change.
4. Stage code loads logical ids via `src/engine/assets/asset-urls.ts` (`loadModel` / `loadTexture`); do not hardcode absolute CDN URLs for first-party art.

## Known gaps

- v4 does not yet pin its own `scripts/build-models.mjs` / `scripts/build-art.mjs`; copies are taken from Port when assets change.
- `assets-src/` and KTX2 conversion are not wired.
