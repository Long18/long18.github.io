# Portfolio v4

Long18's portfolio: a short interactive 3D experience with a plain, accessible version of the same content beside it. This repository is built from scratch as v4. Older site generations belong under `public/archive/` once archived; do not extend the legacy Next.js tree or treat it as the product.

Read `docs/README.md` and `docs/foundation/architecture.md` before changing anything under `src/engine`.


## Commands

- Install: `pnpm install` (once the v4 scaffold exists)
- Run: `pnpm dev`
- Verify everything: `pnpm verify` (type check, lint with zero warnings, tests, build, docs check)
- Docs only: `node scripts/check-docs.mjs`
- Commits only: `node scripts/check-commits.mjs`
- A code task is complete only when `pnpm verify` passes (or the subset the task names while the scaffold is incomplete). A docs-only task is complete when `node scripts/check-docs.mjs` passes.

## Required architecture

- Modular monolith with a pure core. Not microservices.
- `src/engine/core/**` is plain TypeScript. It imports nothing from `three`, React, Howler or the DOM. It owns the virtual scroll, the timeline, gates, quality and loading state.
- `src/engine/render/**` and `src/engine/stages/**` read core state and draw. They never decide which stage is active or how far along it is.
- `src/hud/**`, `src/panels/**` and `src/plain/**` read the store snapshot and send intents. They never import `three` or call the renderer.
- A stage is one segment: a length and `enter`, `scrub`, `update`, `teardown`. A stage must reach its end state from `enter` plus a full `scrub`.
- Nothing is created inside the frame loop. `teardown` releases everything the stage made (geometries, materials, textures, render targets, listeners, timers) and aborts its async work.
- Content comes from `src/content`. No user-facing text is hardcoded in a component or a stage.
- Everything a stage shows is also on a plain page.
- One public class or component per file. Split files over 200 lines.
- Extend the pattern already in place; do not add a second style.
- Patterns in scope: dependency rule, intents in / snapshot out, segment strategy, one scroll number drives the experience, content as data, experience + plain modes from one content source.
- Patterns out of scope: distributed sagas, sharding, service meshes, multi-service fleets.

## Host and data

- Host: **GitHub Pages** via GitHub Actions. No other host platform.
- Data: **Supabase** for Auth, Postgres, Storage and Edge Functions. Public pages read a **build-time content snapshot** written during CI; the live site does not depend on Supabase for first paint.
- Admin: lazy `/admin` in the same deployment; none of its code ships in the public bundle.
- Publish: owner action calls a Supabase Edge Function that triggers a GitHub Actions rebuild. Secrets never reach the browser.

## Diagrams

- Diagrams are drawn with the `diagram-design` skill as self-contained `.html` files named `diagram-<slug>.html`, next to the document that links to them. No Mermaid and no ASCII art. The skin is the `portfolio-v4` profile, selected by a `.diagram-design` file at the repository root.

## Language and naming

- Code, identifiers, comments, tests and documents are English. Lessons in `docs/learning/` are Vietnamese.
- Files and folders are kebab-case; components export PascalCase; hooks are `use-*.ts`.
- User-facing text exists in English and Vietnamese.

## Agent roles (cost)

- **Orchestrator** (planning chat): splits work into tasks, writes short briefs, reviews metrics reports, updates decisions when the owner changes policy. Does not implement large diffs.
- **Workers** (Cursor CLI, non-thinking models): one task each. Execute, run named checks, report metrics. No architecture debate, no repo-wide exploration unless the brief says so.
- Worker report shape:

```
STATUS: pass|fail
TASK: <name>
FILES: <paths>
COMMANDS: <commands run>
METRICS:
- typecheck: pass|fail
- lint: pass|fail
- unit: pass|fail
- verify: pass|fail|skipped
NOTES: ≤5 bullets
ASK: <one question or none>
```

## Workflow for every task

1. Take the task the owner names; split large work into steps. Read the feature's `README.md` under `docs/features/`.
2. Write or update tests first, then implement, then run the named checks. A bug fix's test is seen to fail without the fix. Never weaken, skip or fake a test to make the gate pass.
3. In the same change, update the feature document, `docs/decisions.md` for any new decision, and the status table in `docs/README.md`.
4. If the specification is ambiguous and no documented default exists, stop and ask.
5. Do not add packages or change files outside the task's scope unless the task says so.
6. Report the task done when the definition of done is met.

## Definition of done

- Named checks pass (`pnpm verify` when available; otherwise `node scripts/check-docs.mjs` and any tests the task lists).
- `src/engine/core` still imports nothing outside itself (once that folder exists).
- Documentation and "Known gaps" are current. Nothing is described as built that is not.
- No files outside the task's scope changed.

## Rules and knowledge

- A rule is written in one file; other files point to it. This is the only rules file: no second file per agent tool. `AGENTS.md` is a symlink to this file.
- A lesson goes into the feature document as a rule, "do not X: consequence". No memory files, handoff notes or post-mortems, in the repository or outside it.
- Documents name files and exported names, never line numbers.
- TokenEconomizer stays on. Ponytail runs at `full` for code and `lite` for documents; this file wins over it.

## Do not touch without the owner's approval

- Supabase row-level security, auth settings, and applied migrations.
- `public/archive/**` (earlier versions of the site).
- Any asset whose licence is not recorded in `docs/assets/manifest.md`.
- Deployment settings and DNS.
- Extending or "fixing" the legacy Next.js application instead of replacing it with the v4 scaffold.

## Transition

Until the v4 Vite scaffold lands, agents may only change: `docs/`, `CLAUDE.md`, `DESIGN.md`, `.agents/`, `.claude/`, `.cursor/rules/`, `scripts/check-*.mjs`, `.diagram-design`, `.gitignore`, `.commit-check-base`, and GitHub Actions that support verify/deploy. Do not grow the legacy `src/` App Router app.

## Git

- Commit or push only when the owner asks. Never rewrite a commit that exists on a remote; ask before rewriting a local one that was not made in the current request.
- One topic per commit, on a linear history: rebase, never merge. Documents and tests go in the same commit as the code they describe.
- Subject: `type(scope): description`, 72 characters or fewer. Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`. The scope is the feature or folder in lower-case kebab; leave it out only for a change to the whole repository.
- The description is imperative, starts in lower case, has no full stop, and says what is different afterwards: `feat(engine): clamp scroll to the active stage`.
- Never use the word "add" in a commit message, subject or body. Choose the verb that says what the change does.
- A body only when the subject is not enough: one blank line, then `- ` bullets, each a change or a reason.
- No co-author or sign-off trailers. No ticket keys in commit messages.
- Stage named paths. Never `git add -A` or `git add .` at the root. Never stage `.cursor/`, `.omc/` or an `evidence/` folder.
- The repository sets its own author address (`git config --local user.email` / `user.name`). For this repo that is the personal identity (`us.thanhlong18@gmail.com`, `William`), never the company address. Do not commit under the machine global default, and do not change the local setting without the owner.
- `node scripts/check-commits.mjs` checks commits after `.commit-check-base` against those rules (including author email). The procedure for splitting a working tree into commits is the `commit` skill in `.agents/skills/commit/`.
