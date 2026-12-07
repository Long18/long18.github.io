---
name: security-review
description: Security audit — authentication, authorization, RLS, secrets, supply chain, Edge Functions
---

# Security Review Skill

Security audit rules and workflow for Portfolio v4. Used by the `security-reviewer` agent. Binding: `CLAUDE.md` ("Do not touch without the owner's approval") and the Supabase agent skills.

## When to Use
- Pre-deployment security review of any change
- Authentication/authorization changes
- RLS policy creation or modification
- Edge Function security review
- Secret handling verification
- Dependency vulnerability assessment

## Review Scope (Binding: CLAUDE.md "Do not touch without the owner's approval")

### Protected Operations (Require Owner Approval)
```
❌ Supabase RLS policies — any creation/modification
❌ Authentication settings — Auth config, providers, templates
❌ Applied migrations — remote push (db:push-remote, db:apply-seed-remote)
❌ Deployment configuration — GitHub Actions secrets, DNS
❌ Production Supabase project — any direct changes
❌ Secret rotation — Edge Function secrets, GitHub tokens
```

## Workflow
1. Read the changes to review (diff or file list).
2. Read `docs/foundation/architecture.md` for data-flow boundaries and `docs/foundation/governance.md` for approval boundaries.
3. Check decisions D10 to D13 (Supabase, host, publish), D28 (local-only migrations), D31 (ad-blocker-safe URLs).
4. Run `mcp__supabase__get_advisors` with type `security`.
5. Audit RLS on all tables and every Edge Function (JWT verify, rate limit, input validation, no server-side file or OS access).
6. Check for secrets in code, `.env*` files, build output and GitHub Actions logs.
7. Run `pnpm audit` for known vulnerabilities.
8. Report in the format in `.claude/agents/security-reviewer.md`.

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
☐ HttpOnly, Secure, SameSite=Lax cookies; invalidated on password change; concurrent session limit (owner account)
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
☐ USING (auth.role() = 'service_role'), only in Edge Functions, never in browser code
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
❌ No API keys, tokens or passwords in source, comments or test fixtures (use fake values)
❌ .env.local, .env.production not committed; ✅ .env.example committed (template only)
❌ dist/ holds no secrets: grep -r "secret\|key\|token" dist/ finds nothing
✅ GitHub Actions: secrets in Actions secrets (not vars), none in workflow YAML, minimal permissions (contents: read)
✅ Supabase: Edge Function secrets via dashboard only; service role key only in CI/CD secrets; anon key only for public read (build-time snapshot)
```

### 5. Supply Chain Security
```
DEPENDENCIES:
☐ pnpm audit: no critical/high vulnerabilities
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

CSP:
☐ GitHub Pages cannot set response headers; a CSP can only be a
  <meta http-equiv="Content-Security-Policy"> in index.html (none today)
☐ If one is added: script-src 'self' (no inline, no eval);
  style-src 'self' 'unsafe-inline' (Tailwind); img-src 'self' data: https:;
  font-src 'self' data:; connect-src 'self' (Supabase only in admin)
☐ frame-ancestors is ignored in a meta CSP; framing cannot be blocked on Pages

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

## Constraints
- Never implement code: review and report only.
- Never modify Supabase Auth settings, RLS or applied migrations.
- Always escalate RLS changes, auth config and secret rotation to the owner.

## Quality Gates
```
MUST PASS:
- Security review completed for all changes
- Protected operations not touched (or owner approved)
- pnpm audit: no critical/high
- RLS enabled on all tables (verified)
- Edge Functions: JWT verify, rate limit, validation
- Secrets: none in code, build, logs
- CSP decision recorded (meta tag or none)
```

## Integration with Portfolio v4
- CLAUDE.md "Do not touch without the owner's approval": RLS, auth, migrations, deployment, archive, DNS
- D10-D13: Supabase data only, build-time snapshot, GitHub Actions deploy
- D28: Local-only migrations until owner approval
- D31: Ad-blocker safe URLs
- D52: Assets without license don't block deploy (but documented)
- Security-reviewer agent: final gate before deployment