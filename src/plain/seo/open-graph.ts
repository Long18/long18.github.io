import type { Locale } from '../../i18n';
import type { PlainRouteId } from '../routes';
import { SITE_ORIGIN } from './site-origin';

type OgPage = { routeId: PlainRouteId; path: string };

export const og = {
  image: '/icons/icon-512.png',
} as const;

export type OpenGraphMeta = {
  title: string;
  description: string;
  url: string;
  locale: string;
  type: string;
  image: string;
  imageAlt: string;
};

function ogLocale(locale: Locale): string {
  return locale === 'vi' ? 'vi_VN' : 'en_US';
}

export function pageOpenGraph(
  page: OgPage & { locale: Locale },
  title: string,
  description: string,
  imageAlt: string,
): OpenGraphMeta {
  return {
    title,
    description,
    url: `${SITE_ORIGIN}${page.path}`,
    locale: ogLocale(page.locale),
    type: page.routeId === 'project' ? 'article' : 'website',
    image: `${SITE_ORIGIN}${og.image}`,
    imageAlt,
  };
}