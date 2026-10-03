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
  if (failures.length === 0) return null;

  return (
    <ul className="mt-2 space-y-1 text-sm text-red-300" data-testid="publish-check-failures">
      {failures.map((failure, index) => {
        const tab = failure.place.tab;
        const label = publishCheckLabel(failure);
        return (
          <li key={`${failure.code}-${index}`}>
            <button
              type="button"
              className="text-left underline decoration-red-800 underline-offset-2 hover:text-red-200"
              onClick={() => onFocusTab(tab)}
            >
              {label}
            </button>
            <span className="sr-only">{projectsText.publishChecks.goToTab(tab)}</span>
          </li>
        );
      })}
    </ul>
  );
}