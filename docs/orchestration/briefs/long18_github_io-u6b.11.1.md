# Worker brief — long18_github_io-u6b.11.1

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
- One other worker runs at the same time (plain project page: `src/plain/**`, `src/i18n/**`, `src/styles/project-page.css`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text outside the admin text modules.

## Bead

`long18_github_io-u6b.11.1` — Admin shell to shadcn: top bar pill, tabs in the route, list and detail, create dialog, density

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` §1–§2 (D53), Port D4 (stock shadcn/ui). Prototypes for layout: `/Users/long18/Desktop/Projects/Port/prototypes/admin/*.html` and `admin.css`.

1. Packages allowed for this bead only (shadcn's own dependencies, Port toolchain): `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`. Pin exact versions. Add stock shadcn components you use to `src/components/ui/` (button, dialog, sheet, tabs, table, select, input, label, dropdown-menu as needed) plus `src/lib/utils.ts` `cn` if shadcn needs it — copy shadcn's stock source, do not restyle it. Add `components.json`. Record the packages in `docs/foundation/toolchain.md`.
2. Shell (`src/admin/admin-layout.tsx`, `admin-top-bar.tsx`): no side bar; top bar with mark + "Admin", the sections, density switch, owner, link back to the site; floats as a centred pill once scrolled; on a phone sections open in a Sheet from a menu button. Content centred, max 105rem.
3. Tabs inside a section kept in the route (existing `ProjectsTabsView` / `StoryTabsView` / About tabs move to shadcn Tabs; Select on a phone).
4. `src/admin/kit/`: `list-detail-layout` → detail beside the list from 80rem with a close button, Sheet below; nothing opens until a row is chosen. `record-dialog` / `confirm-dialog` → shadcn Dialog. `resource-table` → shadcn Table; cards on a phone. Density comfortable/compact remembered (localStorage in try/catch).
5. Keep every existing behaviour and test; the public bundle must stay free of admin code (`scripts/check-admin-split.mjs` green). Do not import the engine.

## Tests

Existing admin tests stay green (update selectors only where markup changed); new tests: tab ↔ route sync, density persists, list-detail opens only after a row is chosen. `pnpm verify` passes.

## Owns

`package.json`, `pnpm-lock.yaml`, `components.json` (new), `src/components/ui/**`, `src/lib/utils.ts` (new, if needed), `src/admin/**`, `tests/admin/**`, `docs/foundation/toolchain.md`, `docs/features/admin/README.md`. Not `src/plain/**`, not `src/i18n/**`, not `src/styles/project-page.css`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.11.1.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
