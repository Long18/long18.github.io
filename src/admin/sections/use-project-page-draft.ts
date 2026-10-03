import { useMemo, useState } from 'react';

import type { ProjectBlockRow, ProjectSectionRow } from '../../content/schema';

import type { PageRowsDraft } from './page-rows-save';

export function useProjectPageDraft(
  savedSections: ProjectSectionRow[],
  savedBlocks: ProjectBlockRow[],
) {
  const syncKey = useMemo(
    () =>
      [...savedSections, ...savedBlocks]
        .map((row) => `${row.id}:${'sort' in row ? row.sort : 0}`)
        .join('|'),
    [savedBlocks, savedSections],
  );

  const [bound, setBound] = useState('');
  const [draft, setDraft] = useState<PageRowsDraft>({ sections: [], blocks: [] });

  if (syncKey !== bound) {
    setBound(syncKey);
    setDraft({
      sections: structuredClone(savedSections),
      blocks: structuredClone(savedBlocks),
    });
  }

  return { draft, setDraft };
}