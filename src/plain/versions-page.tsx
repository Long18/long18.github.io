import type { CSSProperties } from 'react';

import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { translate } from '../i18n/messages';
import { PlainHud } from './plain-hud';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import { VersionPreview } from './versions/version-preview';
import '../styles/versions.css';
import '../styles/version-browser.css';

const VINTAGE = ['smoky-black', 'eerie-black', 'onyx', 'jet', 'orange-yellow', 'vegas-gold', 'bittersweet'].map((n) => `var(--lineage-${n})`);

/** Each version's palette and type, read from the lineage tokens (D47); v4 is this site. */
const VERSIONS = [
  { id: 'v1', href: '/archive/v1/', swatches: VINTAGE, font: 'var(--lineage-font-v1)' },
  { id: 'v2', href: '/archive/v2/', swatches: VINTAGE, font: 'var(--lineage-font-v1)' },
  { id: 'v3', href: '/archive/v3/', swatches: [...VINTAGE, 'var(--lineage-amber)'], font: 'var(--lineage-font-v3)' },
  { id: 'v4', href: '/', swatches: ['var(--color-paper)', 'var(--color-ink)', 'var(--color-accent)', 'var(--color-signal)'], font: 'var(--font-display)' },
] as const;

/**
 * The plain `/versions/` page as a time machine (D53): a ruler like the HUD's picks a version; each one is its giant
 * numeral, its line, its paint chips and a live window onto it that swings flat as it scrolls into view.
 */
export function VersionsPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const text = snapshot.siteText;
  const open = text['versions.open'] ?? '';
  return (
    <PlainPageFrame
      title={stageCopy(snapshot, page.locale, 'explore')['archive-tile'] ?? ''}
      page={page}
      className="zero versions-page"
      hud={<PlainHud page={page} profile={snapshot.profile} />}
    >
      <p className="zero__lead">{text['versions.intro']}</p>
      <nav className="versions__ruler" aria-label={translate(page.locale, 'plain.versions.pick')}>
        {VERSIONS.map((v) => (
          <a key={v.id} href={`#${v.id}`}>{v.id}</a>
        ))}
      </nav>
      <ol className="versions">
        {VERSIONS.map((v) => (
          <li key={v.id} id={v.id} className="versions__item">
            <span className="versions__ghost" aria-hidden="true" style={{ fontFamily: v.font }}>{v.id}</span>
            <div className="versions__copy">
              <h2 className="versions__name" style={{ fontFamily: v.font }}>
                <a href={v.href} aria-label={`${open} ${v.id}`}>{v.id}</a>
              </h2>
              <p className="versions__summary" style={{ fontFamily: v.font }}>{text[`versions.${v.id}.summary`]}</p>
              <ul className="versions__palette" aria-hidden="true">
                {v.swatches.map((colour, i) => (
                  <li key={colour} className="versions__swatch" style={{ '--swatch': colour, '--i': i } as CSSProperties} />
                ))}
              </ul>
            </div>
            <VersionPreview
              id={v.id}
              href={v.href}
              locale={page.locale}
              openLabel={open}
              hereLine={stageCopy(snapshot, page.locale, 'player').headline ?? ''}
            />
          </li>
        ))}
      </ol>
    </PlainPageFrame>
  );
}
