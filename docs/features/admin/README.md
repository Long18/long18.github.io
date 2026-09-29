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

## Known gaps
- Wire remaining placeholder list routes; full project editor; Insights, Game Design.
- Production publish still needs hosted `GITHUB_DISPATCH_TOKEN` on the Supabase `publish` function.
- Drag reorder for arrays and list order (kit uses ↑ ↓ only); Reorder mode for paged lists (Port §3).
- Admin must not import `src/engine` (enforced by convention; lint boundary can follow).