# Worker brief — long18_github_io-u6b.11.2

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries; use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/**`, `src/hud/**`, `src/panels/contact/**`, `src/plain/contact*`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- One public thing per file, files under 200 lines, no hardcoded user-facing text (admin text lives in the existing `*-text.ts` files). Use the stock shadcn components already in `src/components/ui/**`; do not edit them.
- Do not change Supabase migrations, RLS or storage policies.

## Bead

`long18_github_io-u6b.11.2` — Admin checks before publishing a project

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/admin/project-editor.md` §7 (and the prototype `/Users/long18/Desktop/Projects/Port/prototypes/admin/project-editor.html` for how failures are shown).

1. Tests first: `tests/admin/projects/publish-checks.test.ts`.
2. `src/admin/projects/publish-checks.ts`: a pure function taking a project with its sections, blocks and media (types from `src/content/schema/project*.ts`) and returning a list of failures, each with a code and the place it points to. Rules: every media item has an English text alternative; every video or animation has a poster; at most four highlights; no section is empty; a missing cover is allowed (it shows "Coming soon", D46) and is not a failure. Empty text fields never block.
3. In the project form (`src/admin/projects/project-form*.tsx`): switching Published on, or saving a record with Published on, runs the checks; failures block it and are listed beside the switch, each linking/focusing the tab it belongs to. Messages in `src/admin/projects/projects-text.ts` (English and Vietnamese if that file holds both).
4. If the form does not load sections/blocks/media yet, run the checks on what it has (highlights, cover) and read the rest with one query through the existing data provider; if that needs a new provider method, stop and ASK.

## Acceptance

Unit tests cover each rule and the "no cover is fine" case; `pnpm verify` passes; feature doc `docs/features/admin/README.md` notes the checks and moves anything not done to Known gaps.

## Owns

`src/admin/projects/publish-checks*.ts`, `src/admin/projects/project-form*.tsx`, `src/admin/projects/projects-text.ts`, `tests/admin/projects/**`, `docs/features/admin/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.11.2.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
