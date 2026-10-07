import type { VisitorMetricCard } from './visitors-metrics';

type VisitorsMetricsViewProps = {
  cards: VisitorMetricCard[];
  ariaLabel: string;
};

export function VisitorsMetricsView({ cards, ariaLabel }: VisitorsMetricsViewProps) {
  return (
    <div className="metrics" aria-label={ariaLabel}>
      {cards.map((card) => (
        <div key={card.label} className="card metric">
          <span className="metric__icon" aria-hidden>
            {card.icon}
          </span>
          <span className="metric__label">{card.label}</span>
          <span className="metric__value">
            {card.value}
            <span className={card.trendClass}>{card.trend}</span>
          </span>
        </div>
      ))}
    </div>
  );
}