import type { CSSProperties } from 'react';

import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import '../styles/versions.css';

const VINTAGE = ['smoky-black', 'eerie-black', 'onyx', 'jet', 'orange-yellow', 'vegas-gold', 'bittersweet'].map((n) => `var(--lineage-${n})`);

/** Each version's palette and type, read from the lineage tokens (D47); v4 is this site. */
const VERSIONS = [
  { id: 'v1', href: '/archive/v1/', swatches: VINTAGE, font: 'var(--lineage-font-v1)' },
  { id: 'v2', href: '/archive/v2/', swatches: VINTAGE, font: 'var(--lineage-font-v1)' },
  { id: 'v3', href: '/archive/v3/', swatches: [...VINTAGE, 'var(--lineage-amber)'], font: 'var(--lineage-font-v3)' },
  { id: 'v4', href: '/', swatches: ['var(--color-paper)', 'var(--color-ink)', 'var(--color-accent)', 'var(--color-signal)'], font: 'var(--font-display)' },
] as const;

/** The plain `/versions/` page: every generation of the site with its swatches, its face and its line from content. */
export function VersionsPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const text = snapshot.siteText;
  return (
    <PlainPageFrame title={stageCopy(snapshot, page.locale, 'explore')['archive-tile'] ?? ''} page={page}>
      <p>{text['versions.intro']}</p>
      <ol className="versions">
        {VERSIONS.map((v) => (
          <li key={v.id} className="versions__item">
            <h2 className="versions__name" style={{ fontFamily: v.font }}>
              <a href={v.href} aria-label={`${text['versions.open'] ?? ''} ${v.id}`}>{v.id}</a>
            </h2>
            <p className="versions__summary" style={{ fontFamily: v.font }}>{text[`versions.${v.id}.summary`]}</p>
            <ul className="versions__palette" aria-hidden="true">
              {v.swatches.map((colour) => (
                <li key={colour} className="versions__swatch" style={{ '--swatch': colour } as CSSProperties} />
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </PlainPageFrame>
  );
}
