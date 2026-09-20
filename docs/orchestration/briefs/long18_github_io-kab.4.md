# Worker brief — long18_github_io-kab.4

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages unless the brief says so.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel: touch ONLY the files listed under "Owns".
- Other workers run at the same time (kab.5: `src/engine/render/scene-director*.ts`, `src/engine/stages/stage-registry.ts`, `src/app.tsx`, core timeline/segment update speed; kab.6: `src/engine/camera/**`; kab.7: `src/engine/stages/press-start/**`; kab.8: `src/engine/stages/player/**`; kab.9: `scripts/check-file-length.mjs`, `package.json` verify script). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Do not change the migration or RLS (`supabase/migrations/**` is applied; owner approval needed). Seed and fixture only.

## Bead

`long18_github_io-kab.4` — Stage copy and stage records as content

## Goal

Spec: each `/Users/long18/Desktop/Projects/Port/docs/features/stages/0*-*.md` §2 has an "Approved copy (D39)" table (English and Vietnamese); `/Users/long18/Desktop/Projects/Port/docs/decisions.md` D40 (Stage 2 featured projects), W41 (Stage 3 skills, sixteen featured), and the stage docs for Stage 4 (experience entries) and Stage 5 (all projects).
1. `supabase/seed.sql`: insert every approved stage string into `site_text` with keys `stage.<stage-id>.<field>` (stage ids as in `src/content/stages.ts`: press-start, player, shipped, stack, timeline, explore; field names in kebab-case from the table rows, e.g. `stage.player.headline`), value `{"en": ..., "vi": ...}`, exactly as approved. Insert `stage_content` rows: shipped → the three D40 projects in order (slot `featured`, ref_table `project`, ref by the seed's project ids/slugs), stack → the sixteen featured skills (slot `coins`), timeline → experience rows in order (slot `entries`), explore → nothing (it reads all projects). If a referenced record is not in the seed, skip it and list it in NOTES.
2. `src/content/snapshot/fixture.ts`: the same stage strings (both locales) and a minimal `stage_content` so tests and builds without Supabase still show the stage copy.
3. `src/content/stage-copy.ts` (pure): `stageCopy(snapshot, locale, stageId)` → record of field → string from `siteText`, English fallback for a missing Vietnamese string; `stageRefs(snapshot, stageId, slot)` → ordered refs.
4. Note in `docs/features/content/README.md` (this repo) the key scheme and slots.

## Tests

`tests/content/stage-copy.test.ts` (fallback, ordering, unknown stage → empty); a fixture test that every stage id in `src/content/stages.ts` has a headline in both locales. If there is a seed SQL syntax check in the repo, run it; otherwise state that seed was not executed. `pnpm verify` passes.

## Owns

`supabase/seed.sql`, `src/content/snapshot/fixture.ts`, `src/content/stage-copy.ts`, `tests/content/stage-copy.test.ts`, `docs/features/content/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.4.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
