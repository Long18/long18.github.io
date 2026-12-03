import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

import '../../styles/card-face.css';
import '../../styles/card-floor.css';
import '../../styles/card-floor-open.css';
import '../../styles/card-fold.css';
import { DURATIONS, prefersReducedMotion } from '../../motion';
import type { CardItem, CardLabels } from './card-item';
import { FloorCard } from './floor-card';
import { FloorOpen, type FloorPhase } from './floor-open';
import { FloorPlain } from './floor-plain';
import {
  ANCHOR_Y,
  CARD_H,
  CARD_W,
  CELL_H,
  CELL_W,
  PERSPECTIVE,
  cellHash,
  fallsIn,
  flyTransforms,
  foldPanels,
  introDelay,
  itemIndex,
  rankOf,
  stepIndex,
  suitOf,
  visibleCells,
} from './floor-math';
import { useFloorPan } from './use-floor-pan';
import { useIsClient } from './use-is-client';

type Open = { index: number; home: number; key: string; from: string; phase: FloorPhase; flipped: boolean };

/** How many panels a project's picture folds into (1 = it does not). */
const panelsOf = (item: CardItem): 1 | 2 | 3 => (item.cover ? foldPanels(item.cover.width, item.cover.height) : 1);

/**
 * Playing cards on a tilted, endless floor. Drag to look around; pick a card and it flies up to face you with the
 * Deck's controls and a link to the project. Before the page is interactive (and without JavaScript) the same projects
 * are a plain list of links. `fit="frame"` is a framed box in a page; `fit="screen"` fills its parent (the Explorer).
 */
export function CardFloor({
  items,
  labels,
  label,
  mark,
  categoryOrder,
  fit,
  reelKey,
  onOpen,
}: {
  items: CardItem[];
  labels: CardLabels;
  label: string;
  mark: string;
  categoryOrder: string[];
  fit: 'frame' | 'screen';
  /** Explorer only: a floor that reels never plays the entry wave; each new value spins it past cards onto one. */
  reelKey?: number;
  onOpen?: (item: CardItem, cover: HTMLElement | null) => void;
}) {
  const locked = useRef(false);
  const ready = useIsClient();
  const [intro, setIntro] = useState(true);
  const [open, setOpen] = useState<Open | null>(null);
  const [engaged, setEngaged] = useState(false); // on the Explorer the hint goes once you have touched the floor
  const [size, setSize] = useState({ width: 1290, height: 700 });
  const { stage, plane, pan, centre } = useFloorPan(locked, ready, fit === 'screen', reelKey ?? 0);

  useEffect(() => {
    locked.current = open !== null; // the floor stops panning while a card is open
  }, [open]);
  // The entry plays on mount and again whenever the floor comes back into view ("hidden, then shown again"), except on
  // a floor that reels: there `fallsIn` keeps every card flat.
  useEffect(() => {
    const el = stage.current;
    if (!ready || !el) return;
    let timer = 0;
    let wasHidden = false;
    const play = () => {
      setIntro(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIntro(false), prefersReducedMotion() ? 0 : DURATIONS.floorIntro);
    };
    play();
    const watch = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = el;
      setSize({ width, height });
      if (width === 0) wasHidden = true;
      else if (wasHidden) {
        wasHidden = false;
        setIntro(false);
        requestAnimationFrame(play); // a frame without the class, so the animation restarts
      }
    });
    watch.observe(el);
    return () => {
      window.clearTimeout(timer);
      watch.disconnect();
    };
  }, [ready, stage]);

  const pick = (index: number, key: string, element: HTMLElement) => {
    if (open || pan.current.moved >= 6) return; // a drag that ended on a card is not a pick
    const { from } = flyTransforms(element.getBoundingClientRect(), { width: innerWidth, height: innerHeight }, ANCHOR_Y, panelsOf(items[index]));
    setOpen({ index, home: index, key, from, phase: 'in', flipped: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen((current) => current && { ...current, phase: 'open' })));
  };
  const step = useCallback(
    (by: number) => setOpen((current) => current && { ...current, index: stepIndex(current.index, by, items.length), flipped: false }),
    [items.length],
  );
  const flip = useCallback(() => setOpen((current) => current && { ...current, flipped: !current.flipped }), []);
  const close = useCallback(() => {
    if (!open || open.phase === 'out' || open.phase === 'fade') return;
    const key = open.key;
    // Back to where it came from; if you stepped to another project there is no such place, so it just fades.
    setOpen({ ...open, phase: open.index === open.home ? 'out' : 'fade', flipped: false });
    setTimeout(
      () => {
        setOpen(null);
        requestAnimationFrame(() => stage.current?.querySelector<HTMLElement>(`[data-key="${key}"] .floor__pick`)?.focus({ preventScroll: true }));
      },
      prefersReducedMotion() ? 0 : DURATIONS.fly,
    );
  }, [open, stage]);

  if (!ready) return <FloorPlain items={items} label={label} />;

  const cells = items.length ? visibleCells(centre[0], centre[1], size.width, size.height) : [];
  const calm = prefersReducedMotion();
  const view = (index: number, item: CardItem) => ({ rank: rankOf(index), suit: suitOf(Math.max(0, categoryOrder.indexOf(item.categorySlug))) });
  return (
    <section className="floor" data-fit={fit} aria-label={label}>
      <div
        ref={stage}
        className="floor__stage"
        tabIndex={0}
        aria-label={labels.floor}
        inert={open ? true : undefined}
        onPointerDownCapture={() => setEngaged(true)}
        style={{ '--floor-perspective': `${PERSPECTIVE}px` } as CSSProperties}
      >
        <div className="floor__origin">
          <div ref={plane} className="floor__plane">
            {cells.map(({ x, y, depth }) => {
              const index = itemIndex(x, y, items.length);
              const item = items[index];
              const key = `${x}:${y}`;
              const style: CSSProperties = { left: x * CELL_W - CARD_W / 2, top: y * CELL_H - CARD_H / 2, width: CARD_W, height: CARD_H };
              const falls = fallsIn(intro, calm, reelKey !== undefined, depth);
              if (falls) style.animationDelay = `${introDelay(depth, cellHash(x, y))}ms`;
              return (
                <FloorCard
                  key={key}
                  item={item}
                  {...view(index, item)}
                  mark={mark}
                  labels={labels}
                  fold={panelsOf(item)}
                  cellKey={key}
                  style={style}
                  intro={falls}
                  open={open?.key === key}
                  onPick={(element) => pick(index, key, element)}
                />
              );
            })}
          </div>
        </div>
      </div>
      {open || (fit === 'screen' && engaged) ? null : <p className={fit === 'screen' ? 'floor__hint ink-pill ink-label' : 'floor__hint ink-label'}>{labels.hint}</p>}
      {open ? (
        <FloorOpen
          item={items[open.index]}
          labels={labels}
          index={open.index}
          count={items.length}
          {...view(open.index, items[open.index])}
          panels={panelsOf(items[open.index])}
          phase={open.phase}
          flipped={open.flipped}
          from={open.from}
          instant={calm}
          flyMs={DURATIONS.fly}
          onClose={close}
          onStep={step}
          onFlip={flip}
          onOpen={onOpen}
        />
      ) : null}
    </section>
  );
}
