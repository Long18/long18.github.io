const VIEWER_KIND_LABEL: Record<string, string> = {
  image: 'Image',
  gif: 'GIF',
  video: 'Clip',
  'video-controls': 'Video',
};

export type ViewerEnhancer = {
  teardown: () => void;
};

export function mountViewer(root: ParentNode): ViewerEnhancer | null {
  const viewer = root.querySelector<HTMLDialogElement>('.project-page__viewer');
  if (!viewer) return null;

  const stage = viewer.querySelector<HTMLElement>('[data-viewer-stage]');
  const counter = viewer.querySelector<HTMLElement>('[data-viewer-count]');
  const captionOut = viewer.querySelector<HTMLElement>('[data-viewer-caption]');
  if (!stage || !counter || !captionOut) return null;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let items: HTMLElement[] = [];
  let at = 0;
  let opener: HTMLElement | null = null;

  const render = () => {
    const item = items[at];
    if (!item) return;
    const { kind, src, poster, caption } = item.dataset;
    let media: HTMLImageElement | HTMLVideoElement;
    if (kind === 'image' || kind === 'gif') {
      const img = document.createElement('img');
      img.src = kind === 'gif' && reduced ? (poster ?? '') : (src ?? '');
      img.alt = caption ?? '';
      media = img;
    } else {
      const video = document.createElement('video');
      video.src = src ?? '';
      if (poster) video.poster = poster;
      video.controls = true;
      video.playsInline = true;
      video.loop = kind === 'video';
      video.muted = kind === 'video';
      video.setAttribute('aria-label', caption ?? '');
      if (!reduced) video.autoplay = true;
      media = video;
    }
    stage.replaceChildren(media);
    const kindLabel = VIEWER_KIND_LABEL[kind ?? 'image'] ?? kind ?? '';
    counter.textContent = `${String(at + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')} · ${kindLabel}`;
    captionOut.textContent = caption ?? '';
  };

  const step = (by: number) => {
    at = (at + by + items.length) % items.length;
    render();
  };

  const onDocumentClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest('.project-page__open');
    if (!button || !root.contains(button)) return;
    const frame = button.closest<HTMLElement>('[data-view]');
    if (!frame) return;
    items = [...root.querySelectorAll<HTMLElement>('[data-view]')].filter(
      (node) => node.offsetParent !== null,
    );
    at = Math.max(0, items.indexOf(frame));
    opener = button as HTMLElement;
    render();
    viewer.showModal();
  };

  const stepHandlers: Array<{ button: Element; listener: () => void }> = [];
  viewer.querySelectorAll('[data-step]').forEach((button) => {
    const listener = () => step(Number((button as HTMLElement).dataset.step));
    button.addEventListener('click', listener);
    stepHandlers.push({ button, listener });
  });

  const onClose = () => viewer.close();
  const closeButton = viewer.querySelector('[data-close]');
  closeButton?.addEventListener('click', onClose);

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'Escape') viewer.close();
  };
  viewer.addEventListener('keydown', onKeydown);

  const onDialogClick = (event: Event) => {
    const target = event.target;
    if (target === viewer || target === stage) viewer.close();
  };
  viewer.addEventListener('click', onDialogClick);

  const onDialogClose = () => {
    stage.replaceChildren();
    opener?.focus();
    opener = null;
  };
  viewer.addEventListener('close', onDialogClose);
  document.addEventListener('click', onDocumentClick);

  return {
    teardown: () => {
      document.removeEventListener('click', onDocumentClick);
      stepHandlers.forEach(({ button, listener }) => button.removeEventListener('click', listener));
      closeButton?.removeEventListener('click', onClose);
      viewer.removeEventListener('keydown', onKeydown);
      viewer.removeEventListener('click', onDialogClick);
      viewer.removeEventListener('close', onDialogClose);
      if (viewer.open) viewer.close();
    },
  };
}