# Worker brief — long18_github_io-shk.14

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

Story matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/story.html` on both tabs. `admin.css` "Stage content"; `admin.js` "Site text" (accent) and "Stage 4".

## Gaps to close

- Site text: no New key button (keys are fixed by code; Port's intro says so). Card head "N keys" and a badge "N missing Vietnamese". Columns Key (code), English, VI (a dashed "—" missing badge when empty, else a check-like filled state as Port). Choosing a row opens the detail beside the list: EN/VI pair, the `*accent*` preview, more than one marked word fails validation.
- Stage content: one card per stage in visiting order, numbered circle, title, source badge, Edit. Stages that follow a record or flag are read-only previews: Press start and Player show the Profile line ("Lê Nguyễn Thành Long · Game Engineer in Ho Chi Minh City. …"), Shipped shows the featured projects as Port's three equal pick cards (cover, "1 of 3", title, downloads, Coming soon badge), Stack shows the featured skills as chips. Edit links go to the record or flag. Only Timeline ("Chosen here") is an editable list with the record search box; Explore as Port.
- Keep v4's key names (`stage.press-start.headline`, …): do not rename keys.

## Files you own

`src/admin/story/**`, new `src/admin/admin-story.css`, and `src/admin/admin-editor.css` (only the existing "Story" stage-card rules, moved into `admin-story.css`).

## Check

Screens: `story-site-text story-stage-content`. Existing story tests pass.

## Known gaps

- Needs shk.5 and shk.6 first.
