import {
  formatHealthTotal,
  healthTrendPercent,
  namesSentFromAllowlist,
  type HealthPayload,
} from './health-logic';
import { healthText as t } from './health-text';

type HealthSummaryViewProps = {
  data: HealthPayload;
};

export function HealthSummaryView({ data }: HealthSummaryViewProps) {
  const sent = namesSentFromAllowlist(data.allowlistCount, data.silent);
  const trend = healthTrendPercent(data.totalCurrent, data.totalPrevious);
  const trendClass =
    trend.direction === 'down' ? 'trend trend--down' : trend.direction === 'up' ? 'trend trend--up' : 'trend';

  return (
    <div className="panel-toolbar">
      <p className="muted" style={{ margin: 0 }}>
        <b className="health__total">{formatHealthTotal(data.totalCurrent, t.eventsWord)}</b> ·{' '}
        {t.namesSent(sent, data.allowlistCount)} · {t.missingMetric} {t.refused} · {t.missingMetric}{' '}
        {t.rateLimited} ·{' '}
        <span className={trendClass}>
          {trend.text} {t.vsPrior}
        </span>
      </p>
    </div>
  );
}