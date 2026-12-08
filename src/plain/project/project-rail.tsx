import { useEffect } from 'react';
import { trackEvent } from '../../analytics/track';
import { useRailCurrent } from './use-rail-current';

/** Fixed section rail; the section in view is marked current. Hovering or tabbing into it shows the titles. */
export function ProjectRail({ sections, label }: { sections: { id: string; title: string }[]; label: string }) {
  const current = useRailCurrent(sections.map((section) => section.id));
  useEffect(() => {
    if (current) trackEvent({ event_name: 'project_section_viewed', event_category: 'projects', properties: { section: current } });
  }, [current]);
  return (
    <ol className="rail" aria-label={label}>
      {sections.map((section, index) => (
        <li key={section.id}>
          <a href={`#${section.id}`} aria-current={section.id === current ? 'true' : undefined}>
            <span className="rail__label ink-card">
              <span className="label">{String(index + 1).padStart(2, '0')}</span> {section.title}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
