import { createClient } from '@supabase/supabase-js';

import type { RawContentRows } from './build-snapshot';
import { dropTrashedMedia } from './drop-trashed-media';
import { stageSiteText } from './fixture-stage-text';
import { versionSiteText } from './fixture-version-text';

const CONTENT_TABLES = [
  'profile',
  'experience',
  'education',
  'skill',
  'category',
  'project',
  'project_section',
  'project_block',
  'project_media',
  'stage_content',
  'site_text',
  'explore_map',
  'explore_map_pins',
  'xp_rule',
  'xp_level',
  'game_setting',
] as const;

const OPTIONAL_TABLES: ReadonlySet<string> = new Set(['explore_map', 'explore_map_pins']);

export async function fetchRows(
  supabaseUrl: string,
  anonKey: string,
): Promise<RawContentRows> {
  const supabase = createClient(supabaseUrl, anonKey);
  const rows: RawContentRows = {
    profile: [],
    experience: [],
    education: [],
    skill: [],
    category: [],
    project: [],
    project_section: [],
    project_block: [],
    project_media: [],
    stage_content: [],
    site_text: [],
    explore_map: [],
    explore_map_pins: [],
    xp_rule: [],
    xp_level: [],
    game_setting: [],
  };

  for (const table of CONTENT_TABLES) {
    const { data, error } = await supabase.from(table).select('*');
    // The explore map tables ship in a migration applied remotely only on the owner's word; until then the build uses the default map.
    if (error && OPTIONAL_TABLES.has(table) && error.code === 'PGRST205') continue;
    if (error) {
      throw new Error(`Failed to fetch ${table}: ${error.message}`);
    }
    rows[table] = data ?? [];
  }

  // shortcut: stage copy keys added in code but not yet published fall back to the fixture copy; publish them via the admin to override.
  const published = new Set(rows.site_text.map((row) => (row as { key: string }).key));
  for (const row of [...stageSiteText, ...versionSiteText]) {
    if (!published.has(row.key)) rows.site_text.push(row as RawContentRows['site_text'][number]);
  }

  // Media Library trash (D75). PGRST202: the function's migration is not applied to this project yet.
  const trashed = await supabase.rpc('media_trashed_keys');
  if (trashed.error && trashed.error.code !== 'PGRST202') {
    throw new Error(`Failed to fetch media_trashed_keys: ${trashed.error.message}`);
  }
  return dropTrashedMedia(rows, new Set((trashed.data as string[] | null) ?? []));
}