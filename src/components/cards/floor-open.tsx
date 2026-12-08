import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X, type IconComponent } from 'runeicons-react';

import type { CardItem, CardLabels } from './card-item';
import { CardIndex, CardPicture } from './floor-card';
import {
  ANCHOR_Y,
  CARD_H,
  CARD_W,
  PERSPECTIVE,
  flyTransforms,
  positionLabel,
  type Suit,
} from './floor-math';
import { Leaflet } from './fold';

export type FloorPhase = 'in' | 'open' | 'out' | 'fade';

const HERE = { left: 0, top: 0, width: 1, height: 1 };

/** Decorative control icon (D26: runeicons-react, never a text glyph). */
function Glyph({ icon: Icon }: { icon: IconComponent }) {
  return (
    <span className="icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
}

/**
 * The picked card, flown to the middle of the screen and standing up to face the camera (a modal dialog, like the
 * Works quick look). Controls match the Deck: step, flip, open, close. "Open" is a link to the project; a page that
 * passes `onOpen` runs its own View Transition with this card's picture, so it flies to the project's hero.
 */
export function FloorOpen({
  item,
  labels,
  index,
  count,
  rank,
  suit,
  panels,
  phase,
  flipped,
  from,
  instant,
  flyMs,
  onClose,
  onStep,
  onFlip,
  onOpen,
}: {
  item: CardItem;
  labels: CardLabels;
  index: number;
  count: number;
  rank: string;
  suit: Suit;
  panels: 1 | 2 | 3;
  phase: FloorPhase;
  flipped: boolean;
  from: string;
  instant: boolean;
  flyMs: number;
  onClose: () => void;
  onStep: (by: number) => void;
  onFlip: () => void;
  onOpen?: (item: CardItem, cover: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  // Layout effect: close before React takes the dialog out, so the lifted cursor and consent move back at once.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  const leaflet = panels > 1 && item.cover;
  // The details side is one card wide, so a folded sheet re-folds and re-centres while it is showing.
  const { to } = flyTransforms(HERE, { width: innerWidth, height: innerHeight }, ANCHOR_Y, flipped ? 1 : panels);
  const lifted = phase === 'open' || phase === 'fade';
  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };
  const onKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') onStep(1);
    else if (event.key === 'ArrowLeft') onStep(-1);
  };
  return (
    <dialog
      ref={ref}
      className="floor__veil"
      data-phase={phase}
      aria-label={item.title}
      style={{ '--fly': `${instant ? 0 : flyMs}ms`, perspective: PERSPECTIVE } as CSSProperties}
      onClick={onBackdrop}
      onKeyDown={onKey}
      onCancel={(event) => {
        event.preventDefault(); // Esc: close through the same fly-back as everything else
        onClose();
      }}
    >
      <article className="floor__sheet" data-category={item.categorySlug} data-title={item.title}>
        <div
          className={flipped ? 'floor__open is-flipped' : 'floor__open'}
          style={{ width: CARD_W, height: CARD_H, top: `${ANCHOR_Y * 100}%`, marginLeft: -CARD_W / 2, marginTop: -CARD_H / 2, transform: lifted ? to : from }}
          onClick={onFlip}
        >
          <div className="floor__open-inner">
            <div className={leaflet ? 'floor__face floor__face--front is-leaflet' : 'floor__face floor__face--front'}>
              <div ref={cover} className="floor__cover" data-cover="">
                {leaflet ? (
                  <Leaflet src={item.cover!.src} alt={item.cover!.alt} panels={panels as 2 | 3} open={phase === 'open' && !flipped} />
                ) : (
                  <CardPicture item={item} soon={labels.soon} alt={item.cover?.alt ?? ''} />
                )}
              </div>
              <CardIndex rank={rank} suit={suit} />
            </div>
            <div className="floor__face floor__face--detail">
              <p className="ink-label">{[item.category, item.engine, item.year].filter(Boolean).join(' · ')}</p>
              <h3>{item.title}</h3>
              <p>{item.headline}</p>
              {item.highlights.length ? (
                <ul>
                  {item.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              ) : null}
              <p className="ink-label">
                {labels.role}: {item.role}
              </p>
            </div>
          </div>
        </div>
        <div className="floor__dock">
          <p className="floor__state ink-label" aria-live="polite">
            {flipped ? labels.back : labels.front}
          </p>
          <div className="floor__controls">
            <button className="ink-pill" type="button" aria-label={labels.previous} onClick={() => onStep(-1)}>
              <Glyph icon={ArrowLeft} />
            </button>
            <span className="floor__position ink-label">{positionLabel(index, count)}</span>
            <button className="ink-pill" type="button" aria-label={labels.next} onClick={() => onStep(1)}>
              <Glyph icon={ArrowRight} />
            </button>
            <button className="ink-pill" type="button" onClick={onFlip}>
              {labels.flip} <Glyph icon={RotateCcw} />
            </button>
            <a
              className="ink-pill floor__link"
              href={item.href}
              onClick={(event) => {
                if (!onOpen || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onOpen(item, cover.current);
              }}
            >
              {labels.open} <Glyph icon={ArrowRight} />
            </a>
            <button className="ink-pill" type="button" aria-label={labels.close} onClick={onClose}>
              <Glyph icon={X} />
            </button>
          </div>
        </div>
      </article>
    </dialog>
  );
}
