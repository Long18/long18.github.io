import type { PlainRouteId } from '../plain-page-list';

/** Pages for one visitor's account: `noindex` and left out of the sitemap. */
export const VISITOR_ROUTES: ReadonlySet<PlainRouteId> = new Set(['sign-in', 'me']);
