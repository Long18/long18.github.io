import { describe, expect, it } from 'vitest';

import {
  auditCsv,
  canRevert,
  diffFields,
  entryKey,
  recordLabel,
  revertErrorText,
  type AuditEntry,
} from '../../../src/admin/audit/audit-logic';

const entry = (over: Partial<AuditEntry> = {}): AuditEntry => ({
  source: 'data',
  id: 1,
  created_at: '2026-12-11T10:00:00Z',
  table_name: 'category',
  operation: 'UPDATE',
  record: '{"id": "cat-a"}',
  old_data: { id: 'cat-a', label: { en: 'Before' }, sort: 1 },
  new_data: { id: 'cat-a', label: { en: 'After' }, sort: 1 },
  changed_fields: ['label'],
  actor_id: null,
  actor_role: 'owner',
  subject_id: null,
  reverted_from: null,
  reverted_by: null,
  ip: null,
  user_agent: null,
  ...over,
});

describe('diffFields', () => {
  it('lists only the changed fields of an update, before and after', () => {
    expect(diffFields(entry())).toEqual([{ field: 'label', before: '{"en":"Before"}', after: '{"en":"After"}' }]);
  });

  it('lists every field of an insert as after and of a delete as before', () => {
    expect(diffFields(entry({ operation: 'INSERT', old_data: null, new_data: { id: 'x', sort: 2 } }))).toEqual([
      { field: 'id', before: null, after: 'x' },
      { field: 'sort', before: null, after: '2' },
    ]);
    expect(diffFields(entry({ operation: 'DELETE', new_data: null, old_data: { id: 'x' } }))).toEqual([
      { field: 'id', before: 'x', after: null },
    ]);
  });

  it('shows a media entry\'s metadata as after', () => {
    expect(diffFields(entry({ source: 'media', operation: 'rename', old_data: null, new_data: { before: 'a', after: 'b' } }))).toEqual([
      { field: 'before', before: null, after: 'a' },
      { field: 'after', before: null, after: 'b' },
    ]);
  });
});

describe('recordLabel', () => {
  it('names the row by its title, name or slug, else its key', () => {
    expect(recordLabel(entry({ new_data: { id: 'p1', title: 'Jewel' } }))).toBe('Jewel');
    expect(recordLabel(entry({ new_data: { id: 'p1', label: { en: 'Games' } } }))).toBe('Games');
    expect(recordLabel(entry({ record: '{"stage_id": "s1", "slot": "a"}', new_data: { sort: 1 }, old_data: null }))).toBe('s1 · a');
  });

  it('names a deletion note by how many entries went', () => {
    expect(recordLabel(entry({ table_name: 'audit_log', operation: 'DELETE', new_data: null, old_data: { entries: 2, media_entries: 1 } }))).toBe('3 entries deleted');
  });

  it('names an Insights delete note by its visits', () => {
    expect(recordLabel(entry({ table_name: 'tracking', operation: 'DELETE', new_data: null, old_data: { sessions: 1 } }))).toBe('1 visit deleted from Insights');
  });

  it('names a media entry by the name it logged', () => {
    expect(recordLabel(entry({ source: 'media', record: 'f-1', new_data: { name: 'cover.png' } }))).toBe('cover.png');
    expect(recordLabel(entry({ source: 'media', record: 'f-1', new_data: {} }))).toBe('f-1');
  });
});

describe('canRevert', () => {
  it('allows a data entry once, never a media entry, a deletion note or the owner list', () => {
    expect(canRevert(entry())).toBe(true);
    expect(canRevert(entry({ reverted_by: 5 }))).toBe(false);
    expect(canRevert(entry({ source: 'media' }))).toBe(false);
    expect(canRevert(entry({ table_name: 'audit_log' }))).toBe(false);
    expect(canRevert(entry({ table_name: 'owner' }))).toBe(false);
    expect(canRevert(entry({ table_name: 'tracking' }))).toBe(false);
  });
});

describe('entryKey', () => {
  it('keeps the two logs\' ids apart', () => {
    expect(entryKey(entry({ id: 3 }))).not.toBe(entryKey(entry({ id: 3, source: 'media' })));
  });
});

describe('revertErrorText', () => {
  it('reads the server\'s reason, else a generic line', () => {
    expect(revertErrorText({ message: 'audit_row_missing', code: 'P0002' })).toMatch(/no longer/i);
    expect(revertErrorText({ message: 'duplicate key', code: '23505' })).toMatch(/exists/i);
    expect(revertErrorText({ message: 'boom', code: 'XX000' })).toMatch(/could not/i);
  });
});

describe('auditCsv', () => {
  it('writes one line per entry and quotes formulas', () => {
    const csv = auditCsv([entry({ new_data: { id: 'p', title: '=HYPERLINK("x")' } })], new Map());
    const [head, line] = csv.trim().split('\r\n');
    expect(head).toBe('when,source,table,operation,record,who,fields,reverted');
    expect(line).toContain(`"'=HYPERLINK(""x"")"`);
    expect(line).toContain('owner');
  });
});
