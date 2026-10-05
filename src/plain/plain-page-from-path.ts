import type { ContentSnapshot } from '../content/snapshot/build-snapshot';

import type { PlainPage } from './plain-page-list';
import { listPages } from './plain-page-list';

export function normalizePlainPathname(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  if (pathname === '/vi') {
    return '/vi/';
  }
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function findPageByPath(
  snapshot: ContentSnapshot,
  pathname: string,
): PlainPage | undefined {
  const target = normalizePlainPathname(pathname);
  return listPages(snapshot).find((page) => page.path === target);
}