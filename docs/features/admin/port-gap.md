# Admin: gaps against Port

Status: Draft (audit 2026-11-24 at 1440x900 and 500x900; work tracked under bead long18_github_io-shk)

The owner's rule: every admin screen follows Port's prototype in `/Users/long18/Desktop/Projects/Port/prototypes/admin/` (`index.html` and its siblings, `admin.css`, `admin.js`) and Port `docs/features/admin/`. Where v4 and Port differ, Port wins, except for the host (GitHub Pages, not Vercel), data (real Supabase rows, not the prototype's sample rows), and the **shell chrome** (D84: section tab strip with concave join, not Port's scrolled pill).

Compare any screen with `node scripts/admin-fidelity-shots.mjs <screen>`. It writes Port | v4 pairs to `evidence/admin-fidelity/` and exits 1 when anything spills out of a card or scrolls sideways. The screen names are in `SCREENS` in that script.

## Root cause already fixed

- The experience's `.card` rule in `src/styles/content-layer.css` (`width: min(var(--panel-width), 100%)` and its padding) applied inside the admin. Every admin card shrank to about 400px while its table kept its width, so content spilled out of the card on every screen. `.admin-root .card` in `src/admin/admin-surfaces.css` now resets `width` and `padding`. Do not style admin surfaces with an unscoped class the experience also uses: the experience rule leaks in.

## Gaps by screen

| Screen | Port | v4 now | Bead |
|---|---|---|---|
| Lists (kit) | Sortable headers marked `↕`; `⋮⋮` drag handles on short lists in saved order; Reorder mode for paged lists; detail card beside the list from 80rem, a sheet below; phone cards | Kit supports sort icons, `dragReorder` / `pagedReorder`, pager, and list+detail layout; About Experience and Skills use drag reorder | — |
| Overview | Five metrics: Projects (all live), Featured on Stage 2, Categories, Fields "Coming soon" (with records), Missing Vietnamese. Still "Coming soon" list with cover thumbs and a 6-row pager. Publish card: last build, "Edited since the last build" list, "Publish N changes". Visitors half: four metrics with trends, Trends card, Recent activity | Content half matches Port (shk.8). Edited-since list stays empty until content rows carry `updated_at`. Visitors half matches Port layout; chart and trend values come from local seed traffic, not Port's static numbers | — |
| Projects | Title is an underlined link; featured shows `★ n` order; one year; sort marks; Reorder | List opens `/admin/projects/:id`; Categories unchanged | — |
| Project editor | Its own page: cover, "← Projects", title, meta line, Published switch, Save, Publish site; Basics, Card, Page tabs (dot when a tab has a failing check); draft preview pane on the right (Page, Showcase, Grid, Deck) | Live draft preview (Page/Showcase/Grid/Deck, debounced plain render, Draft·EN/VI toggle); reduced-motion switch not in preview; edited-since-build meta still local-only | — |
| About · Profile | Identity card (names side by side, i18n pairs, avatar dropzone) and Résumé card (segmented Not yet / Upload a PDF / An address, "Coming soon" badge) and Contact card; Save and Discard below | Close; résumé PDF upload and avatar storage still stubbed (path-only) | — |
| About · lists | Experience years "2025 – now"; Skills list with Simple Icons icon, `★` on Stage 3, "41 skills · 16 on Stage 3", group chips with "All" | Close; local `skill.icon` slugs filled to match Port for engine/language/tool rows (marks unchanged for letter-only skills) | — |
| Story · Site text | Keys fixed by code, no New key; VI column is a missing badge; "N missing Vietnamese" badge in the card head | Close; VI filled state is a live badge with a check, not the translated line | — |
| Story · Stage content | One card per stage; stages that follow a flag show what they take (project cards for Shipped, chips for Stack, the full Profile line for Player); only Timeline is a chosen list | Close; Stage 4 reorder is not drag-and-drop yet (Port uses ⋮⋮ sortable rows) | — |
| Insights · Traffic | — | Sign-ups by campaign and shares by entry point still empty until RPC adds those ranks | shk.15 (traffic UI shipped; data gap above) |
| Insights · Journeys | Sessions table (visitor, source, campaign, pages, events, device badge, started); detail beside the list with steps, Stop tracking, Delete data | Matches Port; detail title shows visitor name; page counts need an extra events query (RPC has no pages field) | — |
| Insights · Tracking health | Summary line; events by hour (24 bars); Top events; Silent allowlisted events | Matches Port; refused and rate-limited show — (not stored in DB) | — |
| Game Design · XP rules | Daily cap inline; New rule, Save rules; `⋮⋮` rows; On badge; detail beside the list | Matches Port; rules list still shows kit search (Port has none) | shk.17 |
| Game Design · Levels | Inline inputs, "The last level is the cap." above the table, Save levels, curve bars | Matches Port | shk.17 |
| Game Design · Players | Avatar, LV n, XP, Read, Tried, Last seen, Journey and Reset XP; sortable; pager | Matches Port; `pnpm db:seed-visitors` seeds Read/Tried via `project_opened` / `project_try` awards | — |

## Known gaps

- Shell chrome (D84): v4 uses concave section tabs in the chrome (no duplicate left rail) and keeps the scrolled floating pill for brand/tabs/actions; Port still uses its own top bar and phone sheet. Fidelity pairs for exact Port bar chrome are not a gate.
- The Port prototype's site text keys (`stage.1.title`, …) differ from the keys v4's code defines (`stage.press-start.headline`, …). The admin edits the keys the code defines; renaming keys is content work, not admin work.
- Local Supabase has almost no visitors, sessions or XP rows, so Insights, Players and the Overview's Visitors half need the local sample seed (shk.7) before they can be compared.
- The owner-only migrations `20261124100000_progression_owner.sql` and `20261124110000_tracking_owner.sql` are applied locally only; they need the owner's approval before any remote push.
