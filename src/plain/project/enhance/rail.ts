export type RailEnhancer = {
  teardown: () => void;
};

export function mountSectionRail(root: ParentNode): RailEnhancer | null {
  const railLinks = [...root.querySelectorAll<HTMLAnchorElement>('.project-page__rail a')];
  if (!railLinks.length) return null;

  const bySection = new Map(
    railLinks.map((link) => [link.getAttribute('href')?.slice(1) ?? '', link]),
  );
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        railLinks.forEach((link) => link.removeAttribute('aria-current'));
        bySection.get(entry.target.id)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );

  bySection.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) seen.observe(section);
  });

  return {
    teardown: () => seen.disconnect(),
  };
}