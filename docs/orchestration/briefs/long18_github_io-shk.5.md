# Worker brief — long18_github_io-shk.5

Status: Draft

Read [admin-port-contract.md](admin-port-contract.md) first.

## Goal

The admin shell matches Port: top bar, phone sheet, scrolled pill, page head. Port: `/Users/long18/Desktop/Projects/Port/prototypes/admin/index.html` (the `nav.adm-bar`, `.adm-sheet`, `header.adm-top`), `admin.css` sections "Shell", "The menu on a narrow screen", "Tabs in the page header", "Density", "A narrow window"; `admin.js` "Shell" and "Tabs and segmented choices".

## Gaps to close

- ☰ shows on desktop. Port shows it only below 48rem.
- Density is a text control ("Density: Comfortable"). Port: an icon button `↕` (runeicons), `aria-pressed`, `aria-label="Density: comfortable|compact"`, still remembered (`use-admin-density.ts`).
- Owner shows the email. Port: avatar letter + display name (`profile.display_name`, fallback the email's first letter). Sign out lives in the sheet foot ("Signed in as the owner · Sign out") and in a small owner menu on desktop (`src/components/ui/dropdown-menu.tsx`).
- Radix popups (dialog, dropdown, select) portal to `body`, outside `.admin-root`, so the shadcn tokens in `src/admin/admin-shadcn.css` do not reach them. Scope the tokens so portals get them too (for example `body:has(.admin-root)`), and check a dialog has the paper background.
- `SectionRouteTabs` (`src/admin/kit/section-route-tabs.tsx`) must render exactly Port's `.tabs-head`: title + intro left, `.seg` right; a select below 48rem.

## Files you own

`src/admin/admin-top-bar.tsx`, `src/admin/admin-layout.tsx`, `src/admin/admin-density-switch.tsx`, `src/admin/admin-shell.css`, `src/admin/admin-shadcn.css`, `src/admin/admin-text.ts` (shell keys only), `src/admin/kit/section-route-tabs.tsx`, new files under `src/admin/shell/`.

## Check

Screens: `overview about-profile` (both sizes; also open the ☰ sheet at 500 by hand). Tests: any existing test under `tests/` that renders the top bar (`grep -rl AdminTopBar tests src`).

## Known gaps

- None yet.
