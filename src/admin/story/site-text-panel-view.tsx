import type { ReactNode } from 'react';

import type { SiteTextRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { ResourceTable } from '../kit/resource-table';
import { storyText } from './story-text';

type SiteTextTableRow = SiteTextRow & { id: string };

type SiteTextPanelViewProps = {
  rows: SiteTextTableRow[];
  selectedKey: string | null;
  detail: ReactNode;
  onSelect: (key: string) => void;
  onCloseDetail: () => void;
  onNew: () => void;
};

export function SiteTextPanelView({
  rows,
  selectedKey,
  detail,
  onSelect,
  onCloseDetail,
  onNew,
}: SiteTextPanelViewProps) {
  const list = (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNew}
          className="rounded bg-amber-500/90 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-400"
        >
          {storyText.siteText.newKey}
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">{storyText.siteText.empty}</p>
      ) : (
        <ResourceTable
          rows={rows}
          columns={[
            { id: 'key', label: storyText.siteText.key, getValue: (r) => r.key },
            {
              id: 'en',
              label: adminText.kit.i18nEnglish,
              getValue: (r) => r.value.en,
            },
            {
              id: 'vi',
              label: adminText.kit.i18nVietnamese,
              getValue: (r) => r.value.vi?.trim() ?? adminText.kit.viMissing,
            },
          ]}
          onSelect={onSelect}
        />
      )}
    </div>
  );

  return (
    <ListDetailLayout
      list={list}
      detail={selectedKey ? detail : null}
      onCloseDetail={onCloseDetail}
    />
  );
}