# Asset manifest

Status: In progress (stage loader ids audited against Port 2026-11-22; binaries present under `public/art` and `public/models`)

Every file under `public/assets/` that ships with v4 is listed here with its licence and use. An asset without a row must not ship.

| Asset | Path | Licence | Use |
|---|---|---|---|
| Baloo 2 Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-baloo-2.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-baloo-2.txt` | Subsets: latin, latin-ext, vietnamese. `--font-display` in `src/styles/tokens.css`; headings and display type |
| Nunito Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-nunito.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-nunito.txt` | Subsets: latin, latin-ext, vietnamese. `--font-ui`, `--font-label` in `src/styles/tokens.css`; body, HUD and UI text |
| Godot XR Tools right hand with nails and its normal map | `public/models/godot-xr-hand.glb`; licence `public/models/LICENSE-godot-xr-tools-hands.txt` | Miodrag Sejic for `github.com/GodotVR/godot-xr-tools` (mesh made with MakeHuman), via Port `prototypes/shared/models` | CC0 1.0; credit not required | Stage 0 hand and Stage 1's two hands |
| KayKit Knight (Adventurers pack) | `public/models/kaykit-knight.glb`; licence `public/models/LICENSE-kaykit.txt` | Kay Lousberg, `github.com/KayKit-Game-Assets`, via Port | CC0 1.0; credit not required | Stage 1 player |
| KayKit Medieval Hexagon pieces (fifteen, merged) | `public/models/kaykit-hexagon.glb`; licence `public/models/LICENSE-kaykit.txt` | As above | CC0 1.0; credit not required | Stage 1's grass tile, Stage 3's forge |
| Generated placeholder art: Stage 1 sky and three hill layers, Stage 2 backdrop and three game-screen panes, Stage 3 tunnel, cloud atlas, town map | `public/art/*.jpg`, `public/art/*.png` | Made for Port with an AI image tool on 2026-11-22 from written descriptions in the token palette (Port `prototypes/shared/art/README.md`) | The owner's; nothing comes from the reference site | Stage scenes until v4's own art (D24) |
| Owner's mark (favicon) | `public/favicon.ico`, `public/assets/logo.ico`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png` | Owner's own mark | Favicon, PWA manifest icons, apple-touch-icon, Open Graph image source, HUD dock mark, admin top bar mark |
| Rune interface icons | npm package `runeicons-react@0.1.1` (Apache 2.0) | Apache License 2.0 — [runeicons-react](https://www.npmjs.com/package/runeicons-react) | HUD and panel controls via named imports (D26); tree-shaken per icon |
| Legacy project game stills and posters | `public/assets/images/game/*` | Owner's own work (earlier portfolio) | Project page media (covers, heroes, galleries) |
| Legacy project screen recordings | `public/assets/videos/*.mp4`, `public/assets/videos/*.jpg` | Owner's own work (earlier portfolio) | Project page media (looping gameplay clips with poster frames) |
| Legacy Android app screenshots | `public/assets/images/application/ffats/*.png`, `public/assets/images/application/fn_home.png`, `public/assets/images/application/fn_recent.png`, `public/assets/images/application/icon_application.png` | Owner's own work (earlier portfolio) | Project page media for FFATS and Fitness Scheduler |

## Not shipped (Port only)

| Asset | Port file | Licence | Notes |
|---|---|---|---|
| KayKit Skeleton Minion | `prototypes/shared/models/kaykit-skeleton-minion.glb.js` | CC0 1.0 (KayKit) | No v4 stage or loader id references it; intentionally omitted from `public/models/`. |

## Known gaps

- The models and art are stand-ins carried over from Port (D24); v4's own subjects and art are still to be made or sourced.
- Port delivers models as base64 `.glb.js` scripts; v4 serves meshopt-compressed `.glb` files at the same logical names (different on-disk format, same sources).
- `public/icons/icon-512.png` is upscaled from the 256px favicon source.
- `tests/engine/assets/configured-public-assets.test.ts` guards every path in `asset-urls.ts`; seeded legacy paths are covered separately by `tests/content/project-media-seed.test.ts`.