export const WORKS_LAYOUTS = ['showcase', 'grid', 'deck', 'cards'] as const;

export type WorksLayout = (typeof WORKS_LAYOUTS)[number];

export type WorksQuery = { layout: WorksLayout; cat: string | null };

export function parseWorksQuery(search: string): WorksQuery {
  const params = new URLSearchParams(search);
  const layout = params.get('layout');
  return {
    layout: WORKS_LAYOUTS.find((name) => name === layout) ?? 'showcase',
    cat: params.get('cat') || null,
  };
}

/** Index URL for a query; defaults are left out so the pre-rendered page is the canonical one. */
export function worksHref(base: string, query: WorksQuery): string {
  const params = new URLSearchParams();
  if (query.layout !== 'showcase') params.set('layout', query.layout);
  if (query.cat) params.set('cat', query.cat);
  const search = params.toString();
  return search ? `${base}?${search}` : base;
}
