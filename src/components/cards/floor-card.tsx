import type { CSSProperties } from 'react';

import { fill } from '../../i18n/messages';
import type { CardItem, CardLabels } from './card-item';
import type { Suit } from './floor-math';
import { SuitMark } from './suit-mark';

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

/** The project's picture, or the "Coming soon" poster. `eager`: a lazy picture on a 3D card is never reported visible. */
export function CardPicture({ item, soon, alt }: { item: CardItem; soon: string; alt: string }) {
  return item.cover ? (
    <img className="ink-photo floor__img" src={item.cover.src} alt={alt} loading="eager" decoding="async" draggable={false} />
  ) : (
    <div className="floor__soon ink-label">{soon}</div>
  );
}

/** One card lying on the floor: the project's still on the face, the wordmark on the back (seen while the cards stand up on entry). */
export function FloorCard({
  item,
  rank,
  suit,
  mark,
  labels,
  fold,
  cellKey,
  style,
  intro,
  open,
  onPick,
}: {
  item: CardItem;
  rank: string;
  suit: Suit;
  mark: string;
  labels: CardLabels;
  fold: 1 | 2 | 3;
  cellKey: string;
  style: CSSProperties;
  intro: boolean;
  open: boolean;
  onPick: (element: HTMLElement) => void;
}) {
  return (
    <article
      className={intro ? 'floor__cell floor__cell--intro' : 'floor__cell'}
      data-key={cellKey}
      data-category={item.categorySlug}
      data-title={item.title}
      data-open={open ? '' : undefined}
      style={style}
    >
      <div className="floor__card">
        <div className="floor__face floor__face--front">
          <CardPicture item={item} soon={labels.soon} alt="" />
          <CardIndex rank={rank} suit={suit} />
          {fold > 1 ? (
            <span className="floor__fold ink-label">{fill(labels.fold, { n: String(fold) })}</span>
          ) : null}
        </div>
        <div className="floor__face floor__face--back" aria-hidden="true">
          <span className="floor__mark">{mark}.</span>
        </div>
      </div>
      <button
        className="floor__pick"
        type="button"
        aria-label={`${labels.look}: ${item.title}`}
        onClick={(event) => onPick(event.currentTarget.closest('article') as HTMLElement)}
      />
    </article>
  );
}
