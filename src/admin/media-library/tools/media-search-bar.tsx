import { filtersActive, NO_FILTERS, type MediaFilters } from '../explorer/media-search';
import { toolsText } from './tools-text';

const t = toolsText.search;

type MediaSearchBarProps = {
  filters: MediaFilters;
  tagNames: string[];
  resultCount: number;
  onChange: (next: MediaFilters) => void;
};

/** Search by name or tag across the whole library, narrowed by type, tag, use and date (kept in the URL). */
export function MediaSearchBar({ filters, tagNames, resultCount, onChange }: MediaSearchBarProps) {
  const set = <K extends keyof MediaFilters>(key: K, value: MediaFilters[K]) => onChange({ ...filters, [key]: value });
  const active = filtersActive(filters);
  return (
    <form role="search" className="mlib-search" aria-label={t.label} onSubmit={(e) => e.preventDefault()}>
      <input
        id="mlib-search"
        className="input mlib-search__q"
        type="search"
        aria-label={t.label}
        placeholder={t.placeholder}
        value={filters.q}
        onChange={(e) => set('q', e.target.value)}
      />
      <select className="select" aria-label={t.type} value={filters.type} onChange={(e) => set('type', e.target.value as MediaFilters['type'])}>
        {(Object.keys(t.types) as MediaFilters['type'][]).map((k) => (
          <option key={k} value={k}>
            {t.types[k]}
          </option>
        ))}
      </select>
      {tagNames.length || filters.tag ? (
        <select className="select" aria-label={t.tag} value={filters.tag} onChange={(e) => set('tag', e.target.value)}>
          <option value="">{t.anyTag}</option>
          {[...new Set([...tagNames, filters.tag].filter(Boolean))].map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      ) : null}
      <select className="select" aria-label={t.used} value={filters.used} onChange={(e) => set('used', e.target.value as MediaFilters['used'])}>
        {(Object.keys(t.useds) as MediaFilters['used'][]).map((k) => (
          <option key={k} value={k}>
            {t.useds[k]}
          </option>
        ))}
      </select>
      <input className="input" type="date" aria-label={t.from} value={filters.from} max={filters.to || undefined} onChange={(e) => set('from', e.target.value)} />
      <input className="input" type="date" aria-label={t.to} value={filters.to} min={filters.from || undefined} onChange={(e) => set('to', e.target.value)} />
      {active ? (
        <>
          <span className="badge" role="status">
            {t.results(resultCount)}
          </span>
          <button type="button" className="btn btn--sm" onClick={() => onChange(NO_FILTERS)}>
            {t.clear}
          </button>
        </>
      ) : null}
    </form>
  );
}
