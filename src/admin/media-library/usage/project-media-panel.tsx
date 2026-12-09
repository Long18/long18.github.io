import { Link } from 'react-router';

import { mediaLibraryText as m } from '../media-library-text';
import { useProjectMedia } from './use-project-media';

const t = m.projectPanel;

/** Under the project editor: every library file the saved project uses, with a link into the library. */
export function ProjectMediaPanel({ projectId, savedKey }: { projectId: string; savedKey: string }) {
  const groups = useProjectMedia(projectId, savedKey);
  return (
    <section className="card mlib-project" aria-labelledby="project-media-library-title">
      <div className="card__head">
        <h2 id="project-media-library-title">{t.title}</h2>
        <span className="muted mlib-project__hint">{t.hint}</span>
      </div>
      <div className="card__body">
        {!groups ? (
          <p className="muted">{t.loading}</p>
        ) : !groups.length ? (
          <p className="muted">{t.empty}</p>
        ) : (
          <dl className="mlib-project__list">
            {groups.map((group) => (
              <div key={group.field}>
                <dt>{group.label}</dt>
                {group.items.map((item) => (
                  <dd key={item.key}>
                    <span className="mlib-project__name">{item.name}</span>
                    <Link className="btn btn--sm" to={item.href}>
                      {t.show}
                    </Link>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
