# Remaining beads (portfolio v4)

Status: Draft

Four open beads block closing epics **M3** (`63z`) and **M5** (`ahu`). **`63z.1`** and **`63z.2`** closed 2026-11-23. Remote admin: `pnpm dev:admin-remote` (5174).

**`63z.3` progress:** Actions `VITE_SUPABASE_*` set via `gh` (2026-11-23). Still: `GITHUB_DISPATCH_TOKEN` on Supabase `publish`; **push `main`** so `.github/workflows/pages.yml` exists on GitHub (`repository_dispatch` type `publish`). Then admin **Publish site** smoke → close **`63z.3`** + epic **`63z`**.

Remote seed smoke: `pnpm db:check-remote-seed` expects **32** projects (not 26); `pnpm content:snapshot` with remote env logs `source=supabase`. After push: `pnpm m3:post-push-check`.

## Close order (M3)

| Order | Bead | Evidence already | You do |
|---|---|---|---|
| 1 | `63z.1` | Ref `puoxwtvjchihwjgnstpg`; remote schema live | Auth redirect `https://long18.github.io/admin`; sign in; `INSERT INTO private.owner` — template `scripts/m3-owner-insert-owner.sql.example` |
| 2 | `63z.2` | Seed counts OK; `pnpm db:check-remote-seed`; `pnpm content:snapshot` → `source=supabase` | Review RLS notes on bead; `bd close 63z.2` |
| 3 | `63z.3` | `publish` v1 deployed; token unset → 500 | PAT + `GITHUB_DISPATCH_TOKEN`; Actions `VITE_SUPABASE_*`; admin **Publish site** smoke |
| 4 | `63z` (epic) | All M3 code beads closed | After 1–3: edit row in admin → publish → live site shows change |

Briefs: [63z.1](../orchestration/briefs/long18_github_io-63z.1.md), [63z.2](../orchestration/briefs/long18_github_io-63z.2.md), [63z.3](../orchestration/briefs/long18_github_io-63z.3.md). Runbook: [m3-owner-runbook.md](m3-owner-runbook.md).

## M5

| Bead | You do |
|---|---|
| `ahu.4` | [performance.md](performance.md) §3 on a mid-range phone at `?quality=low`; fill dated row; `bd close ahu.4` |
| `ahu` (epic) | After `ahu.4` |

## Agent scripts (remote smoke)

```bash
export VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co
export VITE_SUPABASE_ANON_KEY=<dashboard anon key>
pnpm db:check-remote-seed
pnpm content:snapshot   # expect: source=supabase
```

## Known gaps

- `.beads/issues.jsonl` can lag live `bd list`; run `bd export` before commit if you track beads in git.
- Until Actions secrets exist, production Pages builds still use the committed fixture.