import { adminText } from '../admin-text';

import { ComingSoonView } from './coming-soon-view';
import type { ComingSoonItem } from './coming-soon';
import { OverviewCountsView } from './overview-counts-view';
import type { OverviewCounts } from './overview-counts';
import { PublishSiteView } from './publish-site-view';
import type { PublishUiState } from './publish-site';

type OverviewContentViewProps = {
  loading: boolean;
  error: boolean;
  counts: OverviewCounts;
  comingSoon: ComingSoonItem[];
  publishState: PublishUiState;
  onPublish: () => void;
};

export function OverviewContentView({
  loading,
  error,
  counts,
  comingSoon,
  publishState,
  onPublish,
}: OverviewContentViewProps) {
  if (loading) {
    return <p className="text-sm text-zinc-400">{adminText.overview.loading}</p>;
  }
  if (error) {
    return <p className="text-sm text-red-400">{adminText.overview.loadError}</p>;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-100">{adminText.overviewTitle}</h1>
        <p className="mt-2 text-sm text-zinc-400">{adminText.overviewBody}</p>
      </header>
      <OverviewCountsView counts={counts} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ComingSoonView items={comingSoon} />
        <PublishSiteView state={publishState} onPublish={onPublish} />
      </div>
    </div>
  );
}