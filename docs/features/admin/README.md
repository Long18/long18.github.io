# Admin

Status: Draft (every section follows Port's prototype except the project editor page, Insights Journeys and Tracking health, and the Overview's Visitors half; see port-gap.md)

Refine admin at `/admin` for every content resource and publish. Spec §1–§2: [Port admin README](https://github.com/long18/Port/blob/main/docs/features/admin/README.md). Every screen follows Port's `prototypes/admin/`; what still differs is in [port-gap.md](port-gap.md), checked with `scripts/admin-fidelity-shots.mjs`.

## Built in this repo

- `src/main.tsx` routes `/` to the experience and lazy-loads `src/admin/admin-app.tsx` at `/admin/*`.
- Refine + Supabase data provider when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set; otherwise a not-configured screen.
- Top bar: mark, Admin, section links, density toggle (`↕`, `localStorage`), profile display name with avatar and owner menu sign-out, link back to the site; floats as a centred pill when scrolled; below 48rem the section nav opens in a left sheet with "Signed in as the owner · Sign out".
- `scripts/check-admin-split.mjs` ensures the public entry chunk does not ship Refine or Supabase client code.
- Provider buttons show the brand mark from `simple-icons` (D25, D26) through `src/admin/brand-icon.tsx`; the mark is decorative (`aria-hidden`) because the label names the provider.
- Sign-in at `/admin/sign-in`: "Continue with GitHub" button (`signInWithOAuth` via `src/admin/oauth-login.ts`, redirect to `<origin>/admin`); "Continue with Google" is shown disabled with a "Coming soon" badge until its provider is enabled; the magic-link form stays as a fallback. Refine `AuthProvider` in `src/admin/auth-provider.ts` (`signInWithOtp`, `rpc('is_owner')` gate).
- Do not rely on OAuth alone: the owner gate checks the Auth user id in `private.owner`, so a provider login with a different user id shows "not owner". Add that user id to `private.owner` before the owner signs in with it.
- Do not leave Supabase Site URL on `http://localhost:5173` in the hosted project: the email link falls back to Site URL when the redirect is not allowed, so the owner gets a localhost link on prod.
- Non-owner signed-in users see `/admin/not-owner`; owner display name and Sign out in the top bar (sheet on narrow screens).
- `src/admin/kit/`: i18n and text array inputs, month picker, `Field`, `ResourceTable` (sort icons, search, sort cycle, paging, optional `dragReorder` and `pagedReorder`), `ListDetailLayout`, `ConfirmDialog`, `useZodForm` (draft + zod + Refine `useForm`).
- `src/admin/overview/`: count cards, D46 **Coming soon** list (`emptyFields`, `buildComingSoonItems`), **Publish site** via `supabaseClient.functions.invoke('publish')` with request-time feedback (not build status).
- Overview (`src/admin/overview/`): Port's five content metrics, Still "Coming soon" with cover thumbs and a 6-row pager, Publish site card (GitHub Actions badge, last request time kept in `localStorage`).
- Projects list and Categories match `projects.html`: sort marks, `★ n` featured order, Reorder mode from the kit.
- About (`src/admin/about/`): Profile grid (Identity, Résumé segmented choice, Contact links), Experience, Education and Skills lists with drag handles and the detail beside the list; Skills preview Simple Icons names.
- Story (`src/admin/story/`): site text keys are fixed (no New key), VI missing badges, `*accent*` check; Stage content shows one card per stage, read-only for stages that follow Profile or a featured flag, an editable list for Timeline; **Map** tab (`src/admin/explore-map/`) edits the Explore top-down SVG (zones, roads, props), drags project pins to `(u,v)`, uploads an optional GLB to Storage (`explore/main/model.glb`) or clears `model_path`.
- Insights (`src/admin/insights/`): Traffic tab with date and source/campaign filters, five metrics and bar lists from `owner_insights_traffic`.
- Do not add an absolute `<Navigate to="/">` or root-relative links (`/projects`) inside `AdminApp`: it is mounted at `/admin/*`, so `/` is the public site and the owner is sent home. Admin links and Refine resource routes keep the `/admin/` prefix.
- Game Design (`src/admin/game-design/`): XP rules (daily cap, drag order, detail beside the list), Levels (inline inputs, curve bars, Save levels), Players (sortable, Journey link, Reset XP via `owner_reset_player_xp`).
- Owner-only migrations `20261124100000_progression_owner.sql` and `20261124110000_tracking_owner.sql` (applied locally only). `pnpm db:seed-visitors` fills local sample visitors, sessions, events and XP.
- `src/admin/projects/publish-checks.ts`: pure §7 checks before a project is published (English text alternative on media, poster on video/animation, at most four highlights, no empty section; missing cover is allowed per D46). The project form loads `project_section`, `project_block`, and `project_media` through Refine, blocks turning **Published** on or saving while published when checks fail, and lists each failure beside the switch with a link to the Basics / Card / Page tab.
- `src/admin/media/`: shared media field (D50 limits, kind from MIME or pasted YouTube/Vimeo URL, object paths `<project id>/<slot>/<id>.<ext>`, upload/delete on save via Supabase Storage `media` bucket). Wired on **cover**, **hero**, and block slots (`slot: block` + `block_id`). Embed blocks accept hosted video links only via `embed-hosts.ts`: YouTube, youtube-nocookie, Vimeo, itch.io, Streamable and Loom (D30).
- Project form **Basics**: changing the slug on a **published** project asks for confirmation before save (Port project-editor §1).
- Project form **Page** tab: `src/admin/sections/` lists sections (add, bilingual title, anchor slug from English until edited, ↑↓ reorder, remove), blocks per section (**text**, **media**, **gallery**, **cards**, **stats**, **quote**, **embed**), ↑↓ reorder, move block to another section, remove. **Media** blocks: one media field, width full/narrow, drift or none. **Gallery**: ordered media fields, arrangement from item count (`gallery-arrangement.ts`), drift toggle, per-item speed (`auto` or five named speeds). **Embed**: one link-only media field. Block limits and anchors are in `section-anchor.ts`, `block-limits.ts`, `section-reorder.ts`; rows save on **Save** via `page-rows-save.ts`; block media via `persist-block-media.ts` and `project-form-media-save.ts`.

`pnpm verify` runs `scripts/check-pages-workflow.mjs` so the GitHub **Deploy Pages** workflow keeps `repository_dispatch` → `content:snapshot` → `build` aligned with the `publish` Edge Function. Owner smoke: `pnpm m3:local-pipeline`, `pnpm m3:publish-preflight`, then push `main` and `pnpm m3:post-push-check`.
- Ink theme (`admin-shadcn.css`, `-shell`, `-signin`, `-surfaces`): shadcn `--border`/`--input` map to ink, `--radius` to the card radius; cards, dialogs, menus (`data-slot` on the shadcn content parts) and buttons carry `--shadow-hard` (buttons press to `--shadow-hard-pressed`), inputs get 2px ink borders, primary buttons keep the ink border, focus is a 3px ink outline with a paper gap. No wobble filter or characters. The `--ui-*` tokens and density switch are unchanged. Type and colour come from the shared tokens (D38): headings use `--font-display` (Fraunces), body and controls `--font-ui`, code `--font-mono`; no admin stylesheet or component names a font or colour of its own (`tests/styles/style-literals.test.ts`). Heading widths changed with the font and are not checked at the admin's own screens (they need a sign-in).

## Known gaps
- Wire remaining placeholder list routes; profile avatar field; draft preview; Insights, Game Design.
- The embed host allowlist lives only in admin (`embed-hosts.ts`); plain pages trust the stored URL.
- Abandoned uploads before save are not cleaned from the bucket.
- Production publish still needs hosted `GITHUB_DISPATCH_TOKEN` on the Supabase `publish` function.
- Section tabs must wire `dragReorder` on short lists (e.g. About Experience drops the Order column) and `pagedReorder` instead of bespoke reorder views where Port uses Reorder mode (Port §3).
- Admin must not import `src/engine` (enforced by convention; lint boundary can follow).
- Ink admin screenshots were not taken (local Supabase not running). Owner eyeball list: sign-in card, overview cards, buttons, inputs and selects, tabs and segmented focus, record and confirm dialogs, owner menu and select popups, floating bar, mobile sheet, compact density.
