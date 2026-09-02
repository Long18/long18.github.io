---
name: commit
description: >-
  Commits work in this repository the way its owner does: plans the split,
  stages named paths or hunks, writes Conventional Commit messages without the
  word "add", runs the commit check and reports. Use when the owner asks to
  commit, to split changes into separate commits ("tách commit"), to write or
  fix a commit message, or to review commits before pushing.
---

# Commit

The rules for messages and staging are in `CLAUDE.md`, section Git. They are not repeated here; read them first. This skill is the procedure.

## 1. Look before staging

1. Commit only because the owner asked, and only what was asked for. If the request does not say which changes, and the tree holds work you did not do, ask which to include.
2. Read the state:
   ```bash
   git status --short
   git diff --stat
   git log --oneline -10
   git config --local user.email
   ```
3. A file changed in the last few minutes that you did not touch belongs to another session. Leave it out, and say so in the report.
4. If `git config --local user.email` prints nothing, stop and ask the owner which address this repository uses. Do not set it yourself.

## 2. Write the plan

Write it before staging anything. Show it to the owner first when it has more than three commits or touches work that is not yours.

```
1. type(scope): subject
   - path/one, path/two
2. type(scope): subject
   - path/three (only the rows for X)
Left out: path/four (another session is writing it)
```

- One topic per commit. If the subject needs "and" to join two unrelated things, it is two commits.
- Order: rules and tooling, then design, then code. A commit should not need a later one to make sense.
- An index row, a status row or a decision row goes in the commit that makes it true, not in a "docs update" at the end.
- Every changed path appears once: in a commit, or under "Left out" with the reason.

## 3. Stage and commit, one at a time

- Whole files: `git add -- <paths>`. A path that holds deletions: `git add -A -- <path>`.
- Compare with the plan before each commit: `git diff --cached --stat`.
- Commit with the message on standard input:
  ```bash
  git commit -q -F - <<'MSG'
  docs(hud): record scroll ruler measurements

  - Tick spacing and label size measured at two widths
  - The narrow layout replaces the ruler with one bar per stage
  MSG
  ```

## 4. Write the subject

Say what is different after the commit, in the reader's terms.

Verbs that replace "add": record, describe, measure, design, cover, show, list, draw, state, import, wire, keep, split, start, seed, pin.

## 5. Check and report

1. `node scripts/check-commits.mjs` must pass for commits after `.commit-check-base`.
2. `node scripts/check-docs.mjs` must still pass when docs changed.
3. `git status --short` is empty, or lists only what the plan left out.
4. Report: `git log --oneline -<n>`, what was left out and why, and that nothing was pushed.

## Never

- Push, tag, merge, stash, `reset --hard`, or force anything.
- `git add -A` or `git add .` at the root; `--no-verify`; a co-author or sign-off trailer.
- Stage anything under `.cursor/`, `.omc/` or an `evidence/` folder.
- Change git settings, or rewrite commits that exist on a remote.
