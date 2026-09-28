import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { HomePage } from '../../src/plain/home-page';
import {
  chooseMode,
  nextStoredChoice,
  type PortfolioMode,
} from '../../src/plain/mode/choose-mode';
import { routePath } from '../../src/plain/routes';

function params(entries: Record<string, string>): URLSearchParams {
  return new URLSearchParams(entries);
}

function base(stored: PortfolioMode | null, query = new URLSearchParams()) {
  return chooseMode({
    webgl: true,
    reducedMotion: false,
    stored,
    query,
  });
}

describe('chooseMode', () => {
  it('prefers ?plain over everything else', () => {
    expect(
      chooseMode({
        webgl: true,
        reducedMotion: false,
        stored: 'experience',
        query: params({ plain: '' }),
      }),
    ).toBe('plain');
    expect(
      chooseMode({
        webgl: false,
        reducedMotion: false,
        stored: 'experience',
        query: params({ plain: '' }),
      }),
    ).toBe('plain');
  });

  it('prefers ?experience over stored and capability defaults', () => {
    expect(
      chooseMode({
        webgl: false,
        reducedMotion: true,
        stored: 'plain',
        query: params({ experience: '' }),
      }),
    ).toBe('experience');
  });

  it('uses stored choice when query is empty', () => {
    expect(base('plain')).toBe('plain');
    expect(base('experience')).toBe('experience');
  });

  it('prefers plain without WebGL over a stored experience choice', () => {
    expect(
      chooseMode({
        webgl: false,
        reducedMotion: false,
        stored: 'experience',
        query: new URLSearchParams(),
      }),
    ).toBe('plain');
  });

  it('falls back to plain without WebGL', () => {
    expect(
      chooseMode({
        webgl: false,
        reducedMotion: false,
        stored: null,
        query: new URLSearchParams(),
      }),
    ).toBe('plain');
  });

  it('falls back to plain when reduced motion is set', () => {
    expect(
      chooseMode({
        webgl: true,
        reducedMotion: true,
        stored: null,
        query: new URLSearchParams(),
      }),
    ).toBe('plain');
  });

  it('defaults to experience when capable and no preference', () => {
    expect(base(null)).toBe('experience');
  });
});

describe('nextStoredChoice', () => {
  it('remembers query overrides', () => {
    expect(nextStoredChoice(params({ plain: '' }), 'experience')).toBe(
      'plain',
    );
    expect(nextStoredChoice(params({ experience: '' }), 'plain')).toBe(
      'experience',
    );
  });

  it('keeps stored when query has no mode', () => {
    expect(nextStoredChoice(new URLSearchParams(), 'plain')).toBe('plain');
    expect(nextStoredChoice(new URLSearchParams(), null)).toBe(null);
  });
});

describe('home page open experience link', () => {
  it.each(['en', 'vi'] as const)('renders locale link (%s)', (locale) => {
    const snapshot = buildSnapshot(snapshotFixture, locale);
    const html = renderToString(
      createElement(HomePage, { locale, snapshot }),
    );
    const href = `${routePath('home', locale)}?experience`;
    expect(html).toContain(href);
    expect(html).toContain(t(locale, 'plain.home.openExperience'));
  });
});