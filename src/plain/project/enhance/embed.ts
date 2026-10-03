export type EmbedEnhancer = {
  teardown: () => void;
};

export function mountEmbedButtons(root: ParentNode): EmbedEnhancer | null {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-embed]')];
  if (!buttons.length) return null;

  const onClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('[data-embed]');
    if (!button || !root.contains(button)) return;
    const frame = button.closest('.project-page__frame');
    if (!frame) return;
    const frameEl = frame as HTMLElement;
    const video = document.createElement('video');
    video.src = button.dataset.embed ?? '';
    video.controls = true;
    video.playsInline = true;
    const label = frameEl.dataset.caption ?? '';
    video.setAttribute('aria-label', label);
    frame.replaceChildren(video);
    video.play().catch(() => {});
    video.focus();
  };

  buttons.forEach((button) => button.addEventListener('click', onClick));

  return {
    teardown: () => {
      buttons.forEach((button) => button.removeEventListener('click', onClick));
    },
  };
}