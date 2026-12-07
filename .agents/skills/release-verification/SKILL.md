---
name: release-verification
description: Pre-release verification — build, deploy smoke test, verification checklist
---

# Release Verification Skill

Pre-release verification workflow for Portfolio v4. Binding: CLAUDE.md Definition of Done, GitHub Actions, GitHub Pages.

## When to Use
- Pre-merge verification for any PR
- Pre-deploy verification for main branch
- Release candidate validation
- Post-deploy smoke test

## Verification Checklist

### 1. Local Verification (Pre-Push)
```
COMMANDS (run in order, ALL must pass):

1. pnpm typecheck
   - Strict TypeScript, no errors
   - No 'any' (except test fixtures)

2. pnpm lint
   - Zero warnings (--max-warnings 0)
   - Includes no-restricted-imports for core

3. pnpm test:unit
   - All Vitest tests pass
   - Coverage: new code covered

4. pnpm build
   - Vite build succeeds
   - Content snapshot generated
   - Admin bundle separate
   - dist/ output valid

5. node scripts/check-file-length.mjs
   - No file >200 lines

6. node scripts/check-docs.mjs
   - All docs have Status, Known gaps, README index
   - All relative links valid

7. node scripts/check-commits.mjs
   - Conventional commits
   - No "add" in messages
   - Author email: us.thanhlong18@gmail.com
   - Linear history (no merges)

8. pnpm test:a11y
   - After build
   - Playwright + axe on dist/
   - 0 violations
   - Both locales (en, vi)
```

### 2. CI Verification (GitHub Actions)
```
WORKFLOW: .github/workflows/verify.yml

TRIGGERS:
- Pull request
- Push to main

JOBS:
- typecheck
- lint
- test:unit
- build
- check-file-length
- check-docs
- check-commits
- test:a11y (after build)

REQUIRED: ALL jobs pass before merge
```

### 3. Deploy Verification (GitHub Pages)
```
WORKFLOW: .github/workflows/pages.yml

TRIGGERS:
- Push to main (after verify passes)
- workflow_dispatch (publish trigger)

DEPLOY:
- Build artifact from verify
- Deploy to GitHub Pages
- Custom domain: long18.github.io

SMOKE TEST (post-deploy):
- [ ] Homepage loads (plain mode)
- [ ] Experience loads (WebGL) at /?experience
- [ ] Gate interaction works
- [ ] Scroll through stages
- [ ] Locale switch (EN/VI)
- [ ] Plain pages: /about/, /projects/, /contact/, /versions/
- [ ] Admin accessible at /admin (owner only)
- [ ] No console errors
- [ ] Lighthouse: Performance ≥90, A11y ≥90, Best Practices ≥90, SEO ≥90
```

### 4. Content Verification
```
SNAPSHOT (build-time):
- src/content/snapshot/generated/en.json exists
- src/content/snapshot/generated/vi.json exists
- Both have: profile, projects, story, exploreMap, versions
- Projects have published content only
- i18n keys present for all user-facing text

ADMIN:
- /admin loads (lazy)
- Owner authentication works
- Publish action triggers GitHub Actions
- Content edits reflect in next build
```

### 5. Performance Verification
```
BUDGETS (from performance-audit skill):
- Initial JS ≤150KB gzipped
- Three.js chunk ≤100KB gzipped (dynamic)
- LCP plain ≤2.5s
- LCP experience ≤4s
- INP ≤200ms
- CLS ≤0.1
- WebGL frame budget met (all tiers)
- Memory: no leaks on stage cycle
```

### 6. Security Verification
```
CHECKLIST (from security-review skill):
- No secrets in dist/
- CSP headers via public/_headers
- RLS enabled on all tables
- Edge Functions: JWT verify, rate limit, validation
- Admin: owner-only access
- Build-time snapshot only (no runtime Supabase)
```

## Release Process

### Standard Release (Push to Main)
```
1. Developer: pnpm verify (local) → all pass
2. Developer: git push origin main
3. CI: verify.yml runs → all pass
4. CI: pages.yml runs → deploy to GitHub Pages
5. Deploy: smoke test (manual or automated)
6. Owner: verify live site
```

### Publish-Triggered Release (Content Change)
```
1. Owner: edits content in /admin
2. Owner: clicks "Publish" in admin
3. Admin: calls publish-workflow Edge Function
4. Edge Function: triggers GitHub Actions workflow_dispatch
5. GitHub Actions: runs verify.yml → pages.yml
6. Deploy: smoke test
7. Owner: verify live site
```

### Rollback
```
IF DEPLOY FAILS:
1. GitHub Actions: pages.yml shows failure
2. Owner: reverts commit (git revert)
3. Push revert → new deploy
4. Verify

IF CONTENT ISSUE:
1. Owner: fixes content in /admin
2. Owner: clicks "Publish"
3. New deploy triggers automatically
```

## Output Format
```markdown
## Release Verification: <version/commit>

### Local Verification
- typecheck: ✅/❌
- lint: ✅/❌
- test:unit: ✅/❌
- build: ✅/❌
- check-file-length: ✅/❌
- check-docs: ✅/❌
- check-commits: ✅/❌
- test:a11y: ✅/❌

### CI Verification
- verify.yml: ✅/❌
- pages.yml: ✅/❌

### Deploy Smoke Test
- Homepage: ✅/❌
- Experience: ✅/❌
- Gate: ✅/❌
- Stages scroll: ✅/❌
- Locale switch: ✅/❌
- Plain pages: ✅/❌
- Admin: ✅/❌
- Console errors: ✅/❌ (none)
- Lighthouse: ✅/❌ (≥90 all)

### Content
- Snapshot en: ✅/❌
- Snapshot vi: ✅/❌
- Published only: ✅/❌
- i18n complete: ✅/❌

### Performance
- Bundle budgets: ✅/❌
- Core Web Vitals: ✅/❌
- WebGL budgets: ✅/❌
- Memory: ✅/❌

### Security
- No secrets in dist: ✅/❌
- CSP headers: ✅/❌
- RLS enabled: ✅/❌
- Edge Functions secure: ✅/❌

### Verdict
- [ ] Release approved
- [ ] Release blocked — <reasons>
```

## Quality Gates
```
BLOCKING (must pass):
- pnpm verify (all gates)
- CI verify.yml (all jobs)
- Deploy smoke test
- Security checklist
- Performance budgets

NON-BLOCKING (warn only):
- Lighthouse scores <90
- Bundle size increase >10%
- New dependencies added
```

## Anti-Patterns (Never)
```
❌ Pushing without local pnpm verify
❌ Merging PR with failing CI
❌ Deploying without smoke test
❌ Skipping a11y test
❌ Skipping security checklist
❌ Bypassing CI with --no-verify
❌ Force pushing to main
❌ Deploying with console errors
```

## Integration with Portfolio v4
- CLAUDE.md Definition of Done: pnpm verify passes
- GitHub Actions: verify.yml + pages.yml
- D12: GitHub Pages host, Actions deploy
- D13: Publish → Edge Function → GitHub Actions
- D11: Build-time content snapshot
- D50: Experience @webgl tests local only; CI runs a11y only
- Performance budgets: operations/performance.md, fidelity.md