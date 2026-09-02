# Testing

Status: Planned

What must pass before a task is done.

## 1. Gates

| Gate | Command | When |
|---|---|---|
| Docs | `node scripts/check-docs.mjs` | Every docs change; always before claiming docs are current |
| Commits | `node scripts/check-commits.mjs` | Before the owner pushes; after a commit request |
| Full verify | `pnpm verify` | After M1 exists: typecheck, lint (zero warnings), unit tests, build, docs |

## 2. Rules

1. A test is never weakened or faked to pass.
2. A regression test is seen to fail before the fix.
3. A change to stored content is tested against real existing content.
4. A failed read is an error, never empty content presented as success.
5. Architecture test: `src/engine/core` imports nothing outside itself.
6. Every control that ships must do something; unfinished targets are disabled with "Coming soon".

## 3. Layout

`tests/` mirrors `src/`. Core tests run in Node with no DOM. Architecture tests live under `tests/architecture/`.

## Known gaps

- `pnpm verify` does not exist until M1.
- Playwright suite is not designed yet.
