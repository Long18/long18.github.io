export type ArrivalEnhancer = {
  teardown: () => void;
};

export function mountArrival(root: ParentNode): ArrivalEnhancer | null {
  const nodes = [...root.querySelectorAll<HTMLElement>('[data-arrive]')];
  if (!nodes.length) return null;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  nodes.forEach((el, index) => {
    el.style.transitionDelay = `${(index % 3) * 80}ms`;
    observer.observe(el);
  });

  return {
    teardown: () => {
      observer.disconnect();
      nodes.forEach((el) => {
        el.classList.remove('is-in');
        el.style.transitionDelay = '';
      });
    },
  };
}