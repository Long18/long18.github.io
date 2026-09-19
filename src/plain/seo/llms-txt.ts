import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import { SITE_ORIGIN } from './site-origin';
import { routePath } from '../routes';

export function llmsTxt(snapshotEn: ContentSnapshot): string {
  const { profile } = snapshotEn;
  const mainLinks = [
    ['Home', routePath('home', 'en')],
    ['About', routePath('about', 'en')],
    ['Projects', routePath('projects', 'en')],
    ['Contact', routePath('contact', 'en')],
    ['Versions', routePath('versions', 'en')],
  ] as const;

  const lines = [
    `# ${profile.display_name}`,
    '',
    `> ${profile.role}. ${profile.statement}`,
    '',
    `Email: ${profile.email}`,
    '',
    '## Main pages',
    '',
    ...mainLinks.map(
      ([label, path]) => `- [${label}](${SITE_ORIGIN}${path})`,
    ),
    '',
  ];

  return lines.join('\n');
}