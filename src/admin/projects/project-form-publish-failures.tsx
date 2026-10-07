import type { PublishCheckFailure, PublishCheckTab } from './publish-checks';
import { publishCheckLabel, projectsText } from './projects-text';

type ProjectFormPublishFailuresProps = {
  failures: PublishCheckFailure[];
  onFocusTab: (tab: PublishCheckTab) => void;
};

export function ProjectFormPublishFailures({
  failures,
  onFocusTab,
}: ProjectFormPublishFailuresProps) {
  if (failures.length === 0) {
    return <p className="field__hint">{projectsText.publishChecks.allPassed}</p>;
  }

  return (
    <ul className="checks" data-testid="publish-check-failures">
      {failures.map((failure, index) => {
        const tab = failure.place.tab;
        const label = publishCheckLabel(failure);
        return (
          <li key={`${failure.code}-${index}`} data-fail>
            <button type="button" className="btn btn--sm" onClick={() => onFocusTab(tab)}>
              {label}
            </button>
            <span className="sr-only">{projectsText.publishChecks.goToTab(tab)}</span>
          </li>
        );
      })}
    </ul>
  );
}
