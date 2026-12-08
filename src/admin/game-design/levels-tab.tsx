import { useList } from '@refinedev/core';

import type { XpLevelRow } from '../../content/schema';
import { SkeletonTable } from '../kit/skeleton-table';
import { gameDesignText } from './game-design-text';
import { LevelsEditor } from './levels-editor';

const LEVEL_META = { idColumnName: 'level' as const };

export function LevelsTab() {
  const levels = useList<XpLevelRow>({ resource: 'xp_level', pagination: { mode: 'off' }, meta: LEVEL_META });
  const t = gameDesignText;
  if (levels.query.isLoading) return <SkeletonTable label={t.loading} columns={4} rows={5} />;
  if (levels.query.isError) {
    return (
      <p className="muted" role="alert">
        {t.loadError}
      </p>
    );
  }
  const rows = [...(levels.result.data ?? [])].sort((a, b) => a.level - b.level);

  return <LevelsEditor rows={rows} onSaved={() => void levels.query.refetch()} />;
}