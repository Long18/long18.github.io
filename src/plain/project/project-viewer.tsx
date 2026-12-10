import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'runeicons-react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { PillIcon } from '../works/pill-icon';
import { clientLabel } from './client-labels';
import { motionAllowed, viewerCount, wrapIndex, type ViewKind } from './media-steps';
import { ViewerStage, type ViewItem } from './viewer-stage';

const KIND_LABEL = { image: 'image', gif: 'gif', video: 'clip', 'video-controls': 'video' } as const;

function readItem(frame: HTMLElement): ViewItem {
  const { viewKind, src, poster, caption } = frame.dataset;
  return { kind: viewKind as ViewKind, src: src ?? '', poster: poster ?? '', caption: caption ?? '' };
}

/** Full-screen viewer for any image, clip or video on the page, opened from its figure. */
export function ProjectViewer({ locale }: { locale: 'en' | 'vi' }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [items, setItems] = useState<ViewItem[]>([]);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.('.open');
      const frame = button?.closest<HTMLElement>('[data-view]');
      if (!button || !frame) return;
      // Only media showing on the page takes part (a hidden layout does not).
      const frames = [...document.querySelectorAll<HTMLElement>('[data-view]')].filter((f) => f.offsetParent !== null);
      opener.current = button as HTMLElement;
      setItems(frames.map(readItem));
      setAt(Math.max(0, frames.indexOf(frame)));
      dialog.current?.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const [zoomed, setZoomed] = useState(false);
  const step = (by: number) => {
    setZoomed(false);
    setAt((value) => wrapIndex(value + by, items.length));
  };
  const item = items[at];
  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={clientLabel(locale, 'viewer')}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
      }}
      onClick={(event) => {
        const target = event.target as HTMLElement;
        if (target === dialog.current || target.classList.contains('viewer__stage')) dialog.current?.close();
      }}
      onClose={() => {
        setZoomed(false);
        setItems([]);
        opener.current?.focus();
      }}
    >
      <div className="viewer__top">
        <span className="label viewer__count">
          {item ? `${viewerCount(at, items.length)} · ${clientLabel(locale, KIND_LABEL[item.kind])}` : null}
        </span>
        <button className="pill ink-pill" type="button" onClick={() => dialog.current?.close()}>
          {clientLabel(locale, 'close')} <PillIcon icon={X} />
        </button>
      </div>
      <div
        className={zoomed ? 'viewer__stage is-zoomed' : 'viewer__stage'}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.tagName !== 'IMG') return;
          event.stopPropagation();
          setZoomed((value) => !value);
        }}
      >
        {item ? <ViewerStage item={item} motion={motionAllowed()} /> : null}
      </div>
      {items.length ? (
        <div className="viewer__film" role="listbox" aria-label={clientLabel(locale, 'images')}>
          {items.map((row, index) => (
            <button
              key={`${row.src}-${index}`}
              type="button"
              role="option"
              aria-current={index === at ? 'true' : undefined}
              aria-label={row.caption || clientLabel(locale, 'image')}
              onClick={() => {
                setZoomed(false);
                setAt(index);
              }}
            >
              <MediaLoadReveal seed={row.src}>
                <img className="ink-photo" src={row.poster || row.src} alt="" />
              </MediaLoadReveal>
            </button>
          ))}
        </div>
      ) : null}
      <button
        className="pill ink-pill viewer__nav viewer__nav--prev"
        type="button"
        aria-label={clientLabel(locale, 'previous')}
        onClick={() => step(-1)}
      >
        <PillIcon icon={ArrowLeft} />
      </button>
      <button
        className="pill ink-pill viewer__nav viewer__nav--next"
        type="button"
        aria-label={clientLabel(locale, 'next')}
        onClick={() => step(1)}
      >
        <PillIcon icon={ArrowRight} />
      </button>
      <div className="viewer__bottom">
        <span className="viewer__caption">{item?.caption}</span>
        <span className="label">{clientLabel(locale, 'viewerHint')}</span>
      </div>
    </dialog>
  );
}
