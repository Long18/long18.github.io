# Worker brief — long18_github_io-u6b.22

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
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`. Lint fails on any warning.
- Other workers run at the same time: this wave (framing: `src/engine/camera/**`, `src/engine/render/scene-director*`, `src/panels/stage-panel-slots.tsx`; project media: `src/plain/project/**`; docs drift: `docs/README.md`, docs/features/{stages,hud,i18n}) and another orchestrator's wave (`src/analytics/**`, `src/panels/consent/**`, `src/hud/**`, `src/plain/plain-layout.tsx`, `src/main.tsx`, `src/app.tsx`, `src/i18n/*.json` consent keys, `supabase/**`, `scripts/generate-event-allowlist.mjs`). Touch only what you own. If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Re-implement them clean and structured: one public thing per file, files under 200 lines, no hardcoded user-facing text, `src/engine/core/**` imports nothing outside core. Match the prototype's numbers exactly (timings, sizes, breakpoints).
## Bead

`long18_github_io-u6b.22` — Contact form: EmailJS over fetch, reusing the old public IDs, in the dialog and the plain page

## Goal

Owner decision: reuse the old portfolio's EmailJS contact instead of mailto only. Old code (read with git): `git show 8fa54ca^:src/services/emailService.ts` and `git show 8fa54ca^:src/components/sections/Contact.tsx` (fields name, email, subject, message; validation; template params). Look and layout: `/Users/long18/Desktop/Projects/Port/prototypes/screens/contact-dialog.html` with its CSS.

1. No new package: send with `fetch` to EmailJS's REST endpoint (`POST https://api.emailjs.com/api/v1.0/email/send`, JSON `{service_id, template_id, user_id, template_params}`), 10 s timeout via AbortController, same template params as the old service. No console logging.
2. Config in one small module under `src/panels/contact/`: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` from `import.meta.env`, falling back to the old public values (EmailJS public IDs are meant for the browser). Add the three names to `.env.example` and the variables table in `docs/operations/deployment.md`.
3. Pure validation (required fields, email shape, length limits) in its own file, unit tested.
4. `src/panels/contact/contact-dialog.tsx`: the form as in the Port screen, keeping the existing mailto and links below it; states idle / sending / sent / failed, announced by a polite live region; on failure offer mailto. Errors by the field with `aria-describedby`.
5. `src/plain/contact-page.tsx`: the same form as static HTML whose fallback with scripts off is the mailto link; export `enhanceContactForm(root)` from `src/plain/contact/` that submits via the same sender. Do NOT wire it into `src/main.tsx`; report the one-line call needed.
6. Interface strings as `contact.form.*` keys in `src/i18n/en.json` and `vi.json` (re-read the file right before each small edit; another worker edits other keys).

Tests: validation, sender (mocked fetch: success, HTTP error, timeout), dialog states, plain page renderToString both locales. `pnpm verify` passes.

## Owns

`src/panels/contact/**`, `src/plain/contact-page.tsx`, `src/plain/contact/**` (new), `contact.form.*` keys in `src/i18n/*.json`, `.env.example`, `docs/operations/deployment.md` (variables table only), `tests/panels/contact/**`, `tests/plain/contact*`.

## Report path

`/private/tmp/claude-502/-Users-long18--claude-spares-spare-qpSfHG/788f6e35-9727-4ddd-9ca8-bb0340fe7109/scratchpad/long18_github_io-u6b.22.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
