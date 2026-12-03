# Testing

Status: Draft

What must pass before a task is done.

## 1. Gates

| Gate | Command | When |
|---|---|---|
| Docs | `node scripts/check-docs.mjs` | Every docs change; always before claiming docs are current |
| Commits | `node scripts/check-commits.mjs` | Before the owner pushes; after a commit request |
| Full verify | `pnpm verify` | Typecheck, lint (zero warnings), unit tests, build, docs |
| Accessibility | `pnpm test:a11y` | After `pnpm build`: Playwright + axe on pre-rendered plain HTML in `dist` (Chromium). Not part of `pnpm verify` locally; CI runs it after verify |
| Experience smoke | `tests/e2e/experience-smoke.spec.ts` | Same Playwright server as `test:a11y`: built site at `/?experience` (canvas, gate hold, ruler jump, contact dialog, locale). Tagged `@webgl` with `tests/e2e/scroll-through.spec.ts`: local only, CI skips the tag (D50); run `pnpm test:a11y` locally before pushing experience changes |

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

- `test:a11y` uses script-aborted contexts for axe because `@axe-core/playwright` hangs when `javaScriptEnabled` is false; document structure checks still use no-JS contexts.
- `test:a11y` needs a prior `pnpm build`. CI installs Chromium (`playwright install --with-deps chromium`); locally the config uses the installed Chrome (`channel: 'chrome'`) when `CI` is unset.
- Do not run `playwright install` locally: the download stalled for 24 minutes. Use the installed Chrome.
- Do not pin `@playwright/test` below 1.65: 1.49 hangs before listing tests on Node 26 (`module.register()`), with no output.
- `playwright.config.ts` caps a run at 5 minutes and a test at 30 seconds; a hang fails fast instead of stalling.
