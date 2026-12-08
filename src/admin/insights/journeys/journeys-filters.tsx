import { type JourneyFilters, NO_FILTERS } from './journeys-filter-logic';
import { journeysText as t } from './journeys-text';

type JourneysFiltersProps = {
  filters: JourneyFilters;
  sources: string[];
  devices: string[];
  countries: string[];
  shown: number;
  total: number;
  onChange: (next: JourneyFilters) => void;
};

/** Who, source, device and country; a page or country opened from Traffic shows as a chip to clear. */
export function JourneysFilters({ filters, sources, devices, countries, shown, total, onChange }: JourneysFiltersProps) {
  const set = (patch: Partial<JourneyFilters>) => onChange({ ...filters, ...patch });
  const selects = [
    { key: 'source' as const, all: t.allSources, options: sources },
    { key: 'device' as const, all: t.allDevices, options: devices },
    { key: 'country' as const, all: t.allCountries, options: countries },
  ];
  const any = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  return (
    <div className="journeys-filters" role="group" aria-label={t.filtersAria}>
      <div className="seg" role="group" aria-label={t.whoAria}>
        {(['all', 'signedIn', 'anonymous'] as const).map((who) => (
          <button key={who} type="button" aria-pressed={filters.who === who} onClick={() => set({ who })}>
            {t.who[who]}
          </button>
        ))}
      </div>
      {selects.map(({ key, all, options }) => {
        const value = filters[key];
        const list = value && !options.includes(value) ? [value, ...options] : options;
        return (
          <select key={key} className="select" aria-label={all} value={value} onChange={(e) => set({ [key]: e.target.value })}>
            <option value="">{all}</option>
            {list.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      })}
      {filters.page ? (
        <button type="button" className="chip" aria-label={t.clearFilter(t.viewedPage(filters.page))} onClick={() => set({ page: '' })}>
          {t.viewedPage(filters.page)} <span aria-hidden="true">×</span>
        </button>
      ) : null}
      {any ? (
        <button type="button" className="btn btn--sm" onClick={() => onChange(NO_FILTERS)}>
          {t.clearAll}
        </button>
      ) : null}
      <span className="muted journeys-filters__count" role="status">
        {t.shown(shown, total)}
      </span>
    </div>
  );
}
