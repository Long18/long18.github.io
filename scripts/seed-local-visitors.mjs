#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PLAYERS,
  EVENTS,
  awardsForPlayer,
  buildSessionRows,
  sqlLit,
  xpAwardId,
} from './lib/seed-visitors-rows.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function assertLocal(apiUrl) {
  const host = new URL(apiUrl).hostname;
  if (host !== '127.0.0.1' && host !== 'localhost') {
    console.error(`Refusing to seed: API host is ${host}, not local.`);
    process.exit(1);
  }
}

async function ensureAuthUsers(supabase) {
  for (const p of PLAYERS) {
    const email = `seed-player-${p.id.slice(-3)}@local.invalid`;
    const { error } = await supabase.auth.admin.createUser({
      id: p.id,
      email,
      email_confirm: true,
      password: `seed-local-${p.id.slice(-8)}`,
      user_metadata: { full_name: p.name },
    });
    if (error && !/already|registered|exists/i.test(error.message)) {
      throw new Error(`auth ${p.name}: ${error.message}`);
    }
  }
}

function dbContainer() {
  const toml = readFileSync(join(root, 'supabase/config.toml'), 'utf8');
  const id = toml.match(/project_id\s*=\s*"([^"]+)"/)?.[1];
  if (!id) throw new Error('project_id missing in supabase/config.toml');
  return `supabase_db_${id}`;
}

function querySlugs() {
  const out = execFileSync(
    'supabase',
    ['db', 'query', '--local', '-o', 'csv', 'SELECT slug FROM public.project WHERE published = true ORDER BY sort'],
    { cwd: root, encoding: 'utf8' },
  );
  return out
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && s !== 'slug' && !s.startsWith('Connecting'));
}

function runSql(sql) {
  const res = spawnSync(
    'docker',
    ['exec', '-i', dbContainer(), 'psql', '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'],
    { input: sql, encoding: 'utf8' },
  );
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout);
    throw new Error('SQL seed failed');
  }
}

async function main() {
  const status = JSON.parse(execFileSync('supabase', ['status', '-o', 'json'], { encoding: 'utf8' }));
  assertLocal(status.API_URL);
  const supabase = createClient(status.API_URL, status.SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  await ensureAuthUsers(supabase);

  const slugs = querySlugs();
  if (!slugs.length) {
    console.error('No published projects in local DB; run migrations/seed first.');
    process.exit(1);
  }

  const now = Date.now();
  const parts = [];

  PLAYERS.forEach((p, pi) => {
    const seen = new Date(now - p.agoMin * 60 * 1000).toISOString();
    parts.push(`INSERT INTO public.visitor_profile (user_id, display_name, xp_total, level, last_seen_at)
VALUES ('${p.id}'::uuid, ${sqlLit(p.name)}, ${p.xp}, ${p.level}, '${seen}'::timestamptz)
ON CONFLICT (user_id) DO NOTHING;`);
    const awards = awardsForPlayer(p);
    awards.forEach((a, i) => {
      const aid = xpAwardId(pi, i);
      parts.push(`INSERT INTO public.xp_award (id, user_id, rule_key, subject_key, xp)
VALUES ('${aid}'::uuid, '${p.id}'::uuid, ${sqlLit(a.rule_key)}, ${sqlLit(a.subject_key)}, ${a.xp})
ON CONFLICT (user_id, rule_key, subject_key) DO NOTHING;`);
    });
    parts.push(`INSERT INTO public.user_attributions (
  id, user_id, visitor_id, first_utm_source, first_utm_campaign, first_landing_path, first_seen_at,
  last_utm_source, last_utm_campaign, last_landing_path, last_seen_at
) VALUES (
  'a4000001-0000-4000-8000-${p.id.slice(-12)}'::uuid,
  '${p.id}'::uuid,
  ${sqlLit(p.visitor)},
  'github', 'launch_v4', '/',
  '${seen}'::timestamptz,
  'direct', 'project_share', '/projects/${slugs[0]}',
  '${seen}'::timestamptz
) ON CONFLICT DO NOTHING;`);
  });

  const sessions = buildSessionRows(slugs, now);
  let ev = 0;
  for (const s of sessions) {
    const started = s.started.toISOString();
    const last = new Date(s.started.getTime() + 45 * 60 * 1000).toISOString();
    const landing = `/projects/${s.slug}`;
    parts.push(`INSERT INTO public.user_tracking_sessions (
      id, visitor_id, user_id, started_at, last_seen_at, landing_path, entry_link, device_type
    ) VALUES (
      '${s.sid}'::uuid, ${sqlLit(s.visitorId)}, ${s.userId ? `'${s.userId}'::uuid` : 'NULL'},
      '${started}'::timestamptz, '${last}'::timestamptz, ${sqlLit(landing)}, '/', ${sqlLit(s.device)}
    ) ON CONFLICT (id) DO NOTHING;`);
    if (!s.userId) {
      parts.push(`INSERT INTO public.user_attributions (
        id, visitor_id, first_utm_source, first_utm_campaign, first_landing_path, first_seen_at,
        last_utm_source, last_utm_campaign, last_landing_path, last_seen_at
      ) VALUES (
        'a4000002-0000-4000-8000-${String(ev).padStart(12, '0')}'::uuid,
        ${sqlLit(s.visitorId)},
        ${sqlLit(s.source)}, ${sqlLit(s.campaign)}, ${sqlLit(landing)}, '${started}'::timestamptz,
        ${sqlLit(s.source)}, ${sqlLit(s.campaign)}, '/projects', '${last}'::timestamptz
      ) ON CONFLICT DO NOTHING;`);
    }
    const names = ['session_started', 'page_view', 'gate_passed', 'project_opened', 'stage_completed'];
    names.forEach((eventName, j) => {
      const eid = `f3000001-0000-4000-8000-${s.sid.slice(-8)}${String(j).padStart(4, '0')}`;
      const at = new Date(s.started.getTime() + (j + 1) * 120000).toISOString();
      const path = j < 2 ? landing : j === 2 ? '/' : `/projects/${slugs[(j + ev) % slugs.length]}`;
      if (!EVENTS.includes(eventName)) return;
      parts.push(`INSERT INTO public.user_tracking_events (
        id, session_id, visitor_id, user_id, event_name, page_path, occurred_at
      ) VALUES (
        '${eid}'::uuid, '${s.sid}'::uuid, ${sqlLit(s.visitorId)}, ${s.userId ? `'${s.userId}'::uuid` : 'NULL'},
        ${sqlLit(eventName)}, ${sqlLit(path)}, '${at}'::timestamptz
      ) ON CONFLICT (id) DO NOTHING;`);
    });
    ev += 1;
  }

  runSql(`BEGIN;\n${parts.join('\n')}\nCOMMIT;`);
  console.log(`Seeded ${PLAYERS.length} players, ${sessions.length} sessions (idempotent).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});