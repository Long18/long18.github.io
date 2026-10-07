// Sample rows for scripts/seed-local-visitors.mjs (Port admin prototype players and traffic).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

/** Port game-design.html players tab (Read / Tried / XP) */
export const PLAYERS = [
  { id: 'd1000001-0000-4000-8000-000000000001', visitor: 'seed-v-linh', name: 'Linh Tran', level: 3, xp: 312, read: 7, tried: 3, agoMin: 2 },
  { id: 'd1000002-0000-4000-8000-000000000002', visitor: 'seed-v-minh', name: 'Minh Pham', level: 4, xp: 486, read: 11, tried: 4, agoMin: 14 },
  { id: 'd1000003-0000-4000-8000-000000000003', visitor: 'seed-v-hoa', name: 'Hoa Le', level: 2, xp: 142, read: 4, tried: 1, agoMin: 38 },
  { id: 'd1000004-0000-4000-8000-000000000004', visitor: 'seed-v-khoa', name: 'Khoa Vu', level: 5, xp: 731, read: 16, tried: 6, agoMin: 120 },
  { id: 'd1000005-0000-4000-8000-000000000005', visitor: 'seed-v-thu', name: 'Thu Nguyen', level: 2, xp: 118, read: 3, tried: 1, agoMin: 300 },
  { id: 'd1000006-0000-4000-8000-000000000006', visitor: 'seed-v-quang', name: 'Quang Do', level: 1, xp: 64, read: 2, tried: 0, agoMin: 540 },
  { id: 'd1000007-0000-4000-8000-000000000007', visitor: 'seed-v-phuong', name: 'Phuong Ha', level: 3, xp: 268, read: 6, tried: 2, agoMin: 1440 },
  { id: 'd1000008-0000-4000-8000-000000000008', visitor: 'seed-v-duc', name: 'Duc Bui', level: 6, xp: 1042, read: 22, tried: 9, agoMin: 1500 },
  { id: 'd1000009-0000-4000-8000-000000000009', visitor: 'seed-v-vy', name: 'Vy Tran', level: 2, xp: 175, read: 5, tried: 1, agoMin: 4320 },
  { id: 'd1000010-0000-4000-8000-000000000010', visitor: 'seed-v-nam', name: 'Nam Ho', level: 1, xp: 30, read: 1, tried: 0, agoMin: 5760 },
  { id: 'd1000011-0000-4000-8000-000000000011', visitor: 'seed-v-son', name: 'Son Le', level: 4, xp: 512, read: 12, tried: 5, agoMin: 10080 },
];

export const SOURCES = ['direct', 'facebook', 'github', 'linkedin', 'zalo', 'x'];
export const CAMPAIGNS = ['launch_v4', 'project_share', 'cv_link', null];
export const EVENTS = JSON.parse(
  readFileSync(join(root, 'supabase/functions/track-client-event/allowlist.ts'), 'utf8').match(
    /=\s*(\[[\s\S]*?\])\s*as const/,
  )[1],
).filter((n) => n !== 'xp_awarded' && n !== 'level_reached');

export const RULES = [
  ['auth_signin_success', 50],
  ['gate_passed', 10],
  ['project_try', 25],
  ['project_opened', 10],
  ['stage_completed', 20],
  ['project_shared', 5],
  ['project_media_opened', 2],
];


function fillAwards(out, total) {
  let left = total - out.reduce((sum, row) => sum + row.xp, 0);
  let n = out.length;
  while (left > 0 && n < 120) {
    let moved = false;
    for (const [rule, xp] of RULES) {
      if (rule === 'project_opened' || rule === 'project_try') continue;
      if (xp <= left) {
        out.push({ rule_key: rule, subject_key: `seed-${n}`, xp });
        left -= xp;
        n += 1;
        moved = true;
        break;
      }
    }
    if (!moved) break;
  }
  return out;
}

/** Awards that match Port Read/Tried counts and sum to xp_total. */
export function awardsForPlayer({ xp, read, tried }) {
  const out = [];
  for (let i = 0; i < read; i += 1) {
    out.push({ rule_key: 'project_opened', subject_key: `proj-read-${i}`, xp: 10 });
  }
  for (let i = 0; i < tried; i += 1) {
    out.push({ rule_key: 'project_try', subject_key: `proj-try-${i}`, xp: 25 });
  }
  return fillAwards(out, xp);
}

export function xpAwardId(playerOrdinal, awardIndex) {
  return `b5000001-0000-4000-8000-${String((playerOrdinal + 1) * 500 + awardIndex).padStart(12, '0')}`;
}

export function sqlLit(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function buildSessionRows(slugs, now) {
  const rows = [];
  const journey = [
    ['d1000001-0000-4000-8000-000000000001', 'seed-v-linh', 'Linh Tran', 'github', 'launch_v4', 'mobile', 0.002],
    [null, 'seed-v-anon-1', null, 'direct', null, 'desktop', 0.006],
    ['d1000002-0000-4000-8000-000000000002', 'seed-v-minh', 'Minh Pham', 'facebook', 'project_share', 'desktop', 0.01],
    [null, 'seed-v-anon-2', null, 'linkedin', 'cv_link', 'mobile', 0.015],
    ['d1000003-0000-4000-8000-000000000003', 'seed-v-hoa', 'Hoa Le', 'zalo', 'project_share', 'mobile', 0.026],
    ['d1000004-0000-4000-8000-000000000004', 'seed-v-khoa', 'Khoa Vu', 'github', 'launch_v4', 'desktop', 0.08],
  ];
  let idx = 1;
  for (const [userId, visitorId, , source, campaign, device, dayFrac] of journey) {
    const started = new Date(now - dayFrac * 24 * 60 * 60 * 1000);
    const sid = `e2000001-0000-4000-8000-${String(idx).padStart(12, '0')}`;
    rows.push({ sid, visitorId, userId, source, campaign, device, started, slug: slugs[idx % slugs.length] });
    idx += 1;
  }
  for (let d = 1; d <= 28; d += 1) {
    for (let k = 0; k < 3; k += 1) {
      const source = SOURCES[(d + k) % SOURCES.length];
      const campaign = CAMPAIGNS[(d + k) % CAMPAIGNS.length];
      const player = PLAYERS[(d + k) % PLAYERS.length];
      const useAuth = k !== 1;
      const started = new Date(now - d * 24 * 60 * 60 * 1000 - k * 3600000);
      const sid = `e2000001-0000-4000-8000-${String(idx).padStart(12, '0')}`;
      rows.push({
        sid,
        visitorId: useAuth ? player.visitor : `seed-v-anon-${d}-${k}`,
        userId: useAuth ? player.id : null,
        source,
        campaign,
        device: k % 2 ? 'mobile' : 'desktop',
        started,
        slug: slugs[(d + k) % slugs.length],
      });
      idx += 1;
    }
  }
  return rows;
}
