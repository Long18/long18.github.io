import { useId } from 'react';

import { dateColumnToMonth, monthToDateColumn } from '../kit/month-value';

import { AboutField } from './about-field';
import { aboutText } from './about-text';

type AboutDateRangeProps = {
  startedOn: string;
  endedOn: string | null;
  errors: Record<string, string>;
  onField: (path: string, value: unknown) => void;
};

/** Started and Ended month inputs, stored as date columns. */
export function AboutDateRange({ startedOn, endedOn, errors, onField }: AboutDateRangeProps) {
  const uid = useId();

  return (
    <div className="row">
      <AboutField label={aboutText.startedOn} htmlFor={`${uid}-start`} error={errors.started_on}>
        <input
          className="input"
          id={`${uid}-start`}
          type="month"
          value={dateColumnToMonth(startedOn)}
          onChange={(e) => onField('started_on', monthToDateColumn(e.target.value) ?? '')}
        />
      </AboutField>
      <AboutField
        label={aboutText.endedOn}
        htmlFor={`${uid}-end`}
        hint={aboutText.hints.endedOn}
        error={errors.ended_on}
      >
        <input
          className="input"
          id={`${uid}-end`}
          type="month"
          value={dateColumnToMonth(endedOn)}
          onChange={(e) =>
            onField('ended_on', e.target.value.trim() ? monthToDateColumn(e.target.value) : null)
          }
        />
      </AboutField>
    </div>
  );
}
