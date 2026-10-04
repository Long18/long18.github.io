# Worker brief — long18_github_io-581.2

Status: Draft

## Worker contract

Same contract block as `long18_github_io-kab.19.11`. Non-thinking model. Do not commit unless the owner asked in the same session.

## Bead

`long18_github_io-581.2` — Commit slice: camera framing and director

## Steps

1. Claim: `bd update long18_github_io-581.2 --claim`
2. Read commit paths in `docs/orchestration/handoff-framing-commits.md` § commit 1
3. Stage only those paths; message `feat(camera): frame subjects from the DOM slot and radius`
4. `pnpm verify`
5. Report METRICS; ASK if verify fails when this slice is committed alone

## Known gaps

- Partial-tree verify may fail until later slices land; report honestly and stop.