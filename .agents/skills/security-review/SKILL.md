---
name: security-review
description: Security audit — authentication, authorization, RLS, secrets, supply chain, Edge Functions
---

# Security Review Skill

Security audit workflow for Portfolio v4. Binding: Supabase Agent Skills, CLAUDE.md §Do not touch, security-reviewer agent.

## When to Use
- Pre-deployment security review of any change
- Authentication/authorization changes
- RLS policy creation or modification
- Edge Function security review
- Secret handling verification
- Dependency vulnerability assessment

## Review Scope (Binding: CLAUDE.md §Do not touch)

### Protected Operations (Require Owner Approval)
```
❌ Supabase RLS policies — any creation/modification
❌ Authentication settings — Auth config, providers, templates
❌ Applied migrations — remote push (db:push-remote, db:apply-seed-remote)
❌ Deployment configuration — GitHub Actions secrets, DNS
❌ Production Supabase project — any direct changes
❌ Secret rotation — Edge Function secrets, GitHub tokens
```

## Audit Checklist

### 1. Authentication & Authorization
```
SUPABASE AUTH:
☐ Providers configured correctly (email, OAuth)
☐ Email templates: no info leakage
☐ Redirect URLs: only allowed domains
☐ Session timeout: reasonable (default 1hr)
☐ MFA: encouraged for owner account

JWT HANDLING:
☐ Edge Functions: verify_jwt: true (unless explicit exception)
☐ JWT expiry: short (default 1hr)
☐ Refresh token rotation enabled
☐ No JWT in localStorage (HttpOnly cookies)

SESSION MANAGEMENT:
☐ HttpOnly, Secure, SameSite=Lax cookies
☐ Session invalidated on password change
☐ Concurrent session limit (owner account)
```

### 2. Row Level Security (RLS)
```
ALL TABLES:
☐ RLS ENABLED (ALTER TABLE ... ENABLE ROW LEVEL SECURITY)
☐ Policies follow least privilege
☐ No USING (true) without documented justification
☐ Service role key NEVER in browser code
☐ pgTAP tests for ALL policies (supabase/tests/)

PUBLIC READ POLICIES:
☐ Filter: published = true AND deleted_at IS NULL
☐ No access to draft/unpublished content
☐ No access to admin/analytics tables

OWNER WRITE POLICIES:
☐ USING (auth.uid() = owner_id)
☐ WITH CHECK (auth.uid() = owner_id)
☐ No cross-owner access

ADMIN POLICIES:
☐ USING (auth.role() = 'service_role')
☐ ONLY in Edge Functions
☐ Never in browser code
```

### 3. Edge Function Security
```
REQUIRED:
☐ verify_jwt: true (unless documented exception)
☐ Rate limiting (per IP, per user, per endpoint)
☐ Input validation: Zod schemas on ALL inputs
☐ Output encoding: no XSS vectors
☐ Error handling: no stack traces to client
☐ Structured logging (no secrets in logs)

FORBIDDEN:
❌ COPY FROM PROGRAM
❌ pg_read_file, pg_ls_dir, lo_import
❌ Direct file system access
❌ Process spawning
❌ Unvalidated user input in SQL

SECRETS:
☐ Only via Supabase dashboard (create_edge_function_secret)
☐ Never in code, .env, build output, logs
☐ Rotated periodically
```

### 4. Secrets Management
```
CODE:
❌ No API keys, tokens, passwords in source
❌ No secrets in comments
❌ No secrets in test fixtures (use fake values)

ENV FILES:
❌ .env.local, .env.production NOT committed
✅ .env.example committed (template only)

BUILD OUTPUT:
❌ dist/ contains NO secrets
✅ Verify: grep -r "secret\|key\|token" dist/ → no matches

GITHUB ACTIONS:
✅ Secrets in GitHub Actions secrets (not vars)
✅ No secrets in workflow YAML
✅ Minimal permissions (contents: read, etc.)

SUPABASE:
✅ Edge Function secrets via dashboard only
✅ Service role key only in CI/CD secrets
✅ Anon key only for public read (build-time snapshot)
```

