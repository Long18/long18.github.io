# Asset manifest

Status: In progress (D33: models and old stage plates removed; `public/art/dontlookup/` permission details pending from the owner)

Every file under `public/assets/` that ships with v4 is listed here with its licence and use. An asset without a row must not ship.

| Asset | Path | Licence | Use |
|---|---|---|---|
| Fraunces Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-fraunces.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-fraunces.txt` | Subsets: latin, latin-ext, vietnamese. `--font-display` in `src/styles/tokens.css` and `DISPLAY_FAMILY` for canvas text; headings and display type. **Decision: kept as permanent display font** (see `docs/design/typography/decision.md`). Hobeaux (commercial, Colophon Foundry) evaluated as original intent but not licensed; Demo/Trial file does not ship. |
| Playfair Display Variable | `public/fonts/playfair-display-*-wght-normal.woff2` (latin, latin-ext, vietnamese; from Google Fonts on 2026-12-03); `LICENSE-playfair-display.txt` | SIL OFL 1.1 — `public/fonts/LICENSE-playfair-display.txt` | `--font-stage-serif` in `src/styles/tokens.css` and `STAGE_SERIF_FAMILY` for the stage lines' serif (D51) |
| Imperial Script | `public/fonts/imperial-script-*-normal.woff2` (latin, latin-ext, vietnamese; from Google Fonts on 2026-12-03); `LICENSE-imperial-script.txt` | SIL OFL 1.1 — `public/fonts/LICENSE-imperial-script.txt` | `--font-stage-script` and `STAGE_SCRIPT_FAMILY` for the key word's swash capital (D51) |
| Nunito Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-nunito.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-nunito.txt` | Subsets: latin, latin-ext, vietnamese. `--font-ui`, `--font-label` in `src/styles/tokens.css`; body, HUD and UI text |
| dontlookup Pay card | `public/art/dontlookup/pay.jpg`; source `https://www.dontlookup.app/assets/pay.jpg` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| dontlookup Lens cursor | `public/art/dontlookup/cursor_lens.png`; source `https://www.dontlookup.app/assets/cursor_lens.png` | Used with the author's permission (email, details pending from owner); permission date: pending; permission record: pending | DOM stages (D33) |
| Owner's mark (favicon) | `public/favicon.ico`, `public/assets/logo.ico`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png` | Owner's own mark | Favicon, PWA manifest icons, apple-touch-icon, Open Graph image source, HUD dock mark, admin top bar mark |
| Rune interface icons | npm package `runeicons-react@0.1.1` (Apache 2.0) | Apache License 2.0 — [runeicons-react](https://www.npmjs.com/package/runeicons-react) | HUD and panel controls via named imports (D26); tree-shaken per icon |
| Brand marks | npm package `simple-icons@16.38.1` (CC0 1.0 icon data; the marks stay their owners' trademarks) | CC0 1.0 — [simple-icons](https://www.npmjs.com/package/simple-icons) | Stack skill coins (D25) and the GitHub sign-in button of the public site and the admin (D68) via named imports; tree-shaken per icon |
| Google "G" logo (four colours) | Inline SVG paths in `src/panels/visitor/provider-button.tsx` | Google trademark, used as the Sign in with Google branding guidelines allow (`developers.google.com/identity/branding-guidelines`): standard colours, unaltered, on the light-theme button | The Continue with Google button of the public site and the admin (D68) |
| GSAP | npm package `gsap@3.15.1` (standard GSAP licence, free for this use) | [GSAP standard licence](https://gsap.com/standard-license/) | Motion helpers in `src/motion/` (D38); plugins SplitText, ScrambleText, CustomEase only |
| Music Night 2026 key visual | `public/assets/v4/music-night/cover.jpg` | The owner's event key visual from the local Music Night app, 1920×1080 | Cover and hero for the Music Night project |
| Team building 2025 event photo | `public/assets/v4/team-building-2025/cover.jpg` | The owner's public event photo from `github.com/Long18/team-building-2025` (`ngd-team-building/public/images/memory-001.jpg`), 1920×1080 | Cover and hero for NGD Team Building 2025 |
| Decor Room template render | `public/assets/v4/decor-room-assets/cover.jpg` | Room render from the owner's local Decor Room asset tool (`resources/LevelTemplate/render.png`), resized to 1400×1475 | Cover and hero for the Decor Room asset tool |
| FairPay app screenshots (English, 1440×900) | `public/assets/v4/fair-pay/01-*.png` to `57-*.png` (57 files) | Owner's own work: screenshots of the owner's FairPay app, captured locally 2026-11-26 | FairPay project gallery |
| Legacy project game stills and posters | `public/assets/images/game/*` (gitignored); canonical: `portfolio/v4/<slug>/cover.png|gallery-*.png` in Supabase | Owner's own work (earlier portfolio), the owner's LinkedIn store banners for Dopameme, Jewel Sort, Decor Room, Tap Music, Word Music, Cat Band and The Singing Cats (Port `references/owner-work/amanotes/`, 2026-11-22), the AmaKara open-graph image from the owner's local app, the FairPay public banner from the owner's local app, and the owner's Melody Connect: Tile Master store key art (`melody-connect.jpg` with the Google Play badge, `melody-connect-ios.jpg` with the App Store badge, supplied 2026-11-24) | Project page media (covers, heroes, galleries). Melody Connect uses the Play badge on other devices and the App Store badge on iOS |
| Legacy project screen recordings | `public/assets/videos/*.mp4`, `public/assets/videos/*.jpg` (gitignored); canonical: `portfolio/v4/<slug>/gameplay-trailer.mp4` in Supabase | Owner's own work (earlier portfolio) | Project page media (looping gameplay clips with poster frames) |
| Legacy Android app screenshots | `public/assets/images/application/ffats/*.png`, `public/assets/images/application/fn_home.png`, `public/assets/images/application/fn_recent.png`, `public/assets/images/application/icon_application.png` (gitignored); canonical: `portfolio/v4/ffats/*.png`, `portfolio/v4/fitness-scheduler/*.png` in Supabase | Owner's own work (earlier portfolio) | Project page media for FFATS and Fitness Scheduler |
| **Zero University models, atlases, textures, video, audio (NO LICENCE)** | `public/assets/zero/**` (hands, glass shatter, tunnel, rhino; KTX2 atlases of garden, clouds, money, certificates, newspaper clippings, texts, world map; matcap and frost textures; two clips; ten sound effects; on 2026-11-27 also the fonts PP Supply Mono, PP Supply Sans and STK Bureau Serif (commercial typefaces), the cursor atlas, the XP icon, the logo, the money-hand picture and four company card clips), taken from `https://why.zero.university/` on 2026-11-26 and 2026-11-27 | **None.** The property of Zero University (and, in the clippings and certificates, real people and institutions). The owner approved using them in chat on 2026-11-26 as a trial to study and match that site; no permission or licence exists. | Stages 1 to 4 (Zero-style scenes, D41), replacing the jelly worlds. Newspaper quotes and certificates carry real people's names and marks; the owner will replace those pictures. |
| Draco and Basis decoders | `public/vendor/draco/*`, `public/vendor/basis/*` (copied from `three@0.170` `examples/jsm/libs`) | Apache License 2.0 (Google Draco; Binomial Basis Universal) | Decoders for compressed glTF geometry and KTX2 textures, served from this site rather than a CDN |
| Plain dither field | `public/assets/plain/field-dither.png`, `public/assets/plain/bayer8.png` | Owner's own work (Bayer-ordered dither of the lineage palette, generated for D85) | Fixed field and surface veil on About, Earlier versions and Your progress |

## To replace

Zero University's files still loaded by stages 1 to 4, the gate and the HUD (D41, D47). None has a licence; the owner accepts publishing them on this personal site (D52). A row goes once owner art (or a licence) replaces the file. Paths are under `public/assets/zero/`.

| Asset | Loaded by | Notes |
|---|---|---|
| `models/loader_hand.glb` | `packages/engine-world/src/sets/press-start/press-start-set.ts` | The green hand under the frost |
| `models/fancy_hand_2.glb` | `packages/engine-world/src/sets/player/player-hands.ts` | Stage 1's green hand (rig read by `zero/zero-rig.ts`) |
| `models/human_hand_1.glb` | `packages/engine-world/src/sets/player/player-hands.ts` (through `zero/zero-skin.ts`), `packages/engine-world/src/props/zero-human-hand.ts` | Stage 1's human hand |
| `models/human_hand_2.glb` | `packages/engine-world/src/sets/shipped/shipped-set.ts` (through `zero/zero-skin.ts`) | Stage 2's raised hand |
| `models/stage2_glass-shatter.glb` | `packages/engine-world/src/sets/shipped/shipped-gate.ts` | The glass that breaks into stage 2 |
| `models/glass_shards.glb` | `packages/engine-world/src/sets/shipped/shipped-shards.ts` | Shards carrying the stat cards |
| `models/tunnel_new_new.glb` | `packages/engine-world/src/sets/stack/stack-tunnel.ts` | Stage 3's tunnel |
| `atlases/shards-petals-coins.ktx2` | `packages/engine-world/src/sets/player/player-coins.ts`, `player-petals.ts`, `packages/engine-world/src/sets/shipped/shipped-shards.ts` | The coin faces are third-party company logos (Amazon, Nike, Windows, Meta, Google, Tesla, IBM, Apple): replace first |
| `atlases/garden-godrays.ktx2` | `packages/engine-world/src/sets/player/player-garden.ts` | The garden, columns and god rays |
| `atlases/human_hands.ktx2` | `packages/engine-world/src/sets/player/player-hands.ts`, `packages/engine-world/src/zero/zero-skin.ts` | Skin of both human hands |
| `atlases/board-certificates.ktx2` | `packages/engine-world/src/sets/stack/stack-certificates.ts` | Diplomas and chalkboard |
| `atlases/leather-money-shreds.ktx2` | `packages/engine-world/src/sets/stack/stack-money.ts` | Bills, leather, shreds |
| `atlases/clouds.ktx2` | `packages/engine-world/src/sets/timeline/timeline-clouds.ts` | Stage 4's clouds |
| `textures/frost.webp` | `src/hud/zero-frost.ts` | The gate's ice |
| `textures/frost_normal.webp` | `packages/engine-world/src/sets/shipped/shipped-shards.ts` | Shard normal map |
| `textures/matcap-hand.webp` | `packages/engine-world/src/sets/press-start/press-start-set.ts`, `packages/engine-world/src/sets/player/player-hands.ts` | Hand shading |
| `textures/matcap-certificate.webp` | `packages/engine-world/src/sets/stack/stack-certificates.ts`, `stack-clippings.ts` | Paper shading |
| `textures/stage2_background2.webp` | `packages/engine-world/src/sets/shipped/shipped-set.ts` | The green leather at the end of stage 2 |
| `textures/stage3_money-hand.webp` | `packages/engine-world/src/sets/stack/stack-money.ts` | The hand on the bill |
| `videos/stage2_background_video-desktop.mp4` | `packages/engine-world/src/sets/shipped/shipped-set.ts` (through `packages/engine-world/src/props/zero-video-plane.ts`) | The red curtain behind stage 2 |
| `videos/star_animation_720.mp4` | `src/hud/zero-gate.tsx` | The star burst when the gate opens |
| `audio/amb_stage1.mp3`, `amb_stage2-3.mp3`, `amb_stage4-5.mp3`, `amb_stage5.mp3` | `src/engine/audio/zero-sound.ts` (levels in `zero-sound-levels.ts`) | Stage beds |
| `audio/fx_loader.mp3`, `fx_loader-drag.mp3`, `fx_xp-topup.mp3`, `fx_hand-entry.mp3`, `fx_hold-button.mp3`, `fx_glass-shatter.mp3`, `fx_tunnel.mp3`, `fx_money-burn.mp3` | `src/engine/audio/zero-sound.ts` | Effects |
| `ui/xp.webp` | `src/hud/hud-xp.tsx` | The XP pill's star |
| `ui/cursors_atlas.webp` | `src/styles/zero-hud.css` | The hand cursor |
| `fonts/PPSupplyMono-Regular.otf`, `PPSupplySans-Regular.otf`, `STKBureau-SerifBook.otf` | `src/styles/fonts.css` (as `--font-mono`, `--font-hud-sans`, `--font-title-serif`) | Commercial typefaces; the lineage faces are Poppins (v1, v2) and Inter (v3) |

Not loaded any more, kept until the owner decides: `atlases/texts.ktx2` (Zero's words, D47), `atlases/world.ktx2` (D45), `brand/nav_logo_white.svg` and `ui/zero_icon.jpg` (the owner's mark replaced them, D47). Never loaded: `atlases/clouds-mobile.ktx2`, `origami/**`, the four `videos/*-Card.mp4`, `textures/stage3_background1.webp`, `ui/company_card_dummy.svg`, `brand/favicon.*`, `audio/fx_click.mp3`, `audio/fx_whoosh.mp3`. The cameras of stages 1 and 2 (`camera_1.glb`, `camera_2.glb`) are not loaded but their keys are baked into `src/engine/stages/player/player-camera.ts` and `src/engine/stages/shipped/shipped-camera.ts`.

## Not shipped (Port only)

| Asset | Port file | Licence | Notes |
|---|---|---|---|
| KayKit Skeleton Minion | `prototypes/shared/models/kaykit-skeleton-minion.glb.js` | CC0 1.0 (KayKit) | Never shipped; v4 stages carry no 3D models (D33). |

## Known gaps

- The dontlookup permission (date, wording, record of the author's email) is pending from the owner; the rows stay marked pending until it is recorded.
- `public/icons/icon-512.png` is upscaled from the 256px favicon source.
