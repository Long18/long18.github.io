import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import { t } from '../i18n';
import { AboutPage } from './about-page';
import { ContactPage } from './contact-page';
import { HomePage } from './home-page';
import type { PlainPage } from './plain-page-list';
import { ProjectPage } from './project-page';
import { ProjectsIndexPage } from './projects-index-page';
import { pageJsonLd } from './seo/json-ld';
import type { OpenGraphMeta } from './seo/open-graph';
import { pageOpenGraph } from './seo/open-graph';
import { VersionsPage } from './versions-page';
import { MePage } from './visitor/me-page';
import { SignInPage } from './visitor/sign-in-page';
import { plainRouteRobots } from './routes';

function publishedProject(
  snapshot: ContentSnapshot,
  slug: string | undefined,
) {
  if (slug === undefined) {
    return undefined;
  }
  return snapshot.projects.find((p) => p.published && p.slug === slug);
}

function pageTitle(page: PlainPage, snapshot: ContentSnapshot): string {
  const name = snapshot.profile.display_name;
  switch (page.routeId) {
    case 'home':
      return `${name} — ${snapshot.profile.role}`;
    case 'about':
      return `${t(page.locale, 'plain.about.h1')} — ${name}`;
    case 'projects':
      return `${t(page.locale, 'plain.projects.h1')} — ${name}`;
    case 'project': {
      const project = publishedProject(snapshot, page.slug);
      return project ? `${project.title} — ${name}` : name;
    }
    case 'contact':
      return `${t(page.locale, 'plain.contact.h1')} — ${name}`;
    case 'versions':
      return `${t(page.locale, 'plain.versions.h1')} — ${name}`;
    case 'sign-in':
      return `${t(page.locale, 'visitor.signIn.h1')} — ${name}`;
    case 'me':
      return `${t(page.locale, 'visitor.me.h1')} — ${name}`;
    default:
      return name;
  }
}

function pageDescription(page: PlainPage, snapshot: ContentSnapshot): string {
  const { profile } = snapshot;
  switch (page.routeId) {
    case 'home':
      return profile.statement;
    case 'about':
      return profile.statement;
    case 'projects':
      return profile.role;
    case 'project': {
      const project = publishedProject(snapshot, page.slug);
      if (!project) {
        return profile.statement;
      }
      return project.headline.trim() || project.summary.trim() || profile.role;
    }
    case 'contact':
      return profile.email;
    case 'versions':
      return t(page.locale, 'plain.versions.intro');
    case 'sign-in':
      return t(page.locale, 'visitor.signIn.intro');
    case 'me':
      return t(page.locale, 'visitor.me.signedOut.intro');
    default:
      return profile.statement;
  }
}

function renderBody(page: PlainPage, snapshot: ContentSnapshot): string {
  const props = { locale: page.locale, snapshot };
  switch (page.routeId) {
    case 'home':
      return renderToString(createElement(HomePage, props));
    case 'about':
      return renderToString(createElement(AboutPage, props));
    case 'projects':
      return renderToString(createElement(ProjectsIndexPage, props));
    case 'contact':
      return renderToString(createElement(ContactPage, props));
    case 'versions':
      return renderToString(createElement(VersionsPage, props));
    case 'sign-in':
      return renderToString(createElement(SignInPage, props));
    case 'me':
      return renderToString(createElement(MePage, props));
    case 'project': {
      if (page.slug === undefined) {
        throw new Error('Project page requires slug');
      }
      return renderToString(
        createElement(ProjectPage, { ...props, slug: page.slug }),
      );
    }
    default:
      throw new Error(`Unknown route: ${page.routeId}`);
  }
}

export type RenderedPage = {
  html: string;
  title: string;
  description: string;
  robots?: string;
  jsonLd: Record<string, unknown>[];
  openGraph: OpenGraphMeta;
};

export function renderPage(page: PlainPage, snapshot: ContentSnapshot): RenderedPage {
  const title = pageTitle(page, snapshot);
  const description = pageDescription(page, snapshot);
  const robots = plainRouteRobots(page.routeId);
  return {
    html: renderBody(page, snapshot),
    title,
    description,
    robots,
    jsonLd: pageJsonLd(page, snapshot),
    openGraph: pageOpenGraph(
      page,
      title,
      description,
      snapshot.profile.display_name,
    ),
  };
}