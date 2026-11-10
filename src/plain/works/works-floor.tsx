import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';

import { prefersReducedMotion } from '../../motion';
import { useFloorPan } from './use-floor-pan';
import { worksClientLabel } from './works-client-labels';
import { deckStep } from './works-deck-state';
import { FloorCard } from './works-floor-card';
import {
  ANCHOR_Y,
  CARD_H,
  CARD_W,
  CELL_H,
  CELL_W,
  INTRO_FAR_LIMIT,
  PERSPECTIVE,
  cellHash,
  flyTransforms,
  foldPanels,
  introDelay,
  itemIndex,
  rankOf,
  suitOf,
  visibleCells,
} from './works-floor-math';
import { FloorOpen, type FloorPhase } from './works-floor-open';
import type { WorksItem, WorksText } from './works-item';

type Open = { index: number; home: number; key: string; from: string; phase: FloorPhase; flipped: boolean };

const noop = () => () => {};
/** False while rendering on the server and during hydration, true in the browser: no effect-driven setState needed. */
const useIsClient = () => useSyncExternalStore(noop, () => true, () => false);

/** How many panels a project's picture folds into (1 = it does not). Only still pictures fold. */
function panelsOf(item: WorksItem): 1 | 2 | 3 {
  const media = item.project.cover ?? item.project.hero;
  return media && media.kind === 'image' ? foldPanels(media.width, media.height) : 1;
}

/**
 * Cards layout: playing cards on a tilted, endless floor. Drag to look around; pick a card and it flies up to face you
 * with the Deck's controls and a link to the project. Before the page is interactive (and without JavaScript) the same
 * projects are a plain list of links.
 */
export function WorksFloor({
  items,
  text,
  locale,
  label,
  mark,
  categoryOrder,
}: {
  items: WorksItem[];
  text: WorksText;
  locale: 'en' | 'vi';
  label: string;
  mark: string;
  categoryOrder: string[];
}) {
  const t = (key: Parameters<typeof worksClientLabel>[1]) => worksClientLabel(locale, key);
  const locked = useRef(false);
  const ready = useIsClient();
  const [intro, setIntro] = useState(true);
  const [open, setOpen] = useState<Open | null>(null);
  const [size, setSize] = useState({ width: 1290, height: 700 });
  const { stage, plane, pan, centre } = useFloorPan(locked, ready);
  useEffect(() => {
    locked.current = open !== null; // the floor stops panning while a card is open
  }, [open]);
  useEffect(() => {
    if (!ready) return;
    const el = stage.current;
    if (el) setSize({ width: el.clientWidth, height: el.clientHeight });
    const done = setTimeout(() => setIntro(false), prefersReducedMotion() ? 0 : 3200);
    const onResize = () => el && setSize({ width: el.clientWidth, height: el.clientHeight });
    addEventListener('resize', onResize);
    return () => {
      clearTimeout(done);
      removeEventListener('resize', onResize);
    };
  }, [ready, stage]);

  const flyMs = () => Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--duration-fly')) || 720;
  const pick = (index: number, key: string, element: HTMLElement) => {
    if (open || pan.current.moved >= 6) return; // a drag that ended on a card is not a pick
    const { from } = flyTransforms(element.getBoundingClientRect(), { width: innerWidth, height: innerHeight }, ANCHOR_Y, panelsOf(items[index]));
    setOpen({ index, home: index, key, from, phase: 'in', flipped: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen((current) => current && { ...current, phase: 'open' })));
  };
  const step = useCallback(
    (by: number) => setOpen((current) => current && { ...current, index: deckStep(current.index, by, items.length), flipped: false }),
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
      prefersReducedMotion() ? 0 : flyMs(),
    );
  }, [open, stage]);

  if (!ready) {
    return (
      <section className="floor" aria-label={label}>
        <ul className="floor__plain">
          {items.map((item) => (
            <li key={item.project.slug}>
              <a href={item.href}>{item.project.title}</a> <span className="label muted">{item.year}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const cells = items.length ? visibleCells(centre[0], centre[1], size.width, size.height) : [];
  const calm = prefersReducedMotion();
  const current = open ? items[open.index] : null;
  const view = (item: WorksItem) => ({ rank: rankOf(items.indexOf(item)), suit: suitOf(Math.max(0, categoryOrder.indexOf(item.categorySlug))) });
  return (
    <section className="floor" aria-label={label}>
      <div
        ref={stage}
        className="floor__stage"
        tabIndex={0}
        aria-label={t('floor')}
        inert={open ? true : undefined}
        style={{ '--floor-perspective': `${PERSPECTIVE}px` } as CSSProperties}
      >
        <div className="floor__origin">
          <div ref={plane} className="floor__plane">
            {cells.map(({ x, y, depth }) => {
              const index = itemIndex(x, y, items.length);
              const item = items[index];
              const key = `${x}:${y}`;
              const style: CSSProperties = { left: x * CELL_W - CARD_W / 2, top: y * CELL_H - CARD_H / 2, width: CARD_W, height: CARD_H };
              const falls = intro && !calm && depth > INTRO_FAR_LIMIT;
              if (falls) style.animationDelay = `${introDelay(depth, cellHash(x, y))}ms`;
              return (
                <FloorCard
                  key={key}
                  item={item}
                  {...view(item)}
                  mark={mark}
                  text={text}
                  fold={panelsOf(item)}
                  foldLabel={t('fold')}
                  lookLabel={worksClientLabel(locale, 'look')}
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
      <p className="floor__hint label muted">{open ? '' : t('floorHint')}</p>
      {open && current ? (
        <FloorOpen
          item={current}
          text={text}
          locale={locale}
          index={open.index}
          count={items.length}
          {...view(current)}
          panels={panelsOf(current)}
          phase={open.phase}
          flipped={open.flipped}
          from={open.from}
          instant={calm}
          flyMs={flyMs()}
          onClose={close}
          onStep={step}
          onFlip={flip}
        />
      ) : null}
    </section>
  );
}
