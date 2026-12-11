BEGIN;

SELECT plan(19);

\set owner_id 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
\set visitor_id 'dddddddd-dddd-dddd-dddd-dddddddddddd'

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES
  ('00000000-0000-0000-0000-000000000000', :'owner_id'::uuid, 'authenticated', 'authenticated',
   'owner-audit@example.com', crypt('test', gen_salt('bf')), now(), now(), now()),
  ('00000000-0000-0000-0000-000000000000', :'visitor_id'::uuid, 'authenticated', 'authenticated',
   'visitor-audit@example.com', crypt('test', gen_salt('bf')), now(), now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO private.owner (user_id) VALUES (:'owner_id'::uuid) ON CONFLICT (user_id) DO NOTHING;

-- The owner edits a category: create, rename, delete.
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
INSERT INTO public.category (id, slug, label, sort, published) VALUES ('cat-audit', 'cat-audit', '{"en":"Before"}', 90, true);
UPDATE public.category SET label = '{"en":"After"}', sort = 91 WHERE id = 'cat-audit';

SELECT results_eq(
  $$ SELECT operation, actor_role, changed_fields FROM public.audit_log
     WHERE table_name = 'category' AND record_key = '{"id":"cat-audit"}' ORDER BY id $$,
  $$ VALUES ('INSERT', 'owner', NULL::text[]), ('UPDATE', 'owner', ARRAY['label', 'sort']) $$,
  'owner insert and update are logged with the changed fields'
);

-- Revert the UPDATE: label and sort come back.
SELECT isnt(
  public.owner_audit_revert((SELECT id FROM public.audit_log WHERE table_name = 'category' AND operation = 'UPDATE')),
  NULL,
  'revert returns the new entry'
);
SELECT results_eq(
  $$ SELECT label ->> 'en', sort FROM public.category WHERE id = 'cat-audit' $$,
  $$ VALUES ('Before', 90) $$,
  'revert of an update restores the old values'
);
SELECT is(
  (SELECT count(*)::int FROM public.audit_log
   WHERE reverted_from = (SELECT id FROM public.audit_log WHERE table_name = 'category' AND operation = 'UPDATE' AND reverted_from IS NULL)),
  1,
  'the revert is logged and points at the entry'
);
SELECT throws_ok(
  $$ SELECT public.owner_audit_revert((SELECT id FROM public.audit_log WHERE table_name = 'category' AND operation = 'UPDATE' AND reverted_from IS NULL)) $$,
  '22023', 'audit_already_reverted', 'an entry reverts once'
);

-- Delete, then revert the DELETE: the row is back.
DELETE FROM public.category WHERE id = 'cat-audit';
SELECT public.owner_audit_revert((SELECT id FROM public.audit_log WHERE table_name = 'category' AND operation = 'DELETE'));
SELECT is((SELECT label ->> 'en' FROM public.category WHERE id = 'cat-audit'), 'Before', 'revert of a delete inserts the row again');

-- Revert the first INSERT: the row is gone.
SELECT public.owner_audit_revert((SELECT min(id) FROM public.audit_log WHERE table_name = 'category' AND operation = 'INSERT'));
SELECT is((SELECT count(*)::int FROM public.category WHERE id = 'cat-audit'), 0, 'revert of an insert deletes the row');

SELECT is(
  (SELECT count(*)::int FROM public.audit_feed WHERE source = 'data' AND table_name = 'category' AND reverted_by IS NOT NULL),
  3,
  'the feed marks the reverted entries'
);

-- A composite key (stage_content) reverts too.
INSERT INTO public.stage_content (stage_id, slot, ref_table, ref_id, sort) VALUES ('s-audit', 'a', 'project', 'p', 1);
UPDATE public.stage_content SET sort = 2 WHERE stage_id = 's-audit';
SELECT public.owner_audit_revert((SELECT id FROM public.audit_log WHERE table_name = 'stage_content' AND operation = 'UPDATE'));
SELECT is((SELECT sort FROM public.stage_content WHERE stage_id = 's-audit'), 1, 'revert by a composite key');

-- A visitor's own rows: logged as the user; a visit (last_seen_at alone) is not.
RESET ROLE;
SET request.jwt.claims TO '{"sub": "dddddddd-dddd-dddd-dddd-dddddddddddd", "role": "authenticated"}';
INSERT INTO public.visitor_profile (user_id, display_name) VALUES (:'visitor_id'::uuid, 'Visitor');
UPDATE public.visitor_profile SET last_seen_at = now() + interval '1 minute' WHERE user_id = :'visitor_id'::uuid;
SELECT results_eq(
  $$ SELECT operation, actor_role, subject_id FROM public.audit_log WHERE table_name = 'visitor_profile' $$,
  $$ VALUES ('INSERT', 'user', 'dddddddd-dddd-dddd-dddd-dddddddddddd'::uuid) $$,
  'visitor insert is logged as the user; a last_seen_at update is not'
);

-- A visitor setting audit.revert_of does not mark their change as a revert.
SELECT set_config('audit.revert_of', (SELECT min(id) FROM public.audit_log)::text, true);
UPDATE public.visitor_profile SET display_name = 'Renamed' WHERE user_id = :'visitor_id'::uuid;
SELECT set_config('audit.revert_of', '', true);
SELECT is(
  (SELECT reverted_from FROM public.audit_log WHERE table_name = 'visitor_profile' AND operation = 'UPDATE'),
  NULL::bigint,
  'a visitor cannot forge reverted_from'
);

SET LOCAL ROLE authenticated;
SELECT is((SELECT count(*)::int FROM public.audit_feed), 0, 'a visitor reads no entries');
SELECT throws_ok(
  $$ SELECT public.owner_audit_revert(1) $$, '42501', 'not_owner', 'a visitor cannot revert'
);
SELECT throws_ok(
  $$ SELECT public.owner_audit_delete(NULL, NULL, now()) $$, '42501', 'not_owner', 'a visitor cannot delete entries'
);

SET LOCAL ROLE anon;
SELECT throws_ok($$ SELECT 1 FROM public.audit_feed $$, '42501', NULL, 'anon cannot read the feed');

-- Deleting the account takes the visitor's entries with it, and logs nothing about them.
RESET ROLE;
DELETE FROM auth.users WHERE id = :'visitor_id'::uuid;
SELECT is(
  (SELECT count(*)::int FROM public.audit_log WHERE table_name = 'visitor_profile'),
  0,
  'account deletion removes the visitor''s entries'
);

-- The owner deletes entries: they go, and one entry says how many.
SET request.jwt.claims TO '{"sub": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "role": "authenticated"}';
SET LOCAL ROLE authenticated;
SELECT is(
  public.owner_audit_delete((SELECT array_agg(id) FROM public.audit_log WHERE table_name = 'stage_content'), NULL),
  3,
  'delete returns the count'
);
SELECT results_eq(
  $$ SELECT table_name, (old_data ->> 'entries')::int FROM public.audit_log WHERE table_name IN ('stage_content', 'audit_log') $$,
  $$ VALUES ('audit_log', 3) $$,
  'deleted entries are gone and a note stays'
);

-- Delete all ('infinity'): only the note of that delete stays.
SELECT public.owner_audit_delete(NULL, NULL, 'infinity');
SELECT results_eq(
  $$ SELECT table_name, record_key ->> 'before' FROM public.audit_log $$,
  $$ VALUES ('audit_log', 'infinity') $$,
  'delete all leaves one note'
);

SELECT * FROM finish();
ROLLBACK;
