import type { FunnelStep } from '../enhanced-types';
import { getEventDisplayName } from '../enhanced-format';
import { rankBarWidth } from '../insights-helpers';

export type FunnelRow = {
  key: string;
  name: string;
  count: number;
  /** Bar width relative to step 1. */
  width: string;
  /** Share of the previous step; null on step 1. */
  conversion: string | null;
  dropOff: string | null;
};

const percent = (n: number) => `${n.toFixed(1)}%`;

export function funnelRows(steps: FunnelStep[]): FunnelRow[] {
  const first = steps[0]?.count ?? 0;
  return steps.map((step, index) => ({
    key: step.step,
    name: getEventDisplayName(step.step),
    count: step.count,
    width: rankBarWidth(step.count, first),
    conversion: index === 0 ? null : percent(step.rate),
    dropOff: index === 0 ? null : percent(step.dropOff),
  }));
}

export function funnelSummary(steps: FunnelStep[]): { start: number; completed: number; overall: string } {
  const start = steps[0]?.count ?? 0;
  const completed = steps.length > 0 ? steps[steps.length - 1].count : 0;
  return { start, completed, overall: percent(start > 0 ? (completed / start) * 100 : 0) };
}
