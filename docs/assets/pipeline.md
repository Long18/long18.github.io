# Asset pipeline

Status: Planned

1. Author or obtain source files under `assets-src/` (not bundled).
2. Compress and convert (meshopt / KTX2 / suitable audio) with pinned scripts.
3. Place runtime files under `public/assets/`.
4. Record a row in [manifest.md](manifest.md) in the same change.
5. The loader reads a manifest; stages do not hardcode absolute CDN URLs for first-party art.

## Known gaps

- Scripts are not written yet.
