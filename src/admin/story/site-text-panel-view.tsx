import type { ReactNode } from 'react';
import { Check } from 'runeicons-react';

import type { SiteTextRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { ResourceTable } from '../kit/resource-table';
import { siteTextStageBadge } from './story-helpers';
import { StoryToolbar } from './story-toolbar';
import { storyText } from './story-text';

type SiteTextTableRow = SiteTextRow & { id: string };

type SiteTextPanelViewProps = {
  rows: SiteTextTableRow[];
  selectedKey: string | null;
  detail: ReactNode;
  onSelect: (key: string) => void;
  onCloseDetail: () => void;
};

export function SiteTextPanelView({
  rows,
  selectedKey,
  detail,
  onSelect,
  onCloseDetail,
}: SiteTextPanelViewProps) {
  const t = storyText.siteText;
  const missing = rows.filter((r) => !r.value.vi?.trim()).length;
  const stageBadge = selectedKey ? siteTextStageBadge(selectedKey) : null;
  const detailTitle = selectedKey ? (
    <>
      {selectedKey}
      {stageBadge ? <span className="badge"> {stageBadge}</span> : null}
    </>
  ) : null;

  const list =
    rows.length === 0 ? (
      <p className="muted">{t.empty}</p>
    ) : (
      <ResourceTable
        rows={rows}
        title={t.keysTitle(rows.length)}
        toolbar={missing > 0 ? <span className="badge badge--vi">{t.missingVi(missing)}</span> : undefined}
        selectedId={selectedKey}
        columns={[
          {
            id: 'key',
            label: t.key,
            getValue: (r) => r.key,
            render: (r) => <code>{r.key}</code>,
          },
          { id: 'en', label: adminText.kit.i18nEnglish, getValue: (r) => r.value.en },
          {
            id: 'vi',
            label: adminText.kit.i18nVietnamese,
            getValue: (r) => r.value.vi?.trim() ?? '',
            render: (r) =>
              r.value.vi?.trim() ? (
                <span className="badge badge--live" title={r.value.vi}>
                  <Check aria-hidden />
                </span>
              ) : (
                <span className="badge badge--vi">—</span>
              ),
          },
        ]}
        onSelect={onSelect}
      />
    );

  return (
    <>
      <StoryToolbar intro={t.intro} />
      <ListDetailLayout
        list={list}
        detail={selectedKey ? detail : null}
        detailTitle={detailTitle}
        onCloseDetail={onCloseDetail}
      />
    </>
  );
}