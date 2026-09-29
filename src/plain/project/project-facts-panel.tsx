import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { PlainOptionalText } from '../plain-optional-text';
import { buildFactEntries } from './project-facts';

export type ProjectFactsPanelProps = {
  locale: Locale;
  project: ResolvedProject;
};

export function ProjectFactsPanel({ locale, project }: ProjectFactsPanelProps) {
  const entries = buildFactEntries(locale, project);
  return (
    <dl className="project-page__facts">
      {entries.map(({ labelKey, value, optional }) => (
        <div key={labelKey} className="project-page__facts-row">
          <dt>{t(locale, labelKey)}</dt>
          <dd>
            {optional ? (
              <PlainOptionalText locale={locale} value={value} />
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}