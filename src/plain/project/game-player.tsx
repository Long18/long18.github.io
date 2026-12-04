import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { X } from 'runeicons-react';

import { PillIcon } from '../works/pill-icon';
import { clientLabel } from './client-labels';
import { embedUrl, readGameEvent } from './game-events';
import { flyGame } from './game-flight';
import { reducedMotion } from './media-steps';

type GameState = 'loading' | 'ready' | 'failed';

const hero = () => document.querySelector<HTMLElement>('.project__hero');

/**
 * Plays the project's web build in the page. The intro's Play link (`a[data-play]`) opens it: the hero grows into
 * the frame, the download counts up, and the game fades in once its shell reports ready. Closing unloads the game.
 */
export function GamePlayer({ play, title, locale }: { play: string; title: string; locale: 'en' | 'vi' }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<GameState>('loading');

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[data-play]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      flyGame(
        hero(),
        () => stage.current,
        () => {
          flushSync(() => {
            setProgress(0);
            setState('loading');
            setSrc(embedUrl(play, locale));
          });
          dialog.current?.showModal();
        },
        reducedMotion(),
      );
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [play, locale]);

  useEffect(() => {
    if (!src) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const game = readGameEvent(event.data);
      if (game?.type === 'progress') setProgress(game.value);
      if (game?.type === 'ready') {
        setState('ready');
        frame.current?.focus();
      }
      if (game?.type === 'error') setState('failed');
      // Same path as Esc on the dialog itself (onCancel).
      if (game?.type === 'close') dialog.current?.dispatchEvent(new Event('cancel', { cancelable: true }));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [src]);

  const close = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    flyGame(
      stage.current,
      hero,
      () => {
        dialog.current?.close();
        flushSync(() => setSrc(null));
      },
      reducedMotion(),
    );
  };

  const pct = Math.round(progress * 100);
  const label =
    state === 'failed'
      ? clientLabel(locale, 'gameFailed')
      : progress >= 1
        ? clientLabel(locale, 'gameStarting')
        : clientLabel(locale, 'gameDownloading');
  return (
    <dialog
      ref={dialog}
      className="game"
      aria-label={`${title} · ${clientLabel(locale, 'gamePlayer')}`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => setSrc(null)}
    >
      <div className="game__top">
        <p className="game__title">{title}</p>
        <button className="pill ink-pill" type="button" onClick={() => void stage.current?.requestFullscreen?.()}>
          {clientLabel(locale, 'fullscreen')}
        </button>
        <button className="pill ink-pill" type="button" onClick={close}>
          {clientLabel(locale, 'close')} <PillIcon icon={X} />
        </button>
      </div>
      <div ref={stage} className="game__stage" data-state={state}>
        {src ? <iframe ref={frame} src={src} title={title} allow="autoplay; fullscreen; gamepad" /> : null}
        <div
          className="game__load"
          role="progressbar"
          aria-label={clientLabel(locale, 'gameDownloading')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <span className="game__count">{pct}</span>
          <span className="game__bar">
            <span style={{ transform: `scaleX(${progress})` }} />
          </span>
          <p className="game__label" aria-live="polite">
            {label}{' '}
            {state === 'failed' ? <a href={play}>{clientLabel(locale, 'gameOpenPage')}</a> : null}
          </p>
        </div>
      </div>
    </dialog>
  );
}
