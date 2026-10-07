export type EditedSinceRow = {
  id: string;
  name: string;
  kind: string;
  updatedAt: string;
  editHref: string;
  coverUrl?: string;
  avatarLetter?: string;
};

type RowWithMeta = { updated_at?: string | null };

export function selectEditedSince(
  lastBuildIso: string | null,
  rows: EditedSinceRow[],
): EditedSinceRow[] {
  if (!lastBuildIso) return [];
  const cutoff = Date.parse(lastBuildIso);
  if (Number.isNaN(cutoff)) return [];
  return rows
    .filter((row) => {
      const t = Date.parse(row.updatedAt);
      return !Number.isNaN(t) && t > cutoff;
    })
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export function readUpdatedAt(row: RowWithMeta): string | null {
  const value = row.updated_at;
  return value && String(value).trim() ? String(value) : null;
}