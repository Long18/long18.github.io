# Portfolio v4

Long18's portfolio: a short interactive 3D experience with a plain, accessible version of the same content beside it. This repository is built from scratch as v4. Older site generations belong under `public/archive/` once archived; do not extend the legacy Next.js tree or treat it as the product.

Read `docs/README.md` and `docs/foundation/architecture.md` before changing anything under `src/engine`.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:1105d646 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

## Commands

- Install: `pnpm install` (once the v4 scaffold exists)
- Run: `pnpm dev`
- Verify everything: `pnpm verify` (type check, lint with zero warnings, tests, build, docs check)
- Docs only: `node scripts/check-docs.mjs`
- Commits only: `node scripts/check-commits.mjs`
- A code task is complete only when `pnpm verify` passes (or the subset named in the bead while scaffold is incomplete). A docs-only task is complete when `node scripts/check-docs.mjs` passes.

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

- **Orchestrator** (planning chat): splits work into beads, writes short briefs, reviews metrics reports, updates decisions when the owner changes policy. Does not implement large diffs.
- **Workers** (Cursor CLI, non-thinking models): one bead each. Execute, run named checks, report metrics. No architecture debate, no repo-wide exploration unless the brief says so.
- Worker report shape:

```
STATUS: pass|fail
BEAD: <id>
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

1. Pick the task with `bd ready` and claim it (`bd update <id> --claim`); split large work with `bd create --parent <id>`. Read the feature's `README.md` under `docs/features/`.
2. Write or update tests first, then implement, then run the named checks. A bug fix's test is seen to fail without the fix. Never weaken, skip or fake a test to make the gate pass.
3. In the same change, update the feature document, `docs/decisions.md` for any new decision, and the status table in `docs/README.md`.
4. If the specification is ambiguous and no documented default exists, stop and ask.
5. Do not add packages or change files outside the task's scope unless the task says so.
6. Close the task with `bd close <id>` when the definition of done is met.

## Definition of done

- Named checks pass (`pnpm verify` when available; otherwise `node scripts/check-docs.mjs` and any tests the bead lists).
- `src/engine/core` still imports nothing outside itself (once that folder exists).
- Documentation and "Known gaps" are current. Nothing is described as built that is not.
- No files outside the task's scope changed.

## Rules and knowledge

- A rule is written in one file; other files point to it. This is the only rules file: no second file per agent tool. `AGENTS.md` is a symlink to this file.
- A lesson goes into the feature document as a rule, "do not X: consequence". No memory files, handoff notes or post-mortems, in the repository or outside it.
- Documents name files and exported names, never line numbers.
- Tasks live in beads: `.beads/` is committed with its `issues.jsonl` export; the database and the files `bd setup` writes for an agent tool are not.
- TokenEconomizer stays on. Ponytail runs at `full` for code and `lite` for documents; this file wins over it.

## Do not touch without the owner's approval

- Supabase row-level security, auth settings, and applied migrations.
- `public/archive/**` (earlier versions of the site).
- Any asset whose licence is not recorded in `docs/assets/manifest.md`.
- Deployment settings and DNS.
- Extending or "fixing" the legacy Next.js application instead of replacing it with the v4 scaffold.

## Transition

Until the v4 Vite scaffold lands, agents may only change: `docs/`, `CLAUDE.md`, `DESIGN.md`, `.agents/`, `.claude/`, `.cursor/rules/`, `scripts/check-*.mjs`, `.diagram-design`, `.gitignore`, `.commit-check-base`, `.beads/` exports, and GitHub Actions that support verify/deploy. Do not grow the legacy `src/` App Router app.

## Git

- Commit or push only when the owner asks. Never rewrite a commit that exists on a remote; ask before rewriting a local one that was not made in the current request.
- One topic per commit, on a linear history: rebase, never merge. Documents and tests go in the same commit as the code they describe.
- Subject: `type(scope): description`, 72 characters or fewer. Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`. The scope is the feature or folder in lower-case kebab; leave it out only for a change to the whole repository.
- The description is imperative, starts in lower case, has no full stop, and says what is different afterwards: `feat(engine): clamp scroll to the active stage`.
- Never use the word "add" in a commit message, subject or body. Choose the verb that says what the change does.
- A body only when the subject is not enough: one blank line, then `- ` bullets, each a change or a reason.
- No co-author or sign-off trailers. No ticket keys or bead IDs in commit messages.
- Stage named paths. Never `git add -A` or `git add .` at the root. Never stage `.cursor/`, `.omc/` or an `evidence/` folder.
- The repository sets its own author address (`git config --local user.email` / `user.name`). For this repo that is the personal identity (`us.thanhlong18@gmail.com`, `William`), never the company address. Do not commit under the machine global default, and do not change the local setting without the owner.
- `node scripts/check-commits.mjs` checks commits after `.commit-check-base` against those rules (including author email). The procedure for splitting a working tree into commits is the `commit` skill in `.agents/skills/commit/`.
