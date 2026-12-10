import { ArrowDown, ArrowUp, X } from 'runeicons-react';

import type { ProjectDownloadSource } from '../../content/schema';
import { adminText } from '../admin-text';
import { MonthInput } from '../kit/month-input';

import type { MetricsSourceFieldErrors } from './projects-helpers';
import { parseMetricValue } from './projects-helpers';
import { projectsText } from './projects-text';

const STORES = [
  { id: 'google_play' as const, label: projectsText.metrics.storeGooglePlay },
  { id: 'app_store' as const, label: projectsText.metrics.storeAppStore },
];

type ProjectMetricsSourceRowProps = {
  row: ProjectDownloadSource;
  lead: boolean;
  index: number;
  total: number;
  showAsOf: boolean;
  takenStores: Set<ProjectDownloadSource['store']>;
  fieldErrors: MetricsSourceFieldErrors;
  onPatch: (patch: Partial<ProjectDownloadSource>) => void;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
};

export function ProjectMetricsSourceRow({
  row,
  lead,
  index,
  total,
  showAsOf,
  takenStores,
  fieldErrors,
  onPatch,
  onMove,
  onRemove,
}: ProjectMetricsSourceRowProps) {
  const valueText = row.value === 0 ? '' : String(row.value);
  const storeName = STORES.find((s) => s.id === row.store)?.label ?? row.store;

  return (
    <div className="block" data-invalid={Object.keys(fieldErrors).length > 0 || undefined}>
      <div className="block__head">
        <label className="dl-metrics__store">
          <select
            className="select"
            value={row.store}
            aria-label={projectsText.metrics.store}
            onChange={(e) =>
              onPatch({ store: e.target.value as ProjectDownloadSource['store'] })
            }
          >
            {STORES.map((s) => (
              <option
                key={s.id}
                value={s.id}
                disabled={s.id !== row.store && takenStores.has(s.id)}
              >
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {lead ? <span className="badge">{projectsText.metrics.leadBadge}</span> : null}
        <span className="block__sum" />
        <button
          type="button"
          className="icon-btn"
          aria-label={adminText.kit.moveUp}
          disabled={index === 0}
          onClick={() => onMove(index, index - 1)}
        >
          <ArrowUp size={16} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={adminText.kit.moveDown}
          disabled={index >= total - 1}
          onClick={() => onMove(index, index + 1)}
        >
          <ArrowDown size={16} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={`${adminText.kit.removeRow}: ${storeName}`}
          onClick={onRemove}
        >
          <X size={16} />
        </button>
      </div>
      <div className="block__body">
        <div className="row">
          <label className="dl-metrics__cell">
            <span>{projectsText.metrics.packageId}</span>
            <input
              className="input"
              value={row.source}
              placeholder={projectsText.metrics.packagePlaceholder}
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.source) || undefined}
              onChange={(e) => onPatch({ source: e.target.value })}
            />
            {fieldErrors.source ? <span className="field__error">{fieldErrors.source}</span> : null}
          </label>
          <label className="dl-metrics__cell">
            <span>{projectsText.metrics.value}</span>
            <input
              className="input"
              inputMode="numeric"
              value={valueText}
              placeholder={projectsText.metrics.valuePlaceholder}
              aria-invalid={Boolean(fieldErrors.value) || undefined}
              onChange={(e) => onPatch({ value: parseMetricValue(e.target.value) })}
            />
            {fieldErrors.value ? <span className="field__error">{fieldErrors.value}</span> : null}
          </label>
          {showAsOf ? (
            <label className="dl-metrics__cell">
              <span>{projectsText.metrics.asOf}</span>
              <MonthInput
                value={row.as_of?.slice(0, 7) ?? ''}
                onChange={(month) => onPatch({ as_of: month.trim() ? month : null })}
              />
              {fieldErrors.as_of ? <span className="field__error">{fieldErrors.as_of}</span> : null}
            </label>
          ) : null}
        </div>
      </div>
    </div>
  );
}
