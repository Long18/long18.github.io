# Worker brief — long18_github_io-63z.8

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- One other worker edits `supabase/` at the same time; ignore it.
- Package allowed for this bead: `@supabase/supabase-js` (runtime dependency, Port toolchain). Nothing else; do not add `tsx` or similar.
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §3–§4. Files ≤ 200 lines.

## Bead

`long18_github_io-63z.8` — Build-time content snapshot script

## Goal

1. `src/content/snapshot/build-snapshot.ts` (pure): `buildSnapshot(rows, locale)` parses raw rows with the schemas in `src/content/schema` (throws naming the table and row id on a parse failure), keeps published category/project rows only, sorts by `sort`, resolves every i18n field to the locale with English fallback for missing/empty Vietnamese, and returns `{ locale, profile, experience, education, skills, categories, projects, stageContent, siteText: Record<key, string> }` plus an exported `ContentSnapshot` type.
2. `src/content/snapshot/fetch-rows.ts`: reads every table with `@supabase/supabase-js` and the anon key.
3. `src/content/snapshot/fixture.ts`: a small raw-row fixture (one profile, two categories, two projects one unpublished, a few skills) used when env vars are missing.
4. `scripts/build-content-snapshot.mjs`: starts Vite with `createServer({ server: { middlewareMode: true }, appType: 'custom' })`, `ssrLoadModule`s the modules above, uses `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` when both are set (else the fixture, printing which source it used), writes `src/content/snapshot/generated/en.json` and `vi.json`, closes the server, exits non-zero on failure.
5. `src/content/snapshot/load-snapshot.ts`: `loadSnapshot(locale)` via `import.meta.glob('./generated/*.json', { eager: true })`, falling back to `buildSnapshot(fixture, locale)` when the generated file is absent, so a fresh clone builds without running the script.
6. `package.json`: script `content:snapshot`; `.gitignore`: `src/content/snapshot/generated/`.

## Tests

`tests/content/build-snapshot.test.ts`: unpublished project dropped; vi falls back to en; sort order; a bad row throws with table + id; `loadSnapshot` returns a snapshot with no generated files.

## Owns

`src/content/snapshot/**`, `scripts/build-content-snapshot.mjs`, `package.json`, `pnpm-lock.yaml`, `.gitignore`, the test above, `docs/foundation/toolchain.md` (supabase-js installed).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.8.txt` — only there, not under docs/. NOTES: output of `pnpm content:snapshot` without env vars.

## Known gaps

- None recorded yet.
