# Worker brief — long18_github_io-shk.12

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The editor's right pane previews the draft, as Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/project-editor.html` (`admin.js` "Preview: the real prototype pages, from the draft") and Port `docs/features/admin/project-editor.md` (draft preview).

## What to build

- `.seg` Page · Showcase · Grid · Deck and the "Draft · EN|VI" label (follows a small EN/VI toggle).
- Page: the plain project page (`src/plain/project-page.tsx` and `src/plain/project/**`) rendered from the unsaved draft, inside a scrollable frame sized like Port's. Showcase, Grid, Deck: the project's card as it appears in those Works views (`src/plain/works/**`).
- The preview updates as fields change (debounced), and never saves.
- If eslint import boundaries forbid `src/admin` importing `src/plain`, stop and ASK which way to go (an iframe of the plain route fed by `postMessage` is the fallback).

## Files you own

New files under `src/admin/projects/editor/preview/`, the placeholder card left by shk.11, and `src/admin/admin-editor.css` (preview rules only).

## Check

Screen: `project-editor` at 1440. Vitest for the draft → page-props mapping.

## Known gaps

- Needs shk.11 first.
