import type { CSSProperties } from 'react';

import { MediaFrame } from '../project/media-frame';
import { SuitMark } from './suit-mark';
import type { Suit } from './works-floor-math';
import type { WorksItem, WorksText } from './works-item';

/** The rank and suit printed in two opposite corners, like a playing card. */
export function CardIndex({ rank, suit }: { rank: string; suit: Suit }) {
  return (
    <>
      <span className="floor__index floor__index--top" data-suit={suit} aria-hidden="true">
        <b>{rank}</b>
        <SuitMark suit={suit} />
      </span>
      <span className="floor__index floor__index--bottom" data-suit={suit} aria-hidden="true">
        <b>{rank}</b>
        <SuitMark suit={suit} />
      </span>
    </>
  );
}

/** One card lying on the floor: the project's still on the face, the wordmark on the back (seen while the cards stand up on entry). */
export function FloorCard({
  item,
  rank,
  suit,
  mark,
  text,
  fold,
  foldLabel,
  lookLabel,
  cellKey,
  style,
  intro,
  open,
  onPick,
}: {
  item: WorksItem;
  rank: string;
  suit: Suit;
  mark: string;
  text: WorksText;
  fold: 1 | 2 | 3;
  foldLabel: string;
  lookLabel: string;
  cellKey: string;
  style: CSSProperties;
  intro: boolean;
  open: boolean;
  onPick: (element: HTMLElement) => void;
}) {
  const { project } = item;
  return (
    <article
      className={intro ? 'floor__cell floor__cell--intro' : 'floor__cell'}
      data-key={cellKey}
      data-category={item.categorySlug}
      data-number={item.number}
      data-title={project.title}
      data-open={open ? '' : undefined}
      style={style}
    >
      <div className="floor__card">
        <div className="floor__face floor__face--front">
          <MediaFrame media={project.cover ?? project.hero} soon={text.soon} still eager />
          <CardIndex rank={rank} suit={suit} />
          {fold > 1 ? (
            <span className="floor__fold label">
              {foldLabel} ×{fold}
            </span>
          ) : null}
        </div>
        <div className="floor__face floor__face--back" aria-hidden="true">
          <span className="floor__mark">{mark}.</span>
        </div>
      </div>
      <button
        className="floor__pick"
        type="button"
        aria-label={`${lookLabel}: ${project.title}`}
        onClick={(event) => onPick(event.currentTarget.closest('article') as HTMLElement)}
      />
    </article>
  );
}
