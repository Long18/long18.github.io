# Worker brief — long18_github_io-fpw.5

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
- Owner approved touching `public/archive/**` for this bead only.

## Bead

`long18_github_io-fpw.5` — Archive legacy Next.js tree under public/archive

## Steps

1. `git worktree add --detach /private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/v3-build HEAD` (HEAD still holds the legacy Next `package.json`).
2. In that worktree only: set `basePath: '/archive/v3'` in `next.config.js`, `npm ci` (or `npm install` if ci fails), `npx next build` → `out/`.
3. Copy `out/` to `public/archive/v3/` in this repo, EXCLUDING every top-level entry that exists in the worktree's `public/` (assets, Games, v1.0, v2.0, favicon.ico, manifest.json, my-avatar.png, sw.js …) — those stay at the site root.
4. `git worktree remove --force /private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/v3-build`.
5. In this repo delete legacy Next source and config: `next.config.js`, `next-env.d.ts`, `tailwind.config.js`, `postcss.config.js`, `package-lock.json`, and every path under `src/` that is tracked at HEAD (`git ls-tree -r --name-only HEAD src`). Keep all untracked v4 files (`src/main.tsx`, `src/vite-env.d.ts`, `src/engine/**`, `src/styles/**`, every `.gitkeep`). Use `git rm -r --cached`-free plain deletion; do not stage.
6. Remove the now-dead legacy exclusions from `tsconfig.json` / `eslint.config.js` only if they reference deleted paths.
7. `pnpm verify`.

## Do not

Move or edit root `public/assets`, `public/v1.0`, `public/v2.0`, `public/Games`, root `Games/`, `public/sw.js`. Touch `.github/workflows`. Commit.

## Owns

`public/archive/v3/**`, the legacy files in step 5, `tsconfig.json`, `eslint.config.js`, `docs/features/version-archive/README.md` (scope + Known gaps).

## Report path

`/private/tmp/claude-502/-Users-long18-Desktop-Projects-long18-github-io/467ff289-5818-487b-8e06-b68f2fbffe61/scratchpad/long18_github_io-fpw.5.txt` (the orchestrator files it under docs/orchestration/reports/). Add to NOTES: size of public/archive/v3 and whether v3 pages register a service worker.

## Known gaps

- None recorded yet.
