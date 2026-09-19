# Worker brief — long18_github_io-1cz.8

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
- You are the only worker running. Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`.
- No new packages. Spec (read-only): `/Users/long18/Desktop/Projects/Port/docs/features/fallback-mode/README.md` §3–§4. Every user-facing string goes in `src/i18n/en.json` and `vi.json` (list the VI strings in NOTES).
- Icons: if a control needs an icon, reuse the app's existing icon (`public/favicon.ico`) or none; do not draw new icons.

## Bead

`long18_github_io-1cz.8` — Plain offer, canvas text alternative and stage announcements

## Goal

('The experience runs on `/` and `/vi/` (`src/app.tsx`, `src/hud/hud-root.tsx`; locale from `src/i18n/initial-locale.ts`). Plain pages and routes: `src/plain/routes.ts` (`routePath`).\n1. **Stage → plain page as data.** `src/content/stages.ts`: optional `plainRoute: PlainRouteId` per stage in the schema and data (press-start → home; player, stack, timeline → about; shipped, explore → projects; any contact stage → contact). List the mapping in NOTES.\n2. **Canvas text alternative.** `src/hud/a11y/hud-stage-alternative.tsx`: a visually hidden (`sr-only`) block, rendered next to the canvas by `HudRoot`, naming the active stage (`snapshot.stageIndex` → stage title in the locale) with a link to its plain page (`routePath(plainRoute, locale)`). The canvas gets `aria-hidden="true"` in `src/app.tsx` (only that one attribute there).\n3. **Stage announcements.** `src/hud/a11y/hud-stage-announcer.tsx`: one `aria-live="polite"` `sr-only` region; on `stageIndex` change it announces the stage title (key `hud.stage.announce`, e.g. "Stage {n}: {title}"). Not on first render.\n4. **One-time plain offer.** `src/hud/a11y/hud-plain-offer.tsx`: a small dismissible notice ("Prefer a simple page? Open the plain version" → `routePath(\'home\', locale) + \'?plain\'`, plus a close button). Shown once: remember dismissal or use in `localStorage` key `portfolio.plainOffer` (try/catch, pattern of `src/plain/mode/mode-storage.ts`). Placement must cover no control: put it at the top centre below the top HUD row on md+, and above the dock on narrow screens; check against the dock, gate, hint and language controls at 375px and 1280px widths and state the coordinates you chose in NOTES. Keyboard reachable, visible focus, close with Escape too.\n5. `HudRoot` mounts the three components; keep `hud-root.tsx` under 200 lines.\n6. Update `docs/features/fallback-mode/README.md` (§4 status) and `docs/features/hud/README.md`.',)

## Tests

("Unit tests under `tests/hud/a11y/`: alternative names the stage and links to the right plain path in both locales; announcer is silent on mount and announces on change; offer shows once, hides after close/Escape, survives a throwing `localStorage`; a stages schema test that every `plainRoute` is a valid route id. `pnpm verify` passes, then `perl -e 'alarm 360; exec @ARGV' pnpm test:a11y` still passes (125).",)

## Owns

`src/hud/a11y/**`, `src/hud/hud-root.tsx`, `src/app.tsx` (canvas `aria-hidden` only), `src/content/stages.ts`, `src/i18n/en.json`, `src/i18n/vi.json`, `tests/hud/a11y/**`, stage content tests, `docs/features/fallback-mode/README.md`, `docs/features/hud/README.md`.

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-1cz.8.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
