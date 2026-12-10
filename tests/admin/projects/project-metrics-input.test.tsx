import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ProjectMetricsInput } from '../../../src/admin/projects/project-metrics-input';
import {
  emptyProjectMetrics,
  stringifyProjectMetrics,
} from '../../../src/admin/projects/projects-helpers';
import { projectsText } from '../../../src/admin/projects/projects-text';

afterEach(() => cleanup());

describe('ProjectMetricsInput', () => {
  it('shows an empty Stage 2 preview and a primary add action', () => {
    render(
      <ProjectMetricsInput
        metricsText={stringifyProjectMetrics(emptyProjectMetrics())}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText(projectsText.metrics.previewEmpty)).toBeTruthy();
    expect(screen.getByRole('button', { name: projectsText.metrics.addGooglePlay })).toBeTruthy();
  });

  it('keeps an incomplete row and shows field errors', () => {
    let latest = stringifyProjectMetrics(emptyProjectMetrics());
    const { rerender } = render(
      <ProjectMetricsInput metricsText={latest} onChange={(text) => { latest = text; }} />,
    );

    fireEvent.click(screen.getByRole('button', { name: projectsText.metrics.addGooglePlay }));
    rerender(<ProjectMetricsInput metricsText={latest} onChange={(text) => { latest = text; }} />);

    expect(screen.getByText(projectsText.metrics.packageRequired)).toBeTruthy();
    expect(screen.getByText(projectsText.metrics.figureRequired)).toBeTruthy();
    expect(screen.getByText(projectsText.metrics.previewIncomplete)).toBeTruthy();
    expect(screen.getByText(projectsText.metrics.leadBadge)).toBeTruthy();
  });

  it('moves the complete row to the top for the Stage 2 preview', () => {
    let latest = stringifyProjectMetrics({
      downloads: {
        mode: 'live',
        sources: [
          {
            store: 'google_play',
            source: '',
            value: 0,
            as_of: null,
            fetched_at: null,
          },
          {
            store: 'app_store',
            source: '6742034673',
            value: 50000,
            as_of: null,
            fetched_at: null,
          },
        ],
      },
    });
    const { rerender } = render(
      <ProjectMetricsInput metricsText={latest} onChange={(text) => { latest = text; }} />,
    );
    expect(screen.getByText(projectsText.metrics.previewIncomplete)).toBeTruthy();

    fireEvent.click(screen.getAllByLabelText('Move up')[1]!);
    rerender(<ProjectMetricsInput metricsText={latest} onChange={(text) => { latest = text; }} />);

    expect(screen.getByText('50000+ downloads')).toBeTruthy();
  });
});
