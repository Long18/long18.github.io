import {
  useCreate,
  useDelete,
  useInvalidate,
  useList,
} from '@refinedev/core';
import { useMemo, useState } from 'react';

import { siteTextRowSchema, type SiteTextRow } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { SiteTextCreateView } from './site-text-create-view';
import { SiteTextDetailView } from './site-text-detail-view';
import { isSiteTextKeyUnique } from './story-helpers';
import { storyText } from './story-text';
import { SiteTextPanelView } from './site-text-panel-view';
import { useZodForm } from '../kit/use-zod-form';

const SITE_TEXT_META = { idColumnName: 'key' as const };

export function SiteTextTab() {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [createKey, setCreateKey] = useState('');
  const [createValue, setCreateValue] = useState<SiteTextRow['value']>({ en: '' });
  const [createKeyError, setCreateKeyError] = useState<string | undefined>();
  const [createValueErrors, setCreateValueErrors] = useState<Record<string, string>>({});

  const { query } = useList<SiteTextRow>({
    resource: 'site_text',
    pagination: { mode: 'off' },
  });
  const rows = useMemo(
  () => (query.data?.data ?? []).map((r) => ({ ...r, id: r.key })),
    [query.data?.data],
  );
  const keys = useMemo(() => rows.map((r) => r.key), [rows]);

  const form = useZodForm<SiteTextRow>({
    resource: 'site_text',
    id: selectedKey ?? undefined,
    schema: siteTextRowSchema,
    meta: SITE_TEXT_META,
  });

  const invalidate = useInvalidate();
  const { mutate: createRow } = useCreate();
  const { mutate: deleteRow } = useDelete();

  const refresh = () => {
    void invalidate({ resource: 'site_text', invalidates: ['list'] });
  };

  const onCreateSave = () => {
    if (!isSiteTextKeyUnique(createKey, keys)) {
      setCreateKeyError(storyText.siteText.keyUniqueError);
      return;
    }
  setCreateKeyError(undefined);
    const draft = { key: createKey.trim(), value: createValue };
    const parsed = siteTextRowSchema.safeParse(draft);
    if (!parsed.success) {
      setCreateValueErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setCreateValueErrors({});
    createRow(
      { resource: 'site_text', values: parsed.data, meta: SITE_TEXT_META },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setCreateKey('');
          setCreateValue({ en: '' });
          refresh();
        },
      },
    );
  };

  return (
    <>
      <SiteTextPanelView
        rows={rows}
        selectedKey={selectedKey}
        detail={
          <SiteTextDetailView
            draft={form.draft}
            errors={form.errors}
            loading={form.formLoading}
            onValueChange={(v) => form.setField('value', v)}
            onSave={async () => {
              const ok = await form.save();
              if (ok) refresh();
            }}
            onDiscard={form.discard}
            onDelete={() => setDeleteOpen(true)}
          />
        }
        onSelect={setSelectedKey}
        onCloseDetail={() => setSelectedKey(null)}
        onNew={() => {
          setCreateKey('');
          setCreateValue({ en: '' });
          setCreateKeyError(undefined);
          setCreateValueErrors({});
          setCreateOpen(true);
        }}
      />
      <SiteTextCreateView
        open={createOpen}
        keyValue={createKey}
        value={createValue}
        keyError={createKeyError}
        valueErrors={createValueErrors}
        onKeyChange={setCreateKey}
        onValueChange={setCreateValue}
        onSave={onCreateSave}
        onCancel={() => setCreateOpen(false)}
      />
      <ConfirmDialog
        open={deleteOpen}
        title={storyText.siteText.deleteTitle}
        message={storyText.siteText.deleteMessage}
        confirmLabel={storyText.siteText.deleteKey}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          if (!selectedKey) return;
          deleteRow(
            { resource: 'site_text', id: selectedKey, meta: SITE_TEXT_META },
            {
              onSuccess: () => {
                setSelectedKey(null);
                refresh();
              },
            },
          );
        }}
      />
    </>
  );
}