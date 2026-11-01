import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { stageDataStack } from '../stage-data';

/** Whole years from the earliest experience start to `today`; 0 with no rows. */
export function playerData(snapshot: ContentSnapshot, today: Date): { years: number } {
  const starts = snapshot.experience.map((row) => Date.parse(row.started_on)).filter(Number.isFinite);
  if (starts.length === 0) return { years: 0 };
  const from = new Date(Math.min(...starts));
  let years = today.getUTCFullYear() - from.getUTCFullYear();
  const beforeAnniversary =
    today.getUTCMonth() < from.getUTCMonth() ||
    (today.getUTCMonth() === from.getUTCMonth() && today.getUTCDate() < from.getUTCDate());
  if (beforeAnniversary) years -= 1;
  return { years: Math.max(0, years) };
}

export type PlayerProfile = {
  name: string;
  role: string;
  base: string;
  years: number;
  shipped: number;
  skills: number;
  studio: string;
  /** Names of the skills that orbit the hero, at most `ORBIT_MAX`. */
  orbit: string[];
};

export const ORBIT_MAX = 5;

/** Everything the profile board shows, read from the snapshot. */
export function playerProfile(snapshot: ContentSnapshot, today: Date): PlayerProfile {
  const gameIds = new Set(snapshot.categories.filter((c) => c.slug === 'game').map((c) => c.id));
  const latest = snapshot.experience.reduce<ContentSnapshot['experience'][number] | null>(
    (best, row) => (!best || Date.parse(row.started_on) > Date.parse(best.started_on) ? row : best),
    null,
  );
  const picked = stageDataStack(snapshot).coins;
  const orbit = (picked.length > 0 ? picked : snapshot.skills.filter((s) => s.featured)).map((s) => s.name);
  return {
    name: snapshot.profile.display_name,
    role: snapshot.profile.role,
    base: snapshot.profile.location,
    years: playerData(snapshot, today).years,
    shipped: snapshot.projects.filter((p) => p.published && gameIds.has(p.category_id)).length,
    skills: snapshot.skills.length,
    studio: latest?.company ?? '',
    orbit: orbit.slice(0, ORBIT_MAX),
  };
}
