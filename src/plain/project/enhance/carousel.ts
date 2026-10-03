export type CarouselEnhancer = {
  teardown: () => void;
};

export type CarouselAdvanceInput = {
  reduced: boolean;
  inView: boolean;
  held: boolean;
  hidden: boolean;
};

export function shouldAdvanceCarousel(input: CarouselAdvanceInput): boolean {
  return !input.reduced && input.inView && !input.held && !input.hidden;
}

export function mountCarousels(root: ParentNode): CarouselEnhancer | null {
  const carousels = [...root.querySelectorAll<HTMLElement>('[data-carousel]')];
  if (!carousels.length) return null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups: Array<() => void> = [];

  carousels.forEach((carousel) => {
    const track = carousel.querySelector<HTMLElement>('.project-page__carousel-track');
    if (!track) return;
    const slides = [...track.children] as HTMLElement[];
    const caption = carousel.querySelector<HTMLElement>('.project-page__carousel-caption');
    const count = carousel.querySelector<HTMLElement>('[data-carousel-count]');
    let current = 0;
    const show = (index: number, scroll = true) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, n) => {
        if (n === current) slide.setAttribute('aria-current', 'true');
        else slide.removeAttribute('aria-current');
      });
      const frame = slides[current]?.querySelector<HTMLElement>('.project-page__frame');
      if (caption && frame) caption.textContent = frame.dataset.caption ?? '';
      if (count) count.textContent = `${current + 1} / ${slides.length}`;
      if (scroll) {
        const slide = slides[current];
        track.scrollTo({
          left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
          behavior: reduced ? 'auto' : 'smooth',
        });
      }
    };

    const stepHandlers: Array<{ button: Element; listener: () => void }> = [];
    carousel.querySelectorAll('[data-carousel-step]').forEach((button) => {
      const listener = () => show(current + Number((button as HTMLElement).dataset.carouselStep));
      button.addEventListener('click', listener);
      stepHandlers.push({ button, listener });
    });

    let settle: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const middle = track.scrollLeft + track.clientWidth / 2;
        const nearest = slides.reduce((best, slide, n) => {
          const slideMiddle = slide.offsetLeft + slide.clientWidth / 2;
          const bestMiddle = slides[best].offsetLeft + slides[best].clientWidth / 2;
          return Math.abs(slideMiddle - middle) < Math.abs(bestMiddle - middle) ? n : best;
        }, 0);
        if (nearest !== current) show(nearest, false);
      }, 120);
    };
    track.addEventListener('scroll', onScroll, { passive: true });

    let held = false;
    let inView = false;
    const holdIn = () => {
      held = true;
    };
    const holdOut = () => {
      held = false;
    };
    carousel.addEventListener('pointerenter', holdIn);
    carousel.addEventListener('pointerleave', holdOut);
    carousel.addEventListener('focusin', holdIn);
    carousel.addEventListener('focusout', holdOut);

    const visibility = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? false;
      },
      { threshold: 0.5 },
    );
    visibility.observe(carousel);

    let interval: ReturnType<typeof setInterval> | undefined;
    if (!reduced) {
      interval = setInterval(() => {
        if (shouldAdvanceCarousel({ reduced, inView, held, hidden: document.hidden })) {
          show(current + 1);
        }
      }, 5000);
    }
    carousel.classList.add('project-page__carousel--live');
    show(0, false);

    cleanups.push(() => {
      carousel.classList.remove('project-page__carousel--live');
      stepHandlers.forEach(({ button, listener }) => button.removeEventListener('click', listener));
      track.removeEventListener('scroll', onScroll);
      carousel.removeEventListener('pointerenter', holdIn);
      carousel.removeEventListener('pointerleave', holdOut);
      carousel.removeEventListener('focusin', holdIn);
      carousel.removeEventListener('focusout', holdOut);
      visibility.disconnect();
      if (interval) clearInterval(interval);
    });
  });

  return cleanups.length
    ? {
        teardown: () => cleanups.forEach((fn) => fn()),
      }
    : null;
}