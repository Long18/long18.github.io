import { useForm, type BaseRecord, type HttpError, type MetaQuery } from '@refinedev/core';
import { useCallback, useState } from 'react';
import type { ZodType } from 'zod';

import { setValueAtPath, zodErrorsByPath } from './zod-form-errors';

type UseZodFormProps<T extends Record<string, unknown>> = {
  resource: string;
  id?: string;
  schema: ZodType<T>;
  action?: 'create' | 'edit';
  meta?: MetaQuery;
};

export function useZodForm<T extends Record<string, unknown> & BaseRecord>({
  resource,
  id,
  schema,
  action = 'edit',
  meta,
}: UseZodFormProps<T>) {
  const { query, onFinish, formLoading } = useForm<T, HttpError, T>({
    resource,
    id,
    action,
    redirect: false,
    meta,
  });

  const saved = (query?.data?.data ?? null) as T | null;
  const syncKey = saved
    ? `${String(saved.id ?? id)}:${query?.dataUpdatedAt ?? 0}`
    : String(id ?? 'new');

  const [boundKey, setBoundKey] = useState('');
  const [draft, setDraft] = useState<T | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (saved && syncKey !== boundKey) {
    setBoundKey(syncKey);
    setDraft(structuredClone(saved));
    setErrors({});
  }

  const setField = useCallback((path: string, value: unknown) => {
    setDraft((prev) => (prev ? setValueAtPath(prev, path, value) : prev));
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
  }, []);

  const discard = useCallback(() => {
    if (saved) {
      setDraft(structuredClone(saved));
      setErrors({});
    }
  }, [saved]);

  const save = useCallback(async () => {
    if (!draft) return false;
    const parsed = schema.safeParse(draft);
    if (!parsed.success) {
      setErrors(zodErrorsByPath(parsed.error));
      return false;
    }
    setErrors({});
    await onFinish(parsed.data);
    return true;
  }, [draft, schema, onFinish]);

  return {
    draft,
    saved,
    errors,
    setField,
    discard,
    save,
    formLoading,
    query,
  };
}