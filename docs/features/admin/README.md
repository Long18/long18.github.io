# Admin

Status: In progress (lazy `/admin` shell with Refine, sign-in, owner gate, shared form kit, Projects / About / Story sections, overview with counts, Coming soon report, and Publish site)

Refine admin at `/admin` for every content resource and publish. Spec §1–§2: [Port admin README](https://github.com/long18/Port/blob/main/docs/features/admin/README.md).

## Built in this repo

- `src/main.tsx` routes `/` to the experience and lazy-loads `src/admin/admin-app.tsx` at `/admin/*`.
- Refine + Supabase data provider when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set; otherwise a not-configured screen.
- Placeholder list routes for `project`, `category`, `profile`, `experience`, `education`, `skill`, `site_text`, `stage_content`.
- Top bar (shadcn): mark, Admin, section links, density switch (localStorage), owner email, sign out, link back to the site; floats as a centred pill when scrolled; section nav opens in a Sheet on a phone.
- `scripts/check-admin-split.mjs` ensures the public entry chunk does not ship Refine or Supabase client code.
- Magic-link sign-in at `/admin/sign-in`; Refine `AuthProvider` in `src/admin/auth-provider.ts` (`signInWithOtp`, `rpc('is_owner')` gate).
- Non-owner signed-in users see `/admin/not-owner`; owner email and Sign out in the top bar.
- `src/admin/kit/`: i18n and text array inputs, month picker, `Field`, `ResourceTable` (search, sort cycle, paging), `ListDetailLayout`, `ConfirmDialog`, `useZodForm` (draft + zod + Refine `useForm`).
- `src/admin/overview/`: count cards, D46 **Coming soon** list (`emptyFields`, `buildComingSoonItems`), **Publish site** via `supabaseClient.functions.invoke('publish')` with request-time feedback (not build status).
- `src/admin/projects/publish-checks.ts`: pure §7 checks before a project is published (English text alternative on media, poster on video/animation, at most four highlights, no empty section; missing cover is allowed per D46). The project form loads `project_section`, `project_block`, and `project_media` through Refine, blocks turning **Published** on or saving while published when checks fail, and lists each failure beside the switch with a link to the Basics / Card / Page tab.
- `src/admin/media/`: shared media field (D50 limits, kind from MIME or pasted YouTube/Vimeo URL, object paths `<project id>/<slot>/<id>.<ext>`, upload/delete on save via Supabase Storage `media` bucket). Wired on **cover**, **hero**, and block slots (`slot: block` + `block_id`). Embed blocks accept hosted video links only via `embed-hosts.ts`: YouTube, youtube-nocookie, Vimeo, itch.io, Streamable and Loom (D30).
- Project form **Basics**: changing the slug on a **published** project asks for confirmation before save (Port project-editor §1).
- Project form **Page** tab: `src/admin/sections/` lists sections (add, bilingual title, anchor slug from English until edited, ↑↓ reorder, remove), blocks per section (**text**, **media**, **gallery**, **cards**, **stats**, **quote**, **embed**), ↑↓ reorder, move block to another section, remove. **Media** blocks: one media field, width full/narrow, drift or none. **Gallery**: ordered media fields, arrangement from item count (`gallery-arrangement.ts`), drift toggle, per-item speed (`auto` or five named speeds). **Embed**: one link-only media field. Block limits and anchors are in `section-anchor.ts`, `block-limits.ts`, `section-reorder.ts`; rows save on **Save** via `page-rows-save.ts`; block media via `persist-block-media.ts` and `project-form-media-save.ts`.

`pnpm verify` runs `scripts/check-pages-workflow.mjs` so the GitHub **Deploy Pages** workflow keeps `repository_dispatch` → `content:snapshot` → `build` aligned with the `publish` Edge Function. Owner smoke: `pnpm m3:local-pipeline`, `pnpm m3:publish-preflight`, then push `main` and `pnpm m3:post-push-check`.

## Known gaps
- Wire remaining placeholder list routes; profile avatar field; draft preview; Insights, Game Design.
- The embed host allowlist lives only in admin (`embed-hosts.ts`); plain pages trust the stored URL.
- Abandoned uploads before save are not cleaned from the bucket.
- Production publish still needs hosted `GITHUB_DISPATCH_TOKEN` on the Supabase `publish` function.
- Drag reorder for arrays and list order (kit uses ↑ ↓ only); Reorder mode for paged lists (Port §3).
- Admin must not import `src/engine` (enforced by convention; lint boundary can follow).