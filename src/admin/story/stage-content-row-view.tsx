import { Link } from 'react-router';
import { GripVertical, X } from 'runeicons-react';

import type { StageContentRow } from '../../content/schema';
import { formatTimelineYears, timelineFromLabel } from './story-helpers';
import { storyText } from './story-text';

export type RefOption = {
  id: string;
  label: string;
  role?: string;
  startedOn?: string;
  endedOn?: string | null;
};

type StageContentRowViewProps = {
  row: StageContentRow;
  refOptions: RefOption[];
  onDelete: () => void;
};

export function StageContentRowView({ row, refOptions, onDelete }: StageContentRowViewProps) {
  const t = storyText.stageContent;
  const hit = refOptions.find((o) => o.id === row.ref_id);
  const label = hit?.label ?? row.ref_id;
  const role = hit?.role ?? '';
  const from = timelineFromLabel(row.ref_table);
  const years =
    hit?.startedOn != null
      ? formatTimelineYears(hit.startedOn, hit.endedOn ?? null, t.present)
      : '';
  const aboutTab = row.ref_table === 'education' ? 'education' : 'experience';
  const removeNote =
    row.ref_table === 'education' ? t.removeTimelineNoteEducation : t.removeTimelineNote;

  return (
    <tr>
      <td className="grip" aria-hidden="true">
        <GripVertical />
      </td>
      <td>
        <Link to={`/admin/about?tab=${aboutTab}`}>
          <b>{label}</b>
        </Link>
        {role ? <> · {role}</> : null}
      </td>
      <td>{from}</td>
      <td className="num">{years}</td>
      <td>
        <button
          className="icon-btn"
          type="button"
          aria-label={t.removeAria('Stage 4')}
          title={removeNote}
          onClick={onDelete}
        >
          <X />
        </button>
      </td>
    </tr>
  );
}