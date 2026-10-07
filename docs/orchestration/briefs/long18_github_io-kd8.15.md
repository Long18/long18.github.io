# Worker brief — long18_github_io-kd8.15

Status: Draft

## Contract

- Do only this bead. Do not commit, push, or run `bd close`.
- You may edit `src/content/snapshot/generated/en.json` and `vi.json` only.
- Do not edit `src/plain/**` or `src/engine/**`.
- Read `public/archive/**` only. Do not modify it.
- Do not run `supabase link`, `supabase login`, `supabase db push`, or any write against a remote project. Do not delete rows.
- Do not invent a sentence, metric, or image. Every addition must quote a path under `public/archive/` in a one-line comment you cannot put in JSON, so instead list those paths in the report.

## Goal

Fill missing facts and image paths on projects that already exist in the snapshot, using only text and asset paths stated in the archived site.

## Check

`node -e` that the two JSON files parse. Do not run `pnpm verify`.

## Known gaps

- Company-only work that is not in the archive is out of scope for this bead.
