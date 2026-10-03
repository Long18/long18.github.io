export type MoversEnhancer = {
  teardown: () => void;
};

export type MoverStartInput = {
  reduced: boolean;
  saveData: boolean;
  intersecting: boolean;
  userPaused: boolean;
};

export function shouldStartMover(input: MoverStartInput): boolean {
  return input.intersecting && !input.userPaused && !input.reduced && !input.saveData;
}

export function mountMovers(root: ParentNode): MoversEnhancer | null {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData;
  const movers = [
    ...root.querySelectorAll<HTMLVideoElement | HTMLImageElement>('[data-loop], [data-gif]'),
  ];
  if (!movers.length) return null;

  const userPaused = new WeakSet<Element>();
  const setButton = (el: Element, playing: boolean) => {
    const button = el
      .closest('.project-page__frame')
      ?.querySelector<HTMLButtonElement>('[data-playpause]');
    if (!button) return;
    const pauseLabel = button.dataset.pauseLabel ?? 'Pause';
    const playLabel = button.dataset.playLabel ?? 'Play';
    button.innerHTML = playing ? '<span aria-hidden="true">❚❚</span>' : '<span aria-hidden="true">▶</span>';
    button.setAttribute('aria-label', playing ? pauseLabel : playLabel);
  };
  const start = (el: HTMLVideoElement | HTMLImageElement) => {
    if (el instanceof HTMLVideoElement) {
      if (!el.src) el.src = el.dataset.src ?? '';
      el.play().catch(() => {});
    } else {
      const gif = el.dataset.gif;
      if (gif) el.src = gif;
    }
    setButton(el, true);
  };
  const stop = (el: HTMLVideoElement | HTMLImageElement) => {
    if (el instanceof HTMLVideoElement) el.pause();
    else {
      const frame = el.closest('.project-page__frame');
      const poster = (frame as HTMLElement | null)?.dataset.poster;
      if (poster) el.src = poster;
    }
    setButton(el, false);
  };

  const near = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLVideoElement | HTMLImageElement;
        if (
          shouldStartMover({
            intersecting: entry.isIntersecting,
            userPaused: userPaused.has(el),
            reduced,
            saveData: Boolean(saveData),
          })
        ) {
          start(el);
        }
        else if (!entry.isIntersecting) stop(el);
      }
    },
    { rootMargin: '25% 0px' },
  );

  movers.forEach((el) => {
    const button = el.closest('.project-page__frame')?.querySelector<HTMLButtonElement>(
      '[data-playpause]',
    );
    if (button && !button.dataset.pauseLabel) {
      button.dataset.pauseLabel = button.getAttribute('aria-label') ?? 'Pause';
      button.dataset.playLabel = 'Play';
    }
    setButton(el, false);
    near.observe(el);
  });

  const onClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest('[data-playpause]');
    if (!button) return;
    const el = button
      .closest('.project-page__frame')
      ?.querySelector<HTMLVideoElement | HTMLImageElement>('[data-loop], [data-gif]');
    if (!el) return;
    const playing =
      el instanceof HTMLVideoElement ? !el.paused : el.src.endsWith('.gif') || el.src === el.dataset.gif;
    if (playing) {
      userPaused.add(el);
      stop(el);
    } else {
      userPaused.delete(el);
      start(el);
    }
  };
  document.addEventListener('click', onClick);

  return {
    teardown: () => {
      near.disconnect();
      document.removeEventListener('click', onClick);
    },
  };
}