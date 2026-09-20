import type { TriggeredPhase } from './triggered-visibility';

export type StageHeadlineProps = {
  headline: string;
  subtitle?: string;
  phase: TriggeredPhase;
  reducedMotion: boolean;
};

export function StageHeadline({
  headline,
  subtitle,
  phase,
  reducedMotion,
}: StageHeadlineProps) {
  const visible = phase === 'in';
  return (
    <div
      className="stage-headline pointer-events-auto"
      data-visible={visible ? 'true' : 'false'}
      data-reduced={reducedMotion ? 'true' : 'false'}
    >
      <p className="stage-headline__title">{headline}</p>
      {subtitle ? (
        <p className="stage-headline__subtitle">{subtitle}</p>
      ) : null}
    </div>
  );
}