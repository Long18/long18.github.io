import { insightsText } from '../insights-text';
import type { TrafficFilters } from './traffic-daily-data';
import { trafficText } from './traffic-text';

type TrafficToolbarProps = {
  filters: TrafficFilters;
  sources: string[];
  campaigns: string[];
  mediums: string[];
  onFilter: (kind: keyof TrafficFilters, value: string) => void;
  onClear: () => void;
  onRefresh: () => void;
};

/** Source, campaign and medium; a row clicked in a breakdown sets the same filter. */
export function TrafficToolbar({ filters, sources, campaigns, mediums, onFilter, onClear, onRefresh }: TrafficToolbarProps) {
  const selects: { kind: keyof TrafficFilters; aria: string; all: string; options: string[] }[] = [
    { kind: 'source', aria: insightsText.sourceAria, all: insightsText.allSources, options: sources },
    { kind: 'campaign', aria: insightsText.campaignAria, all: insightsText.allCampaigns, options: campaigns },
    { kind: 'medium', aria: trafficText.mediumAria, all: trafficText.allMediums, options: mediums },
  ];
  const filtered = Boolean(filters.source || filters.campaign || filters.medium);

  return (
    <div className="toolbar" role="group" aria-label={insightsText.filtersAria}>
      {selects.map(({ kind, aria, all, options }) => {
        const value = filters[kind] ?? '';
        // Keep a value picked from a breakdown row even if the list does not hold it.
        const list = value && !options.includes(value) ? [value, ...options] : options;
        return (
          <select key={kind} className="select" aria-label={aria} value={value} onChange={(e) => onFilter(kind, e.target.value)}>
            <option value="">{all}</option>
            {list.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      })}
      {filtered ? (
        <button className="btn btn--sm" type="button" onClick={onClear}>
          {trafficText.clearFilters}
        </button>
      ) : null}
      <button className="btn btn--sm" type="button" onClick={onRefresh}>
        {insightsText.refresh}
      </button>
    </div>
  );
}
