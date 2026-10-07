import { insightsText } from '../insights-text';
import type { TrafficFilters } from '../insights-helpers';

type TrafficToolbarProps = {
  filters: TrafficFilters;
  sources: string[];
  campaigns: string[];
  onChange: (next: TrafficFilters) => void;
  onRefresh: () => void;
};

export function TrafficToolbar({ filters, sources, campaigns, onChange, onRefresh }: TrafficToolbarProps) {
  const patch = (partial: Partial<TrafficFilters>) => onChange({ ...filters, ...partial });

  return (
    <div className="panel-toolbar">
      <div className="toolbar">
        <label className="inline-field">
          {insightsText.from}
          {' '}
          <input
            className="input"
            type="date"
            value={filters.from}
            onChange={(e) => patch({ from: e.target.value })}
          />
        </label>
        <label className="inline-field">
          {insightsText.to}
          {' '}
          <input
            className="input"
            type="date"
            value={filters.to}
            onChange={(e) => patch({ to: e.target.value })}
          />
        </label>
        <select
          className="select"
          aria-label={insightsText.sourceAria}
          value={filters.source}
          onChange={(e) => patch({ source: e.target.value })}
        >
          <option value="">{insightsText.allSources}</option>
          {sources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
        <select
          className="select"
          aria-label={insightsText.campaignAria}
          value={filters.campaign}
          onChange={(e) => patch({ campaign: e.target.value })}
        >
          <option value="">{insightsText.allCampaigns}</option>
          {campaigns.map((campaign) => (
            <option key={campaign} value={campaign}>
              {campaign}
            </option>
          ))}
        </select>
      </div>
      <div className="adm-actions">
        <button className="btn" type="button" onClick={onRefresh}>
          {insightsText.refresh}
        </button>
      </div>
    </div>
  );
}