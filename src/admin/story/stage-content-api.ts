import type { SupabaseClient } from '@supabase/supabase-js';

import type { StageContentRow } from '../../content/schema';
import { encodeStageContentId } from './story-helpers';

type StageContentKey = Pick<StageContentRow, 'stage_id' | 'slot' | 'ref_table' | 'ref_id'>;

export async function saveStageContentRow(
  client: SupabaseClient,
  previous: StageContentKey | null,
  next: StageContentRow,
): Promise<void> {
  if (previous && encodeStageContentId(previous) !== encodeStageContentId(next)) {
    const { error: delError } = await client.from('stage_content').delete().match(previous);
    if (delError) throw delError;
    const { error: insError } = await client.from('stage_content').insert(next);
    if (insError) throw insError;
    return;
  }

  if (previous) {
    const { error } = await client
      .from('stage_content')
      .update({
        slot: next.slot,
        ref_table: next.ref_table,
        ref_id: next.ref_id,
        sort: next.sort,
      })
      .match(previous);
    if (error) throw error;
    return;
  }

  const { error } = await client.from('stage_content').insert(next);
  if (error) throw error;
}

export async function deleteStageContentRow(
  client: SupabaseClient,
  key: StageContentKey,
): Promise<void> {
  const { error } = await client.from('stage_content').delete().match(key);
  if (error) throw error;
}

export async function updateStageContentSorts(
  client: SupabaseClient,
  rows: StageContentRow[],
): Promise<void> {
  await Promise.all(
    rows.map(async (row) => {
      const { error } = await client
        .from('stage_content')
        .update({ sort: row.sort })
        .match({
          stage_id: row.stage_id,
          slot: row.slot,
          ref_table: row.ref_table,
          ref_id: row.ref_id,
        });
      if (error) throw error;
    }),
  );
}