import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import { t } from '../../i18n';
import type { Locale } from '../../i18n';
import type { PlainRouteId } from '../routes';
import { SITE_ORIGIN } from './site-origin';

type JsonLdPage = {
  routeId: PlainRouteId;
  locale: Locale;
  path: string;
  slug?: string;
};

export type FaqItem = { question: string; answer: string };

export function personJsonLd(snapshot: ContentSnapshot) {
  const { profile } = snapshot;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.display_name,
    ...(profile.full_name ? { alternateName: profile.full_name } : {}),
    jobTitle: profile.role,
    email: profile.email,
    url: SITE_ORIGIN,
    sameAs: profile.links.map((link) => link.url),
  };
}

function categorySlug(
  snapshot: ContentSnapshot,
  categoryId: string,
): string | undefined {
  return snapshot.categories.find((c) => c.id === categoryId)?.slug;
}

export function projectJsonLd(
  project: ResolvedProject,
  snapshot: ContentSnapshot,
  pageUrl: string,
) {
  const slug = categorySlug(snapshot, project.category_id);
  const workType = slug === 'game' ? 'VideoGame' : 'CreativeWork';
  const description =
    project.headline.trim() || project.summary.trim() || snapshot.profile.role;

  return {
    '@context': 'https://schema.org',
    '@type': workType,
    name: project.title,
    description,
    url: pageUrl,
    author: {
      '@type': 'Person',
      name: snapshot.profile.display_name,
    },
    ...(project.started_on ? { dateCreated: project.started_on } : {}),
  };
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function homeFaqItems(locale: Locale): FaqItem[] {
  return [
    {
      question: t(locale, 'plain.faq.experienceWontStart.q'),
      answer: t(locale, 'plain.faq.experienceWontStart.a'),
    },
  ];
}

export function pageJsonLd(
  page: JsonLdPage,
  snapshot: ContentSnapshot,
): Record<string, unknown>[] {
  const canonical = `${SITE_ORIGIN}${page.path}`;

  switch (page.routeId) {
    case 'home':
      return [personJsonLd(snapshot), faqJsonLd(homeFaqItems(page.locale))];
    case 'about':
      return [personJsonLd(snapshot)];
    case 'project': {
      if (page.slug === undefined) {
        return [];
      }
      const project = snapshot.projects.find(
        (p) => p.published && p.slug === page.slug,
      );
      if (!project) {
        return [];
      }
      return [projectJsonLd(project, snapshot, canonical)];
    }
    default:
      return [];
  }
}