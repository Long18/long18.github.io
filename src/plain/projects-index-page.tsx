import { useState } from 'react';

import { useWorksReveal } from './works/use-works-reveal';
import { WorksCursor } from './works/works-cursor';
import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { translate } from '../i18n/messages';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import { PlainTopbar } from './plain-topbar';
import { projectYear, publishedProjects } from './project/project-facts';
import { WorksCard } from './works/works-card';
import { worksClientLabel } from './works/works-client-labels';
import { WorksDeck } from './works/works-deck';
import { WorksFloor } from './works/works-floor';
import { worksTags, type WorksItem, type WorksText } from './works/works-item';
import { worksLabel } from './works/works-labels';
import { parseWorksQuery, type WorksQuery } from './works/works-query';
import { WorksSheet } from './works/works-sheet';
import { WorksShow } from './works/works-show';
import { WorksToolbar, type WorksChip } from './works/works-toolbar';
import '../styles/project-page.css';
import '../styles/works.css';

export function ProjectsIndexPage({
  page,
  snapshot,
  search = '',
}: {
  page: PlainPage;
  snapshot: ContentSnapshot;
  search?: string;
}) {
  const [query, setQuery] = useState<WorksQuery>(() => parseWorksQuery(search));
  const [look, setLook] = useState<WorksItem | null>(null);
  const locale = page.locale;
  const base = `${locale === 'vi' ? '/vi' : ''}/projects/`;
  const soon = translate(locale, 'hud.dock.comingSoon');
  const published = publishedProjects(snapshot.projects);
  const categories = snapshot.categories
    .filter((category) => category.published)
    .sort((a, b) => a.sort - b.sort)
    .map((category) => ({
      ...category,
      count: published.filter((project) => project.category_id === category.id).length,
    }))
    .filter((category) => category.count > 0);
  const active = categories.find((category) => category.slug === query.cat);
  const items: WorksItem[] = published.map((project, index) => {
    const category = categories.find((row) => row.id === project.category_id);
    return {
      project,
      number: String(index + 1).padStart(2, '0'),
      href: `${base}${project.slug}/`,
      category: category?.label ?? '',
      categorySlug: category?.slug ?? '',
      year: projectYear(project),
      role: project.role || soon,
      tags: worksTags(category?.label, project.engine),
    };
  });
  const shown = active ? items.filter((item) => item.categorySlug === active.slug) : items;
  const chips: WorksChip[] = [
    { slug: null, label: stageCopy(snapshot, locale, 'explore')['first-chip'], count: published.length },
    ...categories.map((category) => ({ slug: category.slug, label: category.label, count: category.count })),
  ];
  const text: WorksText = {
    action: stageCopy(snapshot, locale, 'shipped').action,
    view: worksLabel(locale, 'view'),
    soon,
    roleLabel: worksLabel(locale, 'role'),
  };
  const pick = (next: WorksQuery, href: string) => {
    setQuery(next);
    window.history.replaceState(window.history.state, '', href);
  };
  const layoutLabel = worksLabel(locale, query.layout);
  useWorksReveal(`${query.layout}:${active?.slug ?? 'all'}`);
  return (
    <PlainPageFrame
      title={worksLabel(locale, 'worksTitle')}
      page={page}
      className="works"
      level={
        <>
          <b>{worksLabel(locale, 'plainLevel')}</b>
          {worksLabel(locale, 'plainNote')}
        </>
      }
      before={
        <PlainTopbar
          page={page}
          backHref="/"
          backLabel={translate(locale, 'plain.experience')}
          title={worksLabel(locale, 'works')}
        />
      }
    >
      <WorksToolbar
        base={base}
        locale={locale}
        query={{ ...query, cat: active?.slug ?? null }}
        chips={chips}
        onPick={pick}
      />
      <p className="count label" aria-live="polite">
        {shown.length} {worksLabel(locale, 'projects')}
      </p>
      {query.layout === 'showcase' ? (
        <section className="showcase" aria-label={layoutLabel}>
          {shown.map((item) => (
            <WorksShow key={item.project.slug} item={item} text={text} />
          ))}
        </section>
      ) : null}
      {query.layout === 'grid' ? (
        <ul className="grid" aria-label={layoutLabel}>
          {shown.map((item) => (
            <WorksCard
              key={item.project.slug}
              item={item}
              text={text}
              lookLabel={worksClientLabel(locale, 'look')}
              onLook={setLook}
            />
          ))}
        </ul>
      ) : null}
      {query.layout === 'deck' ? (
        <WorksDeck key={active?.slug ?? 'all'} items={shown} text={text} locale={locale} label={layoutLabel} />
      ) : null}
      {query.layout === 'cards' ? (
        <WorksFloor
          key={active?.slug ?? 'all'}
          items={shown}
          text={text}
          locale={locale}
          label={layoutLabel}
          mark={translate(locale, 'hud.loader.word')}
          categoryOrder={categories.map((category) => category.slug)}
        />
      ) : null}
      <WorksCursor />
      <WorksSheet
        item={look}
        text={text}
        closeLabel={worksClientLabel(locale, 'close')}
        onClose={() => setLook(null)}
      />
    </PlainPageFrame>
  );
}
