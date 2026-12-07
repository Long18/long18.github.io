import { getEventDisplayName } from '../enhanced-data';

import { formatDurationMs, type StepEvent } from './journeys-logic';
import { journeysText as t } from './journeys-text';

type JourneysStepsTableProps = {
  /** Steps in time order. */
  steps: StepEvent[];
};

/** Session events as a compact table; time is the offset from the first event. */
export function JourneysStepsTable({ steps }: JourneysStepsTableProps) {
  const start = Date.parse(steps[0].occurred_at);
  return (
    <table className="table cards kv-table">
      <thead>
        <tr>
          <th scope="col">{t.time}</th>
          <th scope="col">{t.event}</th>
          <th scope="col">{t.page}</th>
        </tr>
      </thead>
      <tbody>
        {steps.map((step, i) => (
          <tr key={`${step.occurred_at}-${i}`}>
            <td className="num" data-label={t.time}>
              <time dateTime={step.occurred_at}>+{formatDurationMs(Date.parse(step.occurred_at) - start)}</time>
            </td>
            <td data-label={t.event}>{getEventDisplayName(step.event_name)}</td>
            <td data-label={t.page}>
              <code>{step.page_path}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
