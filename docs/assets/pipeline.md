# Asset pipeline

Status: In progress (stage art ships from `public/art/dontlookup/` (D33); legacy project media served from Supabase `portfolio/v4/`)

1. Source or generate assets in the Port research workspace (`prototypes/shared/{art,models,fonts}`) or record owner media under `public/assets/` (gitignored).
2. Stages carry no 3D models (D33). Stage images go under `public/art/` as plain files with a manifest row.
3. Copy or rebuild into the matching v4 `public/` path; add a row in [manifest.md](manifest.md) with licence and source in the same change.
4. Stage code references images under `import.meta.env.BASE_URL`; do not hardcode absolute CDN URLs for first-party art.
5. **Canonical media lives in Supabase Storage `portfolio/v4/<slug>/`** (images, videos). Upload with `scripts/upload-v4-media.mjs` (images) and `scripts/upload-v4-videos.mjs` (videos). Local `public/assets/` is gitignored — do not commit large files.
6. Archived Unity WebGL games: the pages stay in `public/Games/<name>/index.html` (a `window.GAME` config on the shared `public/Games/shell.js`, `build-cache.js` and `shell.css`), their `Build/` and `StreamingAssets/` files live in the Storage `media` bucket under `portfolio/games/<name>/` and the config's `build` points there. The local `Games/` folder is gitignored; upload it with `scripts/upload-games-to-storage.mjs`, which sends every game present in that folder. Do not commit `Build/` folders: the repository grew by 40 MB for four games.
7. APK/ZIP downloads: stored in Supabase `portfolio/apk/` and `portfolio/zip/`, uploaded via `scripts/upload-assets-to-storage.mjs`. Local `public/assets/apk/` and `public/assets/zip/` are gitignored.
8. README screenshots live in `.github/media/` as JPEG (1200 px hero, 720 px thumbnails), converted from `node scripts/fidelity-shots.mjs` output. Retake them when a stage changes its look.

## Known gaps

- v4 does not yet pin its own `scripts/build-models.mjs` / `scripts/build-art.mjs`; copies are taken from Port when assets change.
- `assets-src/` and KTX2 conversion are not wired.
- Video compression pipeline not automated (CryptoQuest 79 MB → 35.9 MB manual).
