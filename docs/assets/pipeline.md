# Asset pipeline

Status: In progress (stage art ships from `public/art/dontlookup/` (D33); legacy project media stays under `public/assets/`)

1. Source or generate assets in the Port research workspace (`prototypes/shared/{art,models,fonts}`) or record owner media under `public/assets/`.
2. Stages carry no 3D models (D33). Stage images go under `public/art/` as plain files with a manifest row.
3. Copy or rebuild into the matching v4 `public/` path; add a row in [manifest.md](manifest.md) with licence and source in the same change.
4. Stage code references images under `import.meta.env.BASE_URL`; do not hardcode absolute CDN URLs for first-party art.

## Known gaps

- v4 does not yet pin its own `scripts/build-models.mjs` / `scripts/build-art.mjs`; copies are taken from Port when assets change.
- `assets-src/` and KTX2 conversion are not wired.
