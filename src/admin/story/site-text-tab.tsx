import { useInvalidate, useList } from '@refinedev/core';
import { useMemo, useState } from 'react';

import { siteTextRowSchema, type SiteTextRow } from '../../content/schema';
import { accentMarkCount } from './story-helpers';
import { SiteTextDetailView } from './site-text-detail-view';
import { SiteTextPanelView } from './site-text-panel-view';
import { storyText } from './story-text';
import { useZodForm } from '../kit/use-zod-form';

const SITE_TEXT_META = { idColumnName: 'key' as const };

export function SiteTextTab() {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [accentErrors, setAccentErrors] = useState<Record<string, string>>({});

  const { query } = useList<SiteTextRow>({
    resource: 'site_text',
    pagination: { mode: 'off' },
  });
  const rows = useMemo(
    () => (query.data?.data ?? []).map((r) => ({ ...r, id: r.key })),
    [query.data?.data],
  );

  const form = useZodForm<SiteTextRow>({
    resource: 'site_text',
    id: selectedKey ?? undefined,
    schema: siteTextRowSchema,
    meta: SITE_TEXT_META,
  });

  const invalidate = useInvalidate();

  const refresh = () => {
    void invalidate({ resource: 'site_text', invalidates: ['list'] });
  };

  const errors = { ...form.errors, ...accentErrors };

  return (
    <SiteTextPanelView
      rows={rows}
      selectedKey={selectedKey}
      detail={
        <SiteTextDetailView
          draft={form.draft}
          errors={errors}
          loading={form.formLoading}
          onValueChange={(v) => {
            form.setField('value', v);
            setAccentErrors({});
          }}
          onSave={async () => {
            if (!form.draft) return;
            const t = storyText.siteText;
            if (accentMarkCount(form.draft.value.en) > 1 || accentMarkCount(form.draft.value.vi ?? '') > 1) {
              setAccentErrors({ value: t.accentError });
              return;
            }
            setAccentErrors({});
            const ok = await form.save();
            if (ok) refresh();
          }}
          onDiscard={() => {
            form.discard();
            setAccentErrors({});
          }}
        />
      }
      onSelect={setSelectedKey}
      onCloseDetail={() => setSelectedKey(null)}
    />
  );
}