import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { PlainDocument } from './plain-document';
import type { PlainPage } from './plain-page-list';
import { SITE_ORIGIN } from './seo/site-origin';
import { VISITOR_ROUTES } from './seo/visitor-routes';
import { translate, fill } from '../i18n/messages';
import { visitorText } from '../i18n/visitor-messages';
import { privacyPolicy } from '../content/privacy/privacy-policy';

function meta(page: PlainPage, snapshot: ContentSnapshot) {
  const { locale } = page;
  if (page.routeId === 'project') {
    const project = snapshot.projects.find((row) => row.slug === page.slug);
    const summary = project?.summary || project?.headline || snapshot.profile.statement;
    return {
      title: fill(translate(locale, 'plain.project.title'), {
        projectTitle: project?.title ?? 'Project',
        displayName: snapshot.profile.display_name,
      }),
      description: fill(translate(locale, 'plain.project.description'), {
        projectSummary: summary,
      }),
    };
  }
  if (page.routeId === 'projects') {
    return {
      title: translate(locale, 'plain.projects.title'),
      description: translate(locale, 'plain.projects.description'),
    };
  }
  if (page.routeId === 'sign-in') {
    return { title: visitorText(locale, 'page.title'), description: visitorText(locale, 'page.description') };
  }
  if (page.routeId === 'privacy') {
    const policy = privacyPolicy(locale, { name: snapshot.profile.full_name, email: snapshot.profile.email });
    return { title: `${policy.title} · ${snapshot.profile.display_name}`, description: policy.description };
  }
  if (page.routeId === 'me') {
    return { title: visitorText(locale, 'me.title'), description: visitorText(locale, 'me.description') };
  }
  if (page.routeId === 'versions') {
    return {
      title: translate(locale, 'plain.versions.title'),
      description: translate(locale, 'plain.versions.description'),
    };
  }
  return {
    title: translate(locale, 'plain.about.title'),
    description: translate(locale, 'plain.about.description'),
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
    html: renderToStaticMarkup(createElement(PlainDocument, { page, snapshot })),
    title,
    description,
    // A sign-in form and a visitor's own page are no answer to a search.
    robots: VISITOR_ROUTES.has(page.routeId) ? 'noindex' : undefined,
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
