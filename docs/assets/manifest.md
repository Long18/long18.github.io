# Asset manifest

Status: In progress (D33: models and old stage plates removed; `public/art/dontlookup/` permission details pending from the owner)

Every file under `public/assets/` that ships with v4 is listed here with its licence and use. An asset without a row must not ship.

| Asset | Path | Licence | Use |
|---|---|---|---|
| Baloo 2 Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-baloo-2.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-baloo-2.txt` | Subsets: latin, latin-ext, vietnamese. `--font-display` in `src/styles/tokens.css`; headings and display type |
| Nunito Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-nunito.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-nunito.txt` | Subsets: latin, latin-ext, vietnamese. `--font-ui`, `--font-label` in `src/styles/tokens.css`; body, HUD and UI text |
| dontlookup Coin | `public/art/dontlookup/coin.png`; source `https://www.dontlookup.app/assets/coin.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Coin, 3D | `public/art/dontlookup/coin3d.png`; source `https://www.dontlookup.app/assets/coin3d.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Yellow tag | `public/art/dontlookup/new_yellow.png`; source `https://www.dontlookup.app/assets/new_yellow.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Blue tag | `public/art/dontlookup/new_blue.png`; source `https://www.dontlookup.app/assets/new_blue.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Red tag | `public/art/dontlookup/new_red.png`; source `https://www.dontlookup.app/assets/new_red.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Pay card | `public/art/dontlookup/pay.jpg`; source `https://www.dontlookup.app/assets/pay.jpg` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Lens cursor | `public/art/dontlookup/cursor_lens.png`; source `https://www.dontlookup.app/assets/cursor_lens.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Launch icon | `public/art/dontlookup/icon_launch.png`; source `https://www.dontlookup.app/assets/icon_launch.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| Owner's mark (favicon) | `public/favicon.ico`, `public/assets/logo.ico`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png` | Owner's own mark | Favicon, PWA manifest icons, apple-touch-icon, Open Graph image source, HUD dock mark, admin top bar mark |
| Rune interface icons | npm package `runeicons-react@0.1.1` (Apache 2.0) | Apache License 2.0 — [runeicons-react](https://www.npmjs.com/package/runeicons-react) | HUD and panel controls via named imports (D26); tree-shaken per icon |
| Music Night 2026 key visual | `public/assets/v4/music-night/cover.jpg` | The owner's event key visual from the local Music Night app, 1920×1080 | Cover and hero for the Music Night project |
| Team building 2025 event photo | `public/assets/v4/team-building-2025/cover.jpg` | The owner's public event photo from `github.com/Long18/team-building-2025` (`ngd-team-building/public/images/memory-001.jpg`), 1920×1080 | Cover and hero for NGD Team Building 2025 |
| Decor Room template render | `public/assets/v4/decor-room-assets/cover.jpg` | Room render from the owner's local Decor Room asset tool (`resources/LevelTemplate/render.png`), resized to 1400×1475 | Cover and hero for the Decor Room asset tool |
| Legacy project game stills and posters | `public/assets/images/game/*` | Owner's own work (earlier portfolio), the owner's LinkedIn store banners for Dopameme, Jewel Sort, Decor Room, Tap Music, Word Music, Cat Band and The Singing Cats (Port `references/owner-work/amanotes/`, 2026-11-22), the AmaKara open-graph image from the owner's local app, the FairPay public banner from the owner's local app, and the owner's Melody Connect: Tile Master store key art (`melody-connect.jpg` with the Google Play badge, `melody-connect-ios.jpg` with the App Store badge, supplied 2026-11-24) | Project page media (covers, heroes, galleries). Melody Connect uses the Play badge on other devices and the App Store badge on iOS |
| Legacy project screen recordings | `public/assets/videos/*.mp4`, `public/assets/videos/*.jpg` | Owner's own work (earlier portfolio) | Project page media (looping gameplay clips with poster frames) |
| Legacy Android app screenshots | `public/assets/images/application/ffats/*.png`, `public/assets/images/application/fn_home.png`, `public/assets/images/application/fn_recent.png`, `public/assets/images/application/icon_application.png` | Owner's own work (earlier portfolio) | Project page media for FFATS and Fitness Scheduler |

## Not shipped (Port only)

| Asset | Port file | Licence | Notes |
|---|---|---|---|
| KayKit Skeleton Minion | `prototypes/shared/models/kaykit-skeleton-minion.glb.js` | CC0 1.0 (KayKit) | Never shipped; v4 stages carry no 3D models (D33). |

## Known gaps

- The dontlookup permission (date, wording, record of the author's email) is pending from the owner; the rows stay marked pending until it is recorded.
- `public/icons/icon-512.png` is upscaled from the 256px favicon source.
