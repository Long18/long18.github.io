import { Fragment, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { InkDuotoneFilter } from '../components/ink/ink-duotone-filter';
import { PlainDocument } from './plain-document';
import type { PlainPage } from './plain-page-list';
import { SITE_ORIGIN } from './seo/site-origin';

function meta(page: PlainPage, snapshot: ContentSnapshot) {
  if (page.routeId === 'project') {
    const project = snapshot.projects.find((row) => row.slug === page.slug);
    return {
      title: `${project?.title ?? 'Project'} · ${snapshot.profile.display_name}`,
      description: project?.summary || project?.headline || snapshot.profile.statement,
    };
  }
  if (page.routeId === 'projects') {
    return {
      title: `Projects · ${snapshot.profile.display_name}`,
      description: snapshot.profile.statement,
    };
  }
  if (page.routeId === 'versions') {
    return {
      title: `Earlier versions · ${snapshot.profile.display_name}`,
      description: snapshot.profile.statement,
    };
  }
  return {
    title: `${snapshot.profile.full_name} · ${snapshot.profile.role}`,
    description: snapshot.profile.statement,
  };
}

export function renderPage(page: PlainPage, snapshot: ContentSnapshot) {
  const { title, description } = meta(page, snapshot);
  const project = snapshot.projects.find((row) => row.slug === page.slug);
  const jsonLd =
    page.routeId === 'about'
      ? [{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: snapshot.profile.full_name,
          jobTitle: snapshot.profile.role,
        }]
      : page.routeId === 'project'
        ? [{
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project?.title ?? '',
            description,
          }]
        : [];
  return {
    html: renderToStaticMarkup(
      createElement(Fragment, null, createElement(InkDuotoneFilter), createElement(PlainDocument, { page, snapshot })),
    ),
    title,
    description,
    robots: undefined,
    jsonLd,
    openGraph: {
      title,
      description,
      url: `${SITE_ORIGIN}${page.path}`,
      locale: page.locale === 'vi' ? 'vi_VN' : 'en_US',
      type: 'website',
      image: `${SITE_ORIGIN}/favicon.ico`,
      imageAlt: snapshot.profile.full_name,
    },
  };
}
