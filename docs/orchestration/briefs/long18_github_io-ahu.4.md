# Owner brief — long18_github_io-ahu.4

Status: Draft

## Bead

`long18_github_io-ahu.4` — M5: device performance pass on lowest tier

## Steps

[performance.md](../../operations/performance.md) §3 on a **mid-range phone** with quality **low**.

1. Open `https://long18.github.io/?experience&quality=low` or local equivalent over LAN.
2. Walk each checklist row; note pass/fail and rough fps if Chrome remote debugging is available.
3. Append a dated results row under §3 in `performance.md` (or tell orchestrator to record it).
4. `bd close long18_github_io-ahu.4` then close epic `long18_github_io-ahu` when pass.

CI policy tests in §2 are already green via `pnpm verify` (bead `ahu.6` closed).

## Known gaps

- Desktop Chrome is not acceptable evidence for this bead.