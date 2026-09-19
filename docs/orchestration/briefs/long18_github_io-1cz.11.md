# Worker brief — long18_github_io-1cz.11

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
- No new packages. Behaviour and markup otherwise unchanged; do not weaken tests.

## Bead

`long18_github_io-1cz.11` — Plain pages: i18n gaps, split about page, fixture-only tests

## Goal

1. Add to `src/i18n/en.json` and `vi.json` (natural Vietnamese; list them in NOTES): `plain.about.resume`, `plain.about.skillGroup.language|engine|tool|principle|soft`, `plain.projects.summary`, `plain.projects.tech`, `plain.projects.years`, `plain.projects.link.store|site|source|video`. Replace every hardcoded user-facing string in `src/plain/**` with `t()` (`project-links.tsx` labels, `groupLabel` in `about-page.tsx`, the résumé label borrowed from `hud.dock.menu.resume`, any other literal). Grep `src/plain` for JSX text and string literals shown to visitors to be sure.
2. Split `src/plain/about-page.tsx` (202 lines) into the page plus parts (e.g. `about-experience.tsx`, `about-skills.tsx`) so every file is ≤ 200 lines.
3. Plain tests must not depend on files on the machine: in `tests/plain/*.tsx` replace `loadSnapshot(locale)` with the fixture snapshot (`pickSnapshot({}, locale)` from `src/content/snapshot/load-snapshot.ts`, or `buildSnapshot(snapshotFixture, locale)`), adjusting expectations to fixture data; extend `src/content/snapshot/fixture.ts` only if a test needs a field the fixture lacks.
4. `pnpm verify` green; also run it once with `src/content/snapshot/generated/` renamed away and back to prove independence.

## Owns

`src/plain/**`, `src/i18n/en.json`, `src/i18n/vi.json`, `tests/plain/**`, `src/content/snapshot/fixture.ts`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.11.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
