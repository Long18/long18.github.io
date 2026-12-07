import { insightsText } from '../insights-text';

type TrafficToolbarProps = {
  source: string;
  campaign: string;
  sources: string[];
  campaigns: string[];
  onSource: (next: string) => void;
  onCampaign: (next: string) => void;
  onRefresh: () => void;
};

export function TrafficToolbar({
  source,
  campaign,
  sources,
  campaigns,
  onSource,
  onCampaign,
  onRefresh,
}: TrafficToolbarProps) {
  return (
    <div className="panel-toolbar">
      <div className="toolbar" role="group" aria-label={insightsText.filtersAria}>
        <select
          className="select"
          aria-label={insightsText.sourceAria}
          value={source}
          onChange={(e) => onSource(e.target.value)}
        >
          <option value="">{insightsText.allSources}</option>
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className="select"
          aria-label={insightsText.campaignAria}
          value={campaign}
          onChange={(e) => onCampaign(e.target.value)}
        >
          <option value="">{insightsText.allCampaigns}</option>
          {campaigns.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="btn btn--sm" type="button" onClick={onRefresh}>
          {insightsText.refresh}
        </button>
      </div>
    </div>
  );
}
