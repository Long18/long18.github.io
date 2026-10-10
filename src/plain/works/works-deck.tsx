import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'runeicons-react';

import { PillIcon } from './pill-icon';
import { worksClientLabel } from './works-client-labels';
import { WorksDeckCard } from './works-deck-card';
import { deckCardPos, deckDepth, deckGesture, deckPosition, deckStep, deckZ } from './works-deck-state';
import type { WorksItem, WorksText } from './works-item';

/** Deck layout (Port works.js): one card on top; step with buttons, arrows or a swipe; flip with the button, Enter or a tap. Remount (key) to reset on a filter change. */
export function WorksDeck({
  items,
  text,
  locale,
  label,
}: {
  items: WorksItem[];
  text: WorksText;
  locale: 'en' | 'vi';
  label: string;
}) {
  const [at, setAt] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const startX = useRef<number | null>(null);
  const count = items.length;
  const step = (by: number) => {
    if (!count) return;
    setAt((current) => deckStep(current, by, count));
    setFlipped(false);
  };
  const flip = () => count && setFlipped((current) => !current);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('a')) return;
    if (event.key === 'ArrowRight') step(1);
    else if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      flip();
    }
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const from = startX.current;
    startX.current = null;
    if (from === null || (event.target as HTMLElement).closest('a')) return;
    const gesture = deckGesture(event.clientX - from);
    if (gesture === 'flip') flip();
    else step(gesture);
  };
  const t = (key: Parameters<typeof worksClientLabel>[1]) => worksClientLabel(locale, key);
  return (
    <section className="deck" aria-label={label} aria-roledescription="deck">
      <div
        className="deck__stack"
        tabIndex={0}
        aria-label={t('stack')}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => (startX.current = event.clientX)}
        onPointerUp={onPointerUp}
      >
        {items.map((item, index) => (
          <WorksDeckCard
            key={item.project.slug}
            item={item}
            text={text}
            pos={deckCardPos(index, count)}
            depth={deckDepth(index, at, count)}
            z={deckZ(index, at, count)}
            flipped={flipped && index === at}
          />
        ))}
      </div>
      <p className="label muted" aria-live="polite">
        {t(flipped ? 'back' : 'front')}
      </p>
      <div className="deck__controls">
        <button className="pill ink-pill" type="button" aria-label={t('previous')} onClick={() => step(-1)}>
          <PillIcon icon={ArrowLeft} />
        </button>
        <span className="deck__position label">{deckPosition(at, count)}</span>
        <button className="pill ink-pill" type="button" aria-label={t('next')} onClick={() => step(1)}>
          <PillIcon icon={ArrowRight} />
        </button>
        <button className="pill pill--solid" type="button" onClick={flip}>
          {t('flip')} <PillIcon icon={RotateCcw} />
        </button>
      </div>
    </section>
  );
}
