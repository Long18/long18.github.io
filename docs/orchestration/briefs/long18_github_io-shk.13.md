# Worker brief — long18_github_io-shk.13

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

About matches Port `/Users/long18/Desktop/Projects/Port/prototypes/admin/about.html` on all four tabs (`?tab=profile|experience|education|skills`). `admin.js` "Skill icon", "Rows in a list", "English and Vietnamese side by side".

## Gaps to close

- Profile: grid of Identity (left, full height) and Résumé + Contact (right) cards, as Port. Identity: Display name and Full name side by side; Role, Location, Statement as EN/VI pairs (empty VI side marked as Port's dashed accent box); Avatar as the media dropzone ("No avatar", "Drop an image or click to choose…") using `src/admin/media/media-field.tsx` with images only. Résumé: `.seg` Not yet · Upload a PDF · An address (only one of `resume_path` / `resume_url`), "Coming soon" badge in the head when empty, the yellow note. Contact: Email, Links rows (⋮⋮, label, URL, ✕, "Add link"). Save and Discard changes below the grid.
- Experience: columns ⋮⋮, Company, Role, Years ("2025 – now" style, years only), Languages (VI missing badge). Detail beside the list per Port's field order.
- Education: same pattern with Port's columns.
- Skills: head "N skills · M on Stage 3"; chips All · Engine · Language · Tool · Principle · Soft skill; columns ⋮⋮, Icon (the Simple Icons mark, or the letters), Name, Group, On Stage 3 (`★` filled when featured). Form previews the icon as typed; an unknown Simple Icons name blocks Save (Port `admin.js`).
- Intro lines and buttons (New entry, New skill, Publish site) as Port.

## Files you own

`src/admin/about/**`, new `src/admin/admin-about.css`.

## Check

Screens: `about-profile about-experience about-education about-skills`. Existing about tests (`grep -rl about tests src --include='*.test.*'`) pass; add one for the years format and the icon-name check.

## Known gaps

- Needs shk.5 and shk.6 first.
