const SPEEDS: Record<string, number> = {
  still: 0,
  slow: 0.05,
  medium: 0.1,
  fast: 0.18,
  counter: -0.06,
};

export type DriftEnhancer = {
  teardown: () => void;
};

export function mountDrift(root: ParentNode): DriftEnhancer | null {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 48rem)');
  const drifting = [...root.querySelectorAll<HTMLElement>('[data-speed]')];
  if (!drifting.length || reduced) {
    return null;
  }

  let centres: number[] = [];
  const measure = () => {
    drifting.forEach((el) => {
      el.style.transform = '';
    });
    centres = drifting.map((el) => {
      const box = el.getBoundingClientRect();
      return box.top + window.scrollY + box.height / 2;
    });
  };
  const paint = () => {
    const middle = window.scrollY + window.innerHeight / 2;
    const soften = narrow.matches ? 0.4 : 1;
    drifting.forEach((el, i) => {
      const distance = centres[i] - middle;
      if (Math.abs(distance) > window.innerHeight * 1.5) return;
      const factor = SPEEDS[el.dataset.speed ?? 'still'] ?? 0;
      el.style.transform = `translate3d(0, ${(-distance * factor * soften).toFixed(1)}px, 0)`;
    });
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paint();
    });
  };
  const remeasure = () => {
    measure();
    paint();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  remeasure();

  return {
    teardown: () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('load', remeasure);
      drifting.forEach((el) => {
        el.style.transform = '';
      });
    },
  };
}