---
name: release-verification
description: Pre-release verification — build, deploy smoke test, verification checklist
---

# Release Verification Skill

Pre-release verification for Portfolio v4. Binding: `CLAUDE.md` "Definition of done", GitHub Actions, GitHub Pages.

## When to Use
- Pre-push verification of any change
- Pre-deploy verification for `main`
- Release candidate validation
- Post-deploy smoke test

## Verification Checklist

### 1. Local (Pre-Push)
`pnpm verify` runs, in order and all required: `pnpm typecheck` (strict, no `any` outside test fixtures), `pnpm lint` (zero warnings, `no-restricted-imports` for core), `node scripts/check-file-length.mjs` (no file over 200 lines), `pnpm test:unit` (new code covered), `node scripts/check-pages-workflow.mjs`, `pnpm build` (Vite build, prerender, admin bundle separate), `node scripts/check-prerender.mjs`, `node scripts/check-admin-split.mjs`, `node scripts/check-archive.mjs`, `node scripts/check-docs.mjs` (Status, Known gaps, README index, relative links), `node scripts/check-feature-gates.mjs`.

Then, separately:
- `node scripts/check-commits.mjs`: conventional commits, no "add", repository author address, linear history (no merges)
- `pnpm test:a11y` after the build: Playwright + axe on `dist/`, 0 violations, both locales (en, vi)

### 2. CI (GitHub Actions)
- `.github/workflows/verify.yml` (pull request, push to `main`): `node scripts/check-feature-gates.mjs`, `pnpm verify`, then Chromium install and `pnpm test:a11y` (`@webgl` specs skipped, D50)
- `.github/workflows/lint.yml` (pull request, push): `pnpm lint`
- All jobs pass before anything lands on `main`

### 3. Deploy (GitHub Pages)
`.github/workflows/pages.yml` runs on push to `main` and on `workflow_dispatch` (the publish trigger): `pnpm content:snapshot`, build, deploy to GitHub Pages (long18.github.io).

Smoke test after deploy:
- [ ] Homepage loads (plain mode); the experience loads (WebGL)
- [ ] Gate interaction works; scroll through stages
- [ ] Locale switch (EN/VI)
- [ ] Plain pages: /about/, /projects/, /contact/, /versions/
- [ ] Admin at /admin (owner only)
- [ ] No console errors
- [ ] Lighthouse ≥90 for Performance, Accessibility, Best Practices, SEO (DevTools panel, or `npx lighthouse` ad hoc; it is not a dependency)

### 4. Content
- `src/content/snapshot/generated/en.json` and `src/content/snapshot/generated/vi.json` exist and hold profile, projects, story, explore map, versions
- Published content only; i18n keys present for all user-facing text
- Admin: /admin loads lazily; owner sign-in works; Publish triggers GitHub Actions; edits appear in the next build

### 5. Performance
Budgets and method: `.agents/skills/performance-audit/SKILL.md` (bundle, Core Web Vitals, WebGL per tier, no leaks on stage cycle).

### 6. Security
Checklist: `.agents/skills/security-review/SKILL.md` (no secrets in `dist/`, CSP decision, RLS on all tables, Edge Functions verify JWT, rate limit and validate, owner-only admin, build-time snapshot only).

## Release Process

### Standard Release (Push to Main)
1. Developer: `pnpm verify` locally, all pass
2. Developer: push `main` (owner asks first; rebase, never merge)
3. CI: `.github/workflows/verify.yml` passes
4. CI: `.github/workflows/pages.yml` deploys
5. Smoke test; owner checks the live site

### Publish-Triggered Release (Content Change)
1. Owner edits content in /admin and clicks Publish
2. Admin calls the `publish-workflow` Edge Function
3. The Edge Function triggers `.github/workflows/pages.yml` (`workflow_dispatch`)
4. Smoke test; owner checks the live site

### Rollback
- Deploy fails: the Pages workflow shows the failure; owner reverts the commit (`git revert`), pushes, verifies.
- Content issue: owner fixes it in /admin and publishes again.

## Output Format
```markdown
## Release Verification: <version/commit>

### Local
- pnpm verify: pass/fail (<failing step>)
- check-commits: pass/fail
- test:a11y: pass/fail

### CI
- verify.yml: pass/fail
- lint.yml: pass/fail
- pages.yml: pass/fail

### Deploy Smoke Test
- Homepage / Experience / Gate / Stages scroll / Locale switch: pass/fail
- Plain pages / Admin: pass/fail
- Console errors: none / <list>
- Lighthouse: pass/fail (≥90 all)

### Content
- Snapshot en / vi: pass/fail
- Published only / i18n complete: pass/fail

### Performance
- Bundle / Core Web Vitals / WebGL / Memory: pass/fail

### Security
- No secrets in dist / CSP / RLS / Edge Functions: pass/fail

### Verdict
- [ ] Release approved
- [ ] Release blocked — <reasons>
```

## Quality Gates
Blocking: `pnpm verify`; CI `.github/workflows/verify.yml`; deploy smoke test; security checklist; performance budgets.
Non-blocking (warn): Lighthouse below 90; bundle size up more than 10%; new dependencies.

## Anti-Patterns (Never)
- Pushing without a local `pnpm verify`
- Landing a change with failing CI
- Deploying without a smoke test, or with console errors
- Skipping the a11y test or the security checklist
- Bypassing hooks with `--no-verify`
- Force pushing to `main`

## References
- D11: build-time content snapshot
- D12: GitHub Pages host, Actions deploy
- D13: Publish → Edge Function → GitHub Actions
- D50: `@webgl` experience tests run locally only; CI runs a11y and navigation
