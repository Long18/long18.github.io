# Worker brief — long18_github_io-shk.17

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Game Design matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/game-design.html` on its three tabs. Port `docs/features/progression/README.md` §6–7. Partial code exists in `src/admin/game-design/` (from a stopped run): keep what matches, fix the rest.

## Gaps to close

- XP rules: row "Daily cap per visitor [500] XP" left, New rule and Save rules right. Card "7 rules · about 1,500 XP in all". Columns ⋮⋮, Rule, Event(s) as code, XP, Counted, Cap ("10 XP a project" or "—"), Status badge (On/Off). Choosing a row opens the detail beside the list with Port's fields (key, label EN/VI, event names rows, XP, counted, cap, enabled). New rule opens the kit's create dialog.
- Levels: note "The last level is the cap." left and Save levels right; inline inputs in the table (XP needed, Title, Title (VI) with "Vietnamese" placeholder); Curve column as a bar (Port `admin.js` "Levels"), not a percent. Validation: level 1 needs 0 XP, XP rises with level.
- Players: card "Signed-in visitors" + search; columns Player (avatar letter + name), Level ("LV 3"), XP, Read, Tried, Last seen, then Journey (links to Insights → Journeys filtered to that visitor) and Reset XP (confirm, then `owner_reset_player_xp`). Sortable Level, XP, Read, Tried; pager.

## Files you own

`src/admin/game-design/**`, new `src/admin/admin-game-design.css`, `src/admin/admin-app.tsx` (the game-design route element only).

## Check

Screens: `game-rules game-levels game-players`. `pnpm exec vitest run src/admin/game-design`.

## Known gaps

- With the shk.7 sample rows, `game-players` at 500 spills (spill=72): the Players table must use the kit's phone cards.
- Needs shk.5, shk.6 and shk.7 first.
