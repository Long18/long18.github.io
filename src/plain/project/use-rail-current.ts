import { useEffect, useState } from 'react';

type Viewport = { scrollY: number; innerHeight: number; scrollHeight: number };

/**
 * Section the rail marks. The observer's pick holds mid-page; at the bottom the last section wins
 * (a short last section never reaches the middle); above the first section nothing is marked.
 */
export function railCurrentAt(ids: string[], seen: string | null, view: Viewport, firstTop?: number): string | null {
  if (ids.length === 0) return null;
  if (view.scrollY + view.innerHeight >= view.scrollHeight - 4) return ids[ids.length - 1];
  if (firstTop !== undefined && view.scrollY + view.innerHeight / 2 < firstTop) return null;
  return seen;
}

/** Id of the section crossing the middle of the viewport, for the rail's aria-current. */
export function useRailCurrent(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(' ');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const list = key.split(' ');
    let seen: string | null = null;
    const update = () => {
      const first = document.getElementById(list[0]);
      const firstTop = first ? first.getBoundingClientRect().top + scrollY : undefined;
      const view = { scrollY, innerHeight, scrollHeight: document.documentElement.scrollHeight };
      setCurrent(railCurrentAt(list, seen, view, firstTop));
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) seen = entry.target.id;
        update();
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of list) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener('scroll', update);
    };
  }, [key]);
  return current;
}