### 5. Supply Chain Security
```
DEPENDENCIES:
☐ npm audit: no critical/high vulnerabilities
☐ pnpm-lock.yaml committed
☐ No unpinned dependencies (no ^, ~ in package.json)
☐ Transitive dependency review for new packages
☐ SBOM generated (optional)

BUILD:
☐ Reproducible builds (same input → same output)
☐ No post-install scripts from untrusted packages
☐ Integrity checks for critical deps
```

### 6. Content Security
```
BUILD-TIME SNAPSHOT:
☐ Public site uses build-time JSON only
☐ NO runtime Supabase calls in public pages
☐ Snapshot generated in CI (not browser)

AD-BLOCKER SAFE (D31):
❌ No 'analytics', 'consent', 'events' in Vite paths
✅ visit-track/, preference-banner/, preference-store, event-allowlist

CSP HEADERS (public/_headers):
☐ script-src 'self' (no inline, no eval)
☐ style-src 'self' 'unsafe-inline' (Tailwind)
☐ img-src 'self' data: https:
☐ font-src 'self' data:
☐ connect-src 'self' (Supabase only in admin)
☐ frame-ancestors 'none'

XSS PREVENTION:
❌ No dangerouslySetInnerHTML with user content
✅ Sanitize any user-generated content
✅ Content-Type: application/json for APIs
```

### 7. Admin Security
```
ACCESS CONTROL:
☐ Owner-only: middleware checks auth.uid() = owner_id
☐ Lazy-loaded at /admin (not in public bundle)
☐ Separate build for admin (separate entry)

FORMS:
☐ Server-side validation (Zod) on all inputs
☐ File upload: type, size, content validation
☐ No direct SQL in admin (use Refine/Supabase client)
```

## Output Format
```markdown
## Security Review: <change-description>

### Scope
Files reviewed: <list>

### Findings
| Severity | Category | File:Line | Issue | Recommendation |
|---|---|---|---|---|
| Critical | Auth | ... | ... | ... |
| High | RLS | ... | ... | ... |
| Medium | Secrets | ... | ... | ... |
| Low | Supply Chain | ... | ... | ... |

### Protected Operations Check
- [ ] No RLS changes without owner approval
- [ ] No auth config changes without owner approval
- [ ] No migration push without owner approval
- [ ] No deployment config changes without owner approval
- [ ] No production Supabase changes
- [ ] No secret rotation without owner approval

### Verdict
- [ ] Approve — no blocking issues
- [ ] Approve with conditions — <list>
- [ ] Reject — blocking issues must be fixed

### Notes
- <additional context>
```

## Quality Gates
```
MUST PASS:
- Security review completed for all changes
- Protected operations not touched (or owner approved)
- npm audit: no critical/high
- RLS enabled on all tables (verified)
- Edge Functions: JWT verify, rate limit, validation
- Secrets: none in code, build, logs
- CSP headers configured
```

## Anti-Patterns (Never)
```
❌ Skipping security review
❌ RLS changes without owner approval
❌ Auth config changes without owner approval
❌ Migration push without owner approval
❌ Secrets in code/env/build/logs
❌ Edge Function without JWT verify
❌ Edge Function without rate limiting
❌ Edge Function without input validation
❌ dangerouslySetInnerHTML with user content
❌ Service role key in browser
```

## Integration with Portfolio v4
- CLAUDE.md §Do not touch: RLS, auth, migrations, deployment, archive, DNS
- D10-D13: Supabase data only, build-time snapshot, GitHub Actions deploy
- D28: Local-only migrations until owner approval
- D31: Ad-blocker safe URLs
- D52: Assets without license don't block deploy (but documented)
- Security-reviewer agent: final gate before deployment