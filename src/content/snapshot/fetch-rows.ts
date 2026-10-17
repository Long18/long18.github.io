import { createClient } from '@supabase/supabase-js';

import type { RawContentRows } from './build-snapshot';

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
] as const;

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
  };

  for (const table of CONTENT_TABLES) {
    const { data, error } = await supabase.from(table).select('*');
    if (error) {
      throw new Error(`Failed to fetch ${table}: ${error.message}`);
    }
    rows[table] = data ?? [];
  }

  return rows;
}