# Worker brief — long18_github_io-p1h.1

Status: Draft

## Worker contract

- Do only the bead task named. Do not expand scope.
- Do not rethink architecture; follow `docs/foundation/architecture.md` and `CLAUDE.md`.
- Do not use thinking/reasoning mode. Execute → test → report.
- Report back in this exact shape (and nothing longer):

```
STATUS: pass|fail
BEAD: <id>
FILES: <paths changed, one per line>
COMMANDS: <commands run>
METRICS:
- typecheck: pass|fail (<ms>)
- lint: pass|fail
- unit: pass|fail (N tests)
- verify: pass|fail|skipped (why)
NOTES: ≤5 bullets, facts only
ASK: <one question or none>
```

- If blocked, stop and return ASK. Do not invent policy.
- Do not commit or push.
- Do not grow the legacy Next.js App Router under `src/` (no new Next pages/features).

## Bead

`long18_github_io-p1h.1` — Seed pnpm toolchain and verify script stubs

## Goal

Replace the legacy npm/Next-oriented root toolchain with a **pnpm + Vite-oriented** `package.json` and verify stubs so later M1 beads can land the engine. Do not implement the canvas/engine yet.

## Required outcomes

1. Root uses **pnpm** (`packageManager` field and/or `pnpm-workspace.yaml` if needed). Prefer generating `pnpm-lock.yaml` via `pnpm install` when network allows.
2. `package.json` scripts at minimum:
   - `dev` → Vite
   - `build` → Vite build
   - `typecheck` → `tsc --noEmit` (or equivalent stub that will work once tsconfig is Vite-ready)
   - `lint` → eslint (may stub if eslint config comes in fpw.1; if stubbing, document in NOTES)
   - `test` / `test:unit` → vitest (stub ok if no tests yet)
   - `verify` → runs typecheck + lint + unit + docs check (`node scripts/check-docs.mjs`) in sequence; fail-fast
3. DevDependencies aligned with `docs/foundation/toolchain.md`: vite, `@vitejs/plugin-react`, typescript, vitest, eslint, tailwindcss (v4 target), zod — pin newest workable. React 19. Do **not** install three/howler/gsap/refine yet unless needed for empty install (prefer defer to later beads).
4. Minimal `vite.config.ts` + `tsconfig.json` / `tsconfig.node.json` so `pnpm typecheck` and `pnpm build` can succeed with a **placeholder** entry (e.g. `index.html` + `src/main.tsx` that renders a single empty root). Keep files ≤ few; no HUD, no engine, no stages.
5. Leave legacy Next files that you do not need (`next.config.js`, old App Router) untouched for archive bead `fpw.5` — do not delete the whole tree in this bead. If old `src/` conflicts with Vite entry, use a clean Vite `src/` only as needed for the placeholder and **do not** add Next routes.
6. Update `docs/foundation/toolchain.md` Known gaps / Status if pins land. Update `docs/README.md` status table only if it mentions toolchain.
7. Claim bead at start: `bd update long18_github_io-p1h.1 --claim`. Close only if definition of done met: `pnpm verify` passes OR named subset passes with clear NOTES why full verify waits.

## Out of scope

- ESLint import boundaries (bead `fpw.1`)
- tokens.css (`fpw.2`)
- quality manager / canvas clear beyond a blank page (`fpw.3`)
- GitHub Actions (`fpw.4`)
- Archiving Next (`fpw.5`)
- Supabase, admin, content

## References

- `/Users/long18/Desktop/Projects/long18.github.io/docs/foundation/toolchain.md`
- `/Users/long18/Desktop/Projects/long18.github.io/docs/foundation/project-structure.md`
- `/Users/long18/Desktop/Projects/long18.github.io/CLAUDE.md` (Transition + Commands)
- Port read-only: `/Users/long18/Desktop/Projects/Port/docs/foundation/toolchain.md`

## Known gaps

- None recorded yet.
