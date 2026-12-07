import { INSIGHTS_RANGES, type InsightsRange } from './insights-helpers';
import { insightsText } from './insights-text';

type InsightsRangeSegProps = {
  value: InsightsRange;
  onChange: (range: InsightsRange) => void;
};

/** One date range for every tab that reads one, as Supabase's report pages do. */
export function InsightsRangeSeg({ value, onChange }: InsightsRangeSegProps) {
  return (
    <div className="seg" role="group" aria-label={insightsText.rangeAria}>
      {INSIGHTS_RANGES.map((range) => (
        <button key={range} type="button" aria-pressed={range === value} onClick={() => onChange(range)}>
          {insightsText.ranges[range]}
        </button>
      ))}
    </div>
  );
}
