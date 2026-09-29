import { routePath } from '../routes';
import type { Locale } from '../../i18n';

export type WorksLayout = 'showcase' | 'grid' | 'deck';

export type WorksIndexState = {
  layout: WorksLayout;
  categorySlug: string;
  deckIndex: number;
};

export const DEFAULT_WORKS_STATE: WorksIndexState = {
  layout: 'showcase',
  categorySlug: 'all',
  deckIndex: 0,
};

const LAYOUTS = new Set<WorksLayout>(['showcase', 'grid', 'deck']);

export function parseWorksQuery(search: string): WorksIndexState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const layoutRaw = params.get('layout') ?? 'showcase';
  const layout = LAYOUTS.has(layoutRaw as WorksLayout)
    ? (layoutRaw as WorksLayout)
    : 'showcase';
  const categorySlug = params.get('cat')?.trim() || 'all';
  const deckRaw = Number.parseInt(params.get('deck') ?? '0', 10);
  const deckIndex = Number.isFinite(deckRaw) && deckRaw >= 0 ? deckRaw : 0;
  return { layout, categorySlug, deckIndex };
}

export function buildWorksSearch(state: WorksIndexState): string {
  const params = new URLSearchParams();
  if (state.layout !== 'showcase') {
    params.set('layout', state.layout);
  }
  if (state.categorySlug !== 'all') {
    params.set('cat', state.categorySlug);
  }
  if (state.layout === 'deck' && state.deckIndex > 0) {
    params.set('deck', String(state.deckIndex));
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function worksIndexHref(locale: Locale, state: WorksIndexState): string {
  return `${routePath('projects', locale)}${buildWorksSearch(state)}`;
}