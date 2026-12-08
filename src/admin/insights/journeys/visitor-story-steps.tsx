/** Ordered steps of one visit: offset from the start, the sentence, and how long the visitor stayed. */
import type { StoryStep } from './visitor-story-logic';
import { formatDuration } from './visitor-story-logic';
import { visitorStoryText as t } from './visitor-story-text';

const offset = (sec: number) => `+${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

export function VisitorStorySteps({ steps }: { steps: StoryStep[] }) {
  if (steps.length === 0) return <p className="muted">{t.empty}</p>;
  return (
    <ol className="vs-steps">
      {steps.map((step) => (
        <li key={step.key} className={`vs-step vs-step--${step.kind}`}>
          <span className="vs-step__time">{offset(step.offsetSec)}</span>
          <details className="vs-step__body">
            <summary>
              {step.label}
              {step.dwellSec ? <span className="vs-step__dwell"> · {t.stayed(formatDuration(step.dwellSec))}</span> : null}
            </summary>
            <pre>{JSON.stringify(step.properties, null, 2)}</pre>
          </details>
        </li>
      ))}
    </ol>
  );
}
