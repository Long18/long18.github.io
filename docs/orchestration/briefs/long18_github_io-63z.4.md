# Worker brief — long18_github_io-63z.4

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
- One other worker creates `supabase/` and edits `package.json` scripts at the same time; ignore them. No new packages (`zod` is installed).
- Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/content/content-model.md` §1, §1.1, §1.2. Follow the zod style of `src/content/stages.ts`. Files ≤ 200 lines.

## Bead

`long18_github_io-63z.4` — Content zod schemas for M3 tables

## Goal

`src/content/schema/`: one file per table — `profile`, `experience`, `education`, `skill`, `category`, `project` (with `metrics` per §1.1 and `links`), `stage-content`, `site-text` — plus `i18n-text.ts` (`{ en: string (non-empty), vi?: string }` and the array variant) and `index.ts` re-exporting schemas and inferred types. Column names exactly as the content model (snake_case, as rows come from Postgres). Nullable columns are `.nullable()`. Empty optional text is allowed (D46 "Coming soon"), English required where the column is required. No `project_section`, `project_block`, `project_media` yet.

## Tests

`tests/content/schema.test.ts`: a valid row per table parses; missing English fails; vi optional; metrics with two store sources parses and a bad store name fails; `skill.group` enum; `mark` ≤ 3 characters.

## Owns

`src/content/schema/**`, `tests/content/schema.test.ts`, `docs/features/content/README.md` (status + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-63z.4.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
