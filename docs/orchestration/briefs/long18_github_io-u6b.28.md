# Worker brief — long18_github_io-u6b.28

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report in exact STATUS/METRICS shape from `docs/orchestration/orchestrator-brief.md`.
- If blocked, stop and return ASK. Do not invent policy.
- Time limits: no single command runs longer than 10 minutes, and a whole task longer than 30 minutes. Do not download browsers, SDKs or other large binaries (`playwright install` included); use what is installed. If a command hits its limit, kill it, report `STATUS: fail` with the command and its last output, and ASK.
- Do not commit or push. Do not add packages.
- Claim with `bd update <id> --claim`; close with `bd close <id>` only when acceptance passes.
- Other workers run in parallel on `src/engine/stages/**`, `src/engine/assets/**` and `src/admin/**`. Touch ONLY the files listed under "Owns". If `pnpm verify` fails only in files you do not own, wait 60 s, rerun once, then report naming them and judge your slice by `pnpm exec vitest run <your tests>`, `pnpm exec eslint <your files> --max-warnings 0` and `node scripts/check-file-length.mjs`.
- Run `pnpm verify` with a watchdog: `perl -e 'alarm 600; exec @ARGV' pnpm verify`, and `perl -e 'alarm 420; exec @ARGV' pnpm test:a11y`. Lint fails on any warning.
- Specs are in `/Users/long18/Desktop/Projects/Port` (read-only). Match the prototype's numbers exactly. Icons: `runeicons-react` (D26); the app mark is `public/favicon.ico`. No new colour values: use tokens that exist in `src/styles/`.
- Shots: the dev server on `http://localhost:5173` is shared; do not start another. Other workers' half-saved files can show a Vite error overlay in a shot: wait 60 s and shoot again. Stop any server you start before you exit.

## Bead

`long18_github_io-u6b.28` — HUD fidelity: tick ruler, dark dock with yellow avatar, scroll pill label

## Goal

Every pair under `evidence/fidelity/` (run `perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs`, see `docs/operations/fidelity.md`), e.g. `stage-2-shipped-1280x800-pair.png`, shows the same HUD differences. Port (left) vs v4 (right):

- Top ruler: Port is a thin tick scale with one current-level mark and a single "LV 02" label; v4 shows five tabs "LV 01 … LV 05".
- Dock: Port is a dark bar "Get in touch" with a yellow round "L" badge on the left and a round menu button on the right; v4 is a yellow pill with a photo avatar.
- Scroll pill: Port reads "SCROLL" (Stage 5: "PICK A PROJECT") in caps with a yellow dot, and the hint "↓ SCROLL · ESC MENU" in caps; v4 reads "Scroll" and a lower-case hint.

1. Read Port `docs/features/hud/README.md`, `prototypes/layers/20-hud/` (`hud.css`, `demo.html`, `README.md`) and `prototypes/shared/hud-demo.js`. Before changing anything, check this repo's `docs/decisions.md` and `docs/features/hud/README.md`: keep anything recorded there as a deliberate v4 decision (e.g. the plain-version offer banner, the avatar) and list it in NOTES instead of changing it; if a difference is neither in Port nor in a v4 decision, match Port.
2. Test first: ruler renders ticks plus one active label; dock structure/labels; pill label per stage from content/i18n (no hardcoded text; add keys in en and vi only under the HUD's existing prefix).
3. Keep accessibility: 44 px targets, focus rings, live regions, reduced motion; both tones (light/dark stages).

## Acceptance

In the stage-2 and stage-5 pairs at 1280×800 and 375×812 the ruler, dock and pill match Port in shape, size and place (±10%). `pnpm verify` and `pnpm test:a11y` pass. Report per item "matches" or "still differs (what)" or "kept (v4 decision Dnn)".

## Owns

`src/hud/ruler/**`, `src/hud/dock/**`, `src/hud/hud-root.tsx` (layout only), `src/styles/` HUD rules only, `src/i18n/*.json` (HUD keys only), matching tests under `tests/hud/**`, `docs/features/hud/README.md`.

## Report path

`/private/tmp/cursor-orch/long18_github_io-u6b.28.txt` — only there, not under docs/.

## Known gaps

- None recorded yet.
