import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Skeleton } from '../../src/components/ui/skeleton';
import { SkeletonRegion } from '../../src/components/ui/skeleton-region';
import { SkeletonChart } from '../../src/admin/kit/skeleton-chart';
import { SkeletonForm } from '../../src/admin/kit/skeleton-form';
import { SkeletonStats } from '../../src/admin/kit/skeleton-stats';
import { SkeletonTable } from '../../src/admin/kit/skeleton-table';

describe('SkeletonRegion', () => {
  it('announces the label as a busy status region', () => {
    const markup = renderToStaticMarkup(
      <SkeletonRegion label="Loading projects">
        <Skeleton />
      </SkeletonRegion>,
    );
    expect(markup).toContain('role="status"');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('>Loading projects</span>');
  });
});

describe('Skeleton blocks', () => {
  it('are decorative and carry no text', () => {
    const markup = renderToStaticMarkup(<Skeleton className="skeleton-line" />);
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('skeleton skeleton-line');
    expect(markup.replace(/<[^>]*>/g, '')).toBe('');
  });
});

describe('SkeletonTable', () => {
  it('draws a header row plus the requested body rows and columns', () => {
    const markup = renderToStaticMarkup(<SkeletonTable columns={3} rows={5} />);
    expect(markup.match(/<tr>/g)).toHaveLength(6);
    expect(markup.match(/<th>/g)).toHaveLength(3);
    expect(markup.match(/<td>/g)).toHaveLength(15);
  });

  it('is a status region only when given a label', () => {
    expect(renderToStaticMarkup(<SkeletonTable />)).not.toContain('role="status"');
    expect(renderToStaticMarkup(<SkeletonTable label="Loading" />)).toContain('role="status"');
  });
});

describe('admin skeleton shapes', () => {
  it('render their blocks with no hardcoded colour', () => {
    const markup = [
      renderToStaticMarkup(<SkeletonForm label="Loading" fields={3} />),
      renderToStaticMarkup(<SkeletonStats label="Loading" count={4} />),
      renderToStaticMarkup(<SkeletonChart label="Loading" />),
    ].join('');
    expect(markup.match(/skeleton-input/g)).toHaveLength(3);
    expect(markup.match(/skeleton-kpi/g)).toHaveLength(4);
    expect(markup).not.toMatch(/#[0-9a-f]{3,6}\b/i);
  });
});
