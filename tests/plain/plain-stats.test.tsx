import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { stageCopy } from '../../src/content/stage-copy';
import { playerData } from '../../src/engine/stages/player/player-data';
import { shippedProjects } from '../../src/engine/stages/shipped/shipped-projects';
import { stageDataStack } from '../../src/engine/stages/stage-data';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';

describe('plain page game numbers', () => {
  for (const locale of ['en', 'vi'] as const) {
    it(`about shows years, shipped and skills with the stage labels (${locale})`, () => {
      const snapshot = loadSnapshot(locale);
      const page = listPages(snapshot).find((p) => p.routeId === 'about' && p.locale === locale)!;
      const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);
      const years = playerData(snapshot, new Date()).years;
      const text = (id: 'player' | 'shipped' | 'stack') => stageCopy(snapshot, locale, id)['game-label'];
      expect(html).toContain(`<dt>${text('player')}</dt><dd>${years}</dd>`);
      expect(html).toContain(`<dt>${text('shipped')}</dt><dd>${shippedProjects(snapshot).length}</dd>`);
      expect(html).toContain(`<dt>${text('stack')}</dt><dd>${stageDataStack(snapshot).coins.length}</dd>`);
    });
  }

  it('prerendered pages carry the ink duotone filter', () => {
    const snapshot = loadSnapshot('en');
    const page = listPages(snapshot).find((p) => p.routeId === 'projects')!;
    expect(renderPage(page, snapshot).html).toContain('id="ink-duotone"');
  });
});
