import type { ProjectDownloadSource, ProjectMetrics } from '../../content/schema';

import { Field } from './project-form-field';
import { ProjectMetricsSourceRow } from './project-metrics-source-row';
import {
  emptyProjectMetrics,
  formatDownloadsLine,
  metricsSourceFieldErrors,
  readMetricsDraft,
  stringifyProjectMetrics,
} from './projects-helpers';
import { projectsText } from './projects-text';

type ProjectMetricsInputProps = {
  metricsText: string;
  error?: string;
  onChange: (text: string) => void;
};

const fieldCopy = {
  packageRequired: projectsText.metrics.packageRequired,
  figureRequired: projectsText.metrics.figureRequired,
  asOfRequired: projectsText.metrics.asOfRequired,
};

function emptySource(store: ProjectDownloadSource['store']): ProjectDownloadSource {
  return { store, source: '', value: 0, as_of: null, fetched_at: null };
}

function addLabel(store: ProjectDownloadSource['store']): string {
  return store === 'google_play'
    ? projectsText.metrics.addGooglePlay
    : projectsText.metrics.addAppStore;
}

export function ProjectMetricsInput({ metricsText, error, onChange }: ProjectMetricsInputProps) {
  const broken = (() => {
    try {
      JSON.parse(metricsText);
      return false;
    } catch {
      return true;
    }
  })();
  const metrics: ProjectMetrics = broken ? emptyProjectMetrics() : readMetricsDraft(metricsText);
  const sources = metrics.downloads.sources;
  const preview = formatDownloadsLine(metrics);
  const used = new Set(sources.map((s) => s.store));
  const nextStore = (['google_play', 'app_store'] as const).find((id) => !used.has(id));
  const hasSources = sources.length > 0;

  const emit = (next: ProjectMetrics) => onChange(stringifyProjectMetrics(next));

  const patchDownloads = (patch: Partial<ProjectMetrics['downloads']>) => {
    emit({ downloads: { ...metrics.downloads, ...patch } });
  };

  const patchSource = (index: number, patch: Partial<ProjectDownloadSource>) => {
    patchDownloads({
      sources: sources.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
  };

  const moveSource = (from: number, to: number) => {
    if (to < 0 || to >= sources.length) return;
    const next = [...sources];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    patchDownloads({ sources: next });
  };

  return (
    <Field label={projectsText.fields.metrics} error={error}>
      <div className="dl-metrics">
        <p className="field__hint">{projectsText.metrics.hint}</p>

        <div
          className="dl-metrics__preview"
          aria-live="polite"
          aria-label={projectsText.metrics.previewLabel}
        >
          {preview ? (
            <span className="dl-metrics__preview-line">{preview}</span>
          ) : (
            <span className="dl-metrics__preview-line" data-empty>
              {hasSources
                ? projectsText.metrics.previewIncomplete
                : projectsText.metrics.previewEmpty}
            </span>
          )}
        </div>

        {broken ? (
          <div className="note note--bad">
            <span>{projectsText.metrics.resetHint}</span>
            <button type="button" className="btn btn--sm" onClick={() => emit(emptyProjectMetrics())}>
              {projectsText.metrics.reset}
            </button>
          </div>
        ) : null}

        {hasSources ? (
          <div className="dl-metrics__toolbar">
            <div className="seg" role="group" aria-label={projectsText.metrics.modeLabel}>
              {(['live', 'as_of'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={metrics.downloads.mode === mode}
                  onClick={() => patchDownloads({ mode })}
                >
                  {mode === 'live' ? projectsText.metrics.modeLive : projectsText.metrics.modeAsOf}
                </button>
              ))}
            </div>
            <span className="muted">
              {metrics.downloads.mode === 'live'
                ? projectsText.metrics.modeHintLive
                : projectsText.metrics.modeHintAsOf}
            </span>
          </div>
        ) : null}

        {hasSources ? (
          <div className="dl-metrics__stack">
            {sources.map((row, index) => (
              <ProjectMetricsSourceRow
                key={`${row.store}-${index}`}
                row={row}
                lead={index === 0}
                index={index}
                total={sources.length}
                showAsOf={metrics.downloads.mode === 'as_of'}
                takenStores={used}
                fieldErrors={metricsSourceFieldErrors(row, metrics.downloads.mode, fieldCopy)}
                onPatch={(patch) => patchSource(index, patch)}
                onMove={moveSource}
                onRemove={() =>
                  patchDownloads({ sources: sources.filter((_, i) => i !== index) })
                }
              />
            ))}
          </div>
        ) : null}

        {nextStore ? (
          <div>
            <button
              type="button"
              className={hasSources ? 'btn btn--sm' : 'btn btn--sm btn--primary'}
              onClick={() =>
                patchDownloads({ sources: [...sources, emptySource(nextStore)] })
              }
            >
              {addLabel(nextStore)}
            </button>
          </div>
        ) : null}
      </div>
    </Field>
  );
}
