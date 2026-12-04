# Remaining beads (portfolio v4)

Status: Draft

The greenfield shell is on `greenfield/reset`. Do not resume parity epic `a9d`. Stage subjects are `long18_github_io-kd8.9`. Do not push until the owner asks. Inventory: [greenfield-salvage.md](greenfield-salvage.md).

**M6 dev plain routes** (`0lm`) closed 2026-11-23 — `pnpm dev` SSRs `/projects/<slug>/` like prerender. **Loader boot** (`fpw.9`) closed same day.

**M3 code** (schema, admin, project editor sections/blocks/media, snapshot, `publish`) is merged locally; **Parity** (`a9d`) is behind M3 until publish smoke passes. Open beads: **M3** (`63z.3` owner push), **M5** (`ahu`), **M7** (`kyj`), fidelity **`age`**. Remote admin: `pnpm dev:admin-remote` (5174).

**`63z.3` progress:** Actions `VITE_SUPABASE_*` set via `gh`; **`GITHUB_DISPATCH_TOKEN` on Supabase `publish`** (owner 2026-11-23). Remaining: **`pnpm m3:pre-push-check`** → **push `main`** (~141 commits) so GitHub drops legacy `deploy.yml` and runs **Deploy Pages** (`pnpm m3:post-push-check`). Then admin **Publish site** smoke → close **`63z.3`** + epic **`63z`**.

Remote seed smoke (verified 2026-11-23 with `.env.admin-remote.local`): `pnpm db:check-remote-seed` **32/32**; `pnpm content:snapshot` → `source=supabase`; `pnpm m3:local-pipeline` → **32** projects (**10** with sections). GitHub Actions already has `VITE_SUPABASE_*`. After push: `pnpm m3:post-push-check`.

## Close order (M3)

| Order | Bead | Evidence already | You do |
|---|---|---|---|
| 1 | `63z.1` | Ref `puoxwtvjchihwjgnstpg`; remote schema live | Auth redirect `https://long18.github.io/admin`; sign in; `INSERT INTO private.owner` — template `scripts/m3/owner-insert-owner.sql.example` |
| 2 | `63z.2` | Seed counts OK; `pnpm db:check-remote-seed`; `pnpm content:snapshot` → `source=supabase` | Review RLS notes on bead; `bd close 63z.2` |
| 3 | `63z.3` | `publish` deployed; dispatch token on Supabase; Actions `VITE_*` | **Push `main`**; admin **Publish site** smoke (202, workflow run) |
| 4 | `63z` (epic) | All M3 code beads closed | After 1–3: edit row in admin → publish → live site shows change |

Briefs: [63z.1](../orchestration/briefs/long18_github_io-63z.1.md), [63z.2](../orchestration/briefs/long18_github_io-63z.2.md), [63z.3](../orchestration/briefs/long18_github_io-63z.3.md). Runbook: [m3-owner-runbook.md](m3-owner-runbook.md).

## M5

| Bead | You do |
|---|---|
| `ahu.4` | [performance.md](performance.md) §3 on a mid-range phone at `?quality=low`; fill dated row; `bd close ahu.4` |
| `ahu` (epic) | After `ahu.4` |

## Agent scripts (remote smoke)

```bash
pnpm m3:ci-build-smoke  # pages.yml build job locally (snapshot + build)
pnpm m3:local-pipeline  # fixture snapshot → generated JSON with project sections
export VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co
export VITE_SUPABASE_ANON_KEY=<dashboard anon key>
pnpm db:check-remote-seed
pnpm content:snapshot   # expect: source=supabase
pnpm m3:local-pipeline  # again with live rows
```

`pnpm verify` runs `scripts/check-pages-workflow.mjs` so `publish` dispatch, `pages.yml` snapshot env, and build order cannot drift.

## Known gaps

- `.beads/issues.jsonl` can lag live `bd list`; run `bd export` before commit if you track beads in git.
- Until **`main`** is pushed, GitHub has no v4 `pages.yml`; dispatch succeeds only after that push.