# Worker brief — long18_github_io-shk.8

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The Overview's top half matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/index.html` from the page head down to the end of the Publish card. `admin.css` section "Overview".

## Gaps to close

- Page head: "Overview" / "Content, publishing and visitors." with View the site ↗ and Publish site.
- `adm-subhead` "Content" with "All projects →".
- Five metric cards in Port's order and labels: Projects (count, trend badge "all live" when every project is published, else "N drafts"), Featured on Stage 2 (count of `project.featured`), Categories, Fields "Coming soon" (empty field count, trend "N records"), Missing Vietnamese (empty `vi` sides across i18n fields, trend "fields"). Each card links where Port links.
- Still "Coming soon": title, sub "Published, with empty fields (D46)", rows with cover thumb (or the letter avatar), name, `code` kind, one badge per empty field (or "N empty" when more than about 4), Edit; pager of 6 (compact).
- Publish site card: sub "Last build <time>" (latest publish request), badge "GitHub Actions", note "Edited since the last build", rows of records whose `updated_at` is after it (thumb, name, kind, relative time, Edit), and "Publish N changes" as the card action. When nothing changed: the button reads "Publish site" and the list is empty.
- Phone: metrics two per row, cards stack, as in Port at 500.

## Files you own

`src/admin/overview/**`, `src/admin/overview-page.tsx`, a new `src/admin/admin-overview.css`.

## Check

Screen: `overview`. Vitest for the new pure helpers (missing-Vietnamese count, edited-since selection) next to `overview-counts.ts`.

## Known gaps

- The Visitors half is bead shk.9.
