import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'runeicons-react';

import { coverAssetPathForDevice } from '../../content/cover-platform';
import { MediaFrame } from '../project/media-frame';
import { PillIcon } from './pill-icon';
import { worksClientLabel } from './works-client-labels';
import { deckPosition } from './works-deck-state';
import { CardIndex } from './works-floor-card';
import { ANCHOR_Y, CARD_H, CARD_W, PERSPECTIVE, flyTransforms, type Suit } from './works-floor-math';
import { Leaflet } from './works-fold';
import type { WorksItem, WorksText } from './works-item';

export type FloorPhase = 'in' | 'open' | 'out' | 'fade';

const HERE = { left: 0, top: 0, width: 1, height: 1 };

/**
 * The picked card, flown to the middle of the screen and standing up to face the camera (a modal dialog, like the
 * Grid's quick look). Same controls as the Deck: step, flip, open. "Open" is a plain project link, so the shared
 * View Transition (`project-cover`) flies this card's picture to the project's hero, exactly like Next project.
 */
export function FloorOpen({
  item,
  text,
  locale,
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
}: {
  item: WorksItem;
  text: WorksText;
  locale: 'en' | 'vi';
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
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  const t = (key: Parameters<typeof worksClientLabel>[1]) => worksClientLabel(locale, key);
  const { project } = item;
  const media = project.cover ?? project.hero;
  const src = media?.asset_path ? coverAssetPathForDevice(media.asset_path) : null;
  const leaflet = panels > 1 && src;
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
      aria-label={project.title}
      style={{ '--fly': `${instant ? 0 : flyMs}ms`, perspective: PERSPECTIVE } as CSSProperties}
      onClick={onBackdrop}
      onKeyDown={onKey}
      onCancel={(event) => {
        event.preventDefault(); // Esc: close through the same fly-back as everything else
        onClose();
      }}
    >
      <article className="floor__sheet" data-category={item.categorySlug} data-number={item.number} data-title={project.title}>
        <div
          className={flipped ? 'floor__open is-flipped' : 'floor__open'}
          style={{ width: CARD_W, height: CARD_H, top: `${ANCHOR_Y * 100}%`, marginLeft: -CARD_W / 2, marginTop: -CARD_H / 2, transform: lifted ? to : from }}
          onClick={onFlip}
        >
          <div className="floor__open-inner">
            <div className={leaflet ? 'floor__face floor__face--front is-leaflet' : 'floor__face floor__face--front'}>
              {leaflet ? (
                <div className="frame floor__leaflet">
                  <Leaflet src={src} alt={media?.alt ?? ''} panels={panels as 2 | 3} open={phase === 'open' && !flipped} />
                </div>
              ) : (
                <MediaFrame media={media} soon={text.soon} still eager />
              )}
              <CardIndex rank={rank} suit={suit} />
            </div>
            <div className="floor__face floor__face--detail">
              <p className="label">{[item.category, project.engine, item.year].filter(Boolean).join(' · ')}</p>
              <h3>{project.title}</h3>
              <p>{project.headline}</p>
              {project.highlights.length ? (
                <ul>
                  {project.highlights.map((highlight) => (
                    <li key={highlight.title}>{highlight.title}</li>
                  ))}
                </ul>
              ) : null}
              <p className="label">
                {text.roleLabel}: {item.role}
              </p>
            </div>
          </div>
        </div>
        <div className="floor__dock">
          <p className="floor__state label muted" aria-live="polite">
            {t(flipped ? 'back' : 'front')}
          </p>
          <div className="floor__controls">
            <button className="pill ink-pill" type="button" aria-label={t('previous')} onClick={() => onStep(-1)}>
              <PillIcon icon={ArrowLeft} />
            </button>
            <span className="floor__position label">{deckPosition(index, count)}</span>
            <button className="pill ink-pill" type="button" aria-label={t('next')} onClick={() => onStep(1)}>
              <PillIcon icon={ArrowRight} />
            </button>
            <button className="pill ink-pill" type="button" onClick={onFlip}>
              {t('flip')} <PillIcon icon={RotateCcw} />
            </button>
            <a className="pill pill--solid" href={item.href}>
              {text.action} <PillIcon icon={ArrowRight} />
            </a>
            <button className="pill ink-pill" type="button" aria-label={t('close')} onClick={onClose}>
              <PillIcon icon={X} />
            </button>
          </div>
        </div>
      </article>
    </dialog>
  );
}
