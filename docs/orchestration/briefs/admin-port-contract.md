# Admin worker contract (Port fidelity)

Status: Draft

Every brief for a child of bead `long18_github_io-shk` points here. Read this file, then your brief, then nothing else beyond the files they name.

## Source of truth

- Port prototype, read-only: `/Users/long18/Desktop/Projects/Port/prototypes/admin/` (`<screen>.html`, `admin.css`, `admin.js`). Open the `.html` in a browser to see behaviour.
- Port spec, read-only: `/Users/long18/Desktop/Projects/Port/docs/features/admin/README.md` (and `project-editor.md` for the editor).
- Gap audit: `docs/features/admin/port-gap.md`.
- Copy layout, structure, class names, labels and the intro lines word for word from the Port `.html`. Data comes from Supabase, not from the prototype's sample rows. Port's "Vercel" reads "GitHub Actions" here.
- Do not invent UI that Port does not show. Do not "improve" Port. If Port and this brief disagree, stop and ask.
- **Shell exception (D84):** the admin chrome uses a concave section tab strip (no left sidebar) and still floats as a pill on scroll. Do not treat exact Port bar/pill pixel pairs as a gate for the chrome. Section screens still follow Port inside `.adm-main`.

## Rules

- Do only your bead. Do not commit, push, or run `bd close`. Never revert or `git checkout` files you did not change: the tree holds other uncommitted work.
- Edit only the paths your brief lists under **Files you own**. Anything else you need: write it under **ASK**.
- Styles: port the matching rules from Port `admin.css` into the CSS file your brief names, scoped under `.admin-root` (unscoped classes collide with the experience's `.card`, `.chip`, `.btn`). Use the existing tokens (`--space-*`, `--color-*`, `--text-*`, `--radius-*`).
- Load a new CSS file with a JS `import` from the section's component. Do not `@import` CSS in the middle of another CSS file: browsers drop it, and the screen renders unstyled while the fidelity script still exits 0.
- Interface text lives in the section's `*-text.ts` file, never inline in JSX.
- Icons: named imports from `runeicons-react` where Port uses a glyph for a control (`☰`, `↕`, `✕`, `→`). Skill brand marks use `simple-icons`.
- One component per file; every file at most 200 lines; kebab-case files.
- Forms keep using `src/admin/kit/use-zod-form.ts` and the zod schemas in `src/content/schema/`.
- No new packages. No changes to row-level security or applied migrations.
- Long runs get a watchdog (no `timeout` on this Mac): `perl -e 'alarm 600; exec @ARGV' <command>`.

## Check (every bead)

1. The dev server must already be running (`pnpm dev`). Do not start a second one. Local Supabase must be up (`pnpm db:start`).
2. `node scripts/admin-fidelity-shots.mjs <your screens>` (set `ADMIN_BASE` if the server is not on port 5173). Open each `evidence/admin-fidelity/<screen>-<size>-pair.png` and compare with Port. The script must exit 0 for your screens: nothing spills from a card and nothing scrolls sideways.
3. `pnpm exec eslint --max-warnings 0 src/admin`, `pnpm exec tsc --noEmit`, `node scripts/check-file-length.mjs`, and `pnpm exec vitest run <tests your brief names>`. Do not run `pnpm verify` or `pnpm build`.
4. Update the row for your screen in `docs/features/admin/port-gap.md` (what is left, or remove the gap) and `docs/features/admin/README.md` where behaviour changed. Run `node scripts/check-docs.mjs`.

## Report

Write it to `docs/orchestration/reports/<bead id>.md`, starting with `# Worker report — <bead id>`, a blank line and `Status: pass|fail`, and ending with a `## Known gaps` section; add a row for it to `docs/orchestration/reports/README.md`. `node scripts/check-docs.mjs` must pass. Scripts under `scripts/` also obey the 200-line limit.

```
STATUS: pass|fail
BEAD: <id>
FILES: <paths>
COMMANDS: <commands run>
METRICS:
- fidelity: pass|fail (<screens>)
- typecheck: pass|fail
- lint: pass|fail
- unit: pass|fail
NOTES: ≤5 bullets (what still differs from Port, with the reason)
ASK: <one question or none>
```

## Known gaps

- The fidelity script compares by eye; it does not diff pixels.
