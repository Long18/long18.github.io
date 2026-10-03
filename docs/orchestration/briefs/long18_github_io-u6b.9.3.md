# Worker brief — long18_github_io-u6b.9.3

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
- Other workers run at the same time (visitor client: `src/visitor/**`, `src/plain/routes.ts`, `src/plain/visitor/**`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- **Do not touch another session's uncommitted files**: `src/plain/project/**`, `src/plain/project-page.tsx`, `src/plain/contact/**`, `src/plain/contact-page.tsx`, `src/panels/contact/**`, `src/admin/**`, `src/components/ui/**`, `src/lib/**`, `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel*`, `src/styles/base.css`, `src/styles/project-page*`, `src/styles/subject-slot.css`, `supabase/seed.sql`, and their i18n keys (`contact.*`, `plain.project.*`, admin). If verify fails only because of them, report it; never revert them.
- i18n: add only keys with your prefix; never reorder or reformat others. Icons from `runeicons-react` (D26). No new packages.
- Do not import the Supabase client into HUD or plain layout files; another worker builds `src/visitor/**` now.

## Bead

`long18_github_io-u6b.9.3` — HUD level pill, +XP toast and plain header pill

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/progression/README.md` §5 (level pill with a ring beside the language switch; "+10 XP" toast; plain header pill), `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` §1, prototype `/Users/long18/Desktop/Projects/Port/prototypes/shared/visitor.js` and `/Users/long18/Desktop/Projects/Port/prototypes/layers/20-hud/`.
1. `src/hud/visitor/hud-level-pill.tsx`: level number and a progress ring to the next level; for anonymous visitors show what the spec says (hidden or a "Sign in" link to `/sign-in/`); 44 px; both tones.
2. `src/hud/visitor/hud-xp-toast.tsx`: "+N XP" on award, polite live region, auto-hide, reduced motion = no slide.
3. Plain header pill in `src/plain/plain-layout.tsx` linking to `/me/` (route string from `src/plain/routes.ts` once it exists; if not yet, use the literal path and note it).
4. State comes from `src/hud/visitor/visitor-state.ts`, fed by a `portfolio:visitor` CustomEvent whose detail is `{ level, xp, next, awarded? }` that the visitor client will dispatch; define and export that detail type there.

## Tests

Unit tests: ring progress math, toast timing with fake timers, anonymous state, both locales; `pnpm verify` passes; `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/hud/visitor/**`, `src/hud/hud-root.tsx` (mount only), `src/plain/plain-layout.tsx` (header pill), `src/i18n/*.json` (`xp.*`), tests.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-u6b.9.3.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
