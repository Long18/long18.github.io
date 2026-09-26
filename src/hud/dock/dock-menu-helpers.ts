import type { I18nKey, Locale } from '../../i18n';
import { STAGES } from '../../content/stages';
import { routePath } from '../../plain/routes';
import { resumeHref } from '../../plain/about-plain-helpers';
import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import { rulerTicks } from '../ruler/ruler-ticks';

export type DockMenuLink = {
  key: I18nKey;
  href: string;
};

export function firstJumpStageId(): string {
  const ids = rulerTicks(STAGES, false).jumpStageIds;
  if (ids.length > 0) {
    return ids[0];
  }
  const stage = STAGES.find((s) => s.kind === 'stage');
  return stage?.id ?? STAGES[0]?.id ?? 'player';
}

export function dockMenuLinks(
  locale: Locale,
  snapshot: ContentSnapshot,
): DockMenuLink[] {
  const links: DockMenuLink[] = [
    {
      key: 'hud.dock.menu.about',
      href: routePath('about', locale),
    },
    {
      key: 'hud.dock.menu.projects',
      href: routePath('projects', locale),
    },
  ];
  const resume = resumeHref(snapshot);
  if (resume) {
    links.push({ key: 'hud.dock.menu.resume', href: resume });
  }
  links.push({
    key: 'hud.dock.menu.earlierVersions',
    href: routePath('versions', locale),
  });
  return links;
}