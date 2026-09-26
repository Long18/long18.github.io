# Worker brief — long18_github_io-kab.32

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
- Other workers run at the same time (kab.30: `src/engine/stages/*/*-config.ts`, `tests/engine/stages/in-frame.test.ts`; kab.31: `src/engine/stages/track-scene-disposables.ts`, `src/engine/stages/{player,stack}/subjects/track-scene-disposables.ts` and their importers; kab.33: `src/hud/gate/hud-gate*.tsx`, `src/hud/gate/draw-*.ts`, `src/engine/core/gates/**`, `src/engine/core/engine/**` (gate intents only), `src/engine/audio/attach-audio.ts`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). This repo re-implements them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core.
- Icons: reuse the app's existing icon (`public/favicon.ico`) if one is ever needed; never draw new ones.
- No new packages. Panels/HUD never import `three`. Every string in en + vi. Icons: reuse `public/favicon.ico` only if an icon is needed.

## Bead

`long18_github_io-kab.32` — Dock menu and contact dialog

## Goal

Spec: `/Users/long18/Desktop/Projects/Port/docs/features/hud/README.md` §1–§3 (dock: mark, primary action "Get in touch", menu; language moves into the menu on narrow; `menu` state; 44 px controls; keyboard), prototypes `/Users/long18/Desktop/Projects/Port/prototypes/screens/menu-open.html` and `contact-dialog.html` (structure and copy only; re-implement in React/Tailwind).
1. Menu (`src/hud/dock/hud-dock.tsx` and a new `src/hud/dock/hud-menu.tsx`): items link to the plain pages in the current locale (`routePath` from `src/plain/routes.ts`: about, projects, résumé = the profile's resume URL from the snapshot if any else hide, earlier versions = versions page); Escape closes and returns focus to the menu button; on narrow the language switch appears inside the menu. Mark goes to the start (jump to the first stage via the existing store intent).
2. Contact dialog `src/panels/contact/contact-dialog.tsx`: opened by "Get in touch"; content from the snapshot profile (email as `mailto:`, links); `role="dialog"`, labelled, close button, Escape, focus trap and return; dispatch `CustomEvent('portfolio:muffle', { detail: open })` on open/close (audio listens already).
3. Mount the dialog from `src/hud/hud-root.tsx` (keep it ≤ 200 lines).
4. Update `docs/features/hud/README.md`.

## Tests

`tests/hud/dock/` and `tests/panels/contact/`: menu links per locale; résumé hidden without URL; Escape closes and returns focus (pure helpers + renderToString); dialog content from fixture; muffle events dispatched. `pnpm verify` passes; `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` passes.

## Owns

`src/hud/dock/**`, `src/panels/contact/**`, `src/hud/hud-root.tsx`, `src/i18n/en.json`, `src/i18n/vi.json`, `tests/hud/dock/**`, `tests/panels/contact/**`, `docs/features/hud/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-kab.32.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
