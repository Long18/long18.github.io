import type { ReactNode } from 'react';

import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { PlainOptionalText } from '../plain-optional-text';
import { projectYears } from '../project-years';
import { routePath } from '../routes';

import { formatProjectNumber, wrapDeckIndex } from './works-data';
import { WorksCover } from './works-cover';
import type { WorksIndexState } from './works-query';
import { worksIndexHref } from './works-query';

export type WorksDeckLayoutProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  projects: ResolvedProject[];
  state: WorksIndexState;
};

export function WorksDeckLayout({
  locale,
  projects,
  state,
}: WorksDeckLayoutProps) {
  if (projects.length === 0) {
    return null;
  }
  const safeIndex = Math.min(state.deckIndex, projects.length - 1);
  const project = projects[safeIndex]!;

  const stepHref = (delta: -1 | 1) =>
    worksIndexHref(locale, {
      ...state,
      deckIndex: wrapDeckIndex(safeIndex, delta, projects.length),
    });

  return (
    <section className="works-deck mt-8" aria-label={t(locale, 'plain.works.deck.aria')}>
      <p className="works-deck__count text-sm text-[var(--hud-fg-muted)]" aria-live="polite">
        {safeIndex + 1} / {projects.length}
      </p>
      <div className="works-deck__card mt-4">
        <input
          type="checkbox"
          id="works-deck-flip"
          className="works-deck__flip-input sr-only"
        />
        <WorksDeckFaces locale={locale} project={project} total={projects.length} />
      </div>
      <div className="works-deck__controls mt-4 flex flex-wrap items-center gap-3">
        <a href={stepHref(-1)} className="works-deck__step inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--hud-border)] px-3">
          {t(locale, 'plain.works.deck.prev')}
        </a>
        <label
          htmlFor="works-deck-flip"
          className="works-deck__flip inline-flex min-h-11 cursor-pointer items-center rounded-md border border-[var(--hud-border)] px-3"
        >
          {t(locale, 'plain.works.deck.flip')}
        </label>
        <a href={stepHref(1)} className="works-deck__step inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--hud-border)] px-3">
          {t(locale, 'plain.works.deck.next')}
        </a>
      </div>
      <p className="works-deck__face-live sr-only" aria-live="polite">
        {t(locale, 'plain.works.deck.faceFront')}
      </p>
    </section>
  );
}

type FacesProps = {
  locale: Locale;
  project: ResolvedProject;
  total: number;
};

function WorksDeckFaces({ locale, project, total }: FacesProps) {
  const href = routePath('project', locale, project.slug);
  return (
    <div className="works-deck__faces relative min-h-64">
      <DeckFaceFront>
        <WorksCover cover={project.cover} title={project.title} className="works-deck__cover" />
        <p className="mt-3 text-sm text-[var(--hud-fg-muted)]">
          {formatProjectNumber(project.sort)} / {String(total).padStart(2, '0')}
        </p>
        <h2 className="mt-1 text-xl font-semibold">{project.title}</h2>
        <p className="text-sm text-[var(--hud-fg-muted)]">{projectYears(project)}</p>
      </DeckFaceFront>
      <DeckFaceBack>
        <p className="text-sm leading-relaxed">
          <PlainOptionalText locale={locale} value={project.summary} />
        </p>
        <p className="mt-3 text-sm text-[var(--hud-fg-muted)]">
          {t(locale, 'plain.projects.outcome')}:{' '}
          <PlainOptionalText locale={locale} value={project.outcome} />
        </p>
        {project.highlights.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm">
            {project.highlights.map((item, i) => (
              <li key={`${item.title}-${i}`}>
                <strong>{item.title}</strong>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-3 text-sm">
          {t(locale, 'plain.projects.role')}:{' '}
          <PlainOptionalText locale={locale} value={project.role} />
        </p>
        <a href={href} className="works-deck__open mt-4 inline-flex min-h-11 items-center underline">
          {t(locale, 'plain.works.openProject')}
        </a>
      </DeckFaceBack>
    </div>
  );
}

function DeckFaceFront({ children }: { children: ReactNode }) {
  return <div className="works-deck__face works-deck__face--front rounded-xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-4">{children}</div>;
}

function DeckFaceBack({ children }: { children: ReactNode }) {
  return (
    <div className="works-deck__face works-deck__face--back rounded-xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-4">
      {children}
    </div>
  );
}