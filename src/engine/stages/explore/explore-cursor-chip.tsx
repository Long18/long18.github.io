import { useEffect, useRef } from 'react';

import { followPointer, scrambleTo } from '../../../motion';

/** A pill that trails the pointer and names the pin under it (auge /works cursor chip). Hidden while `title` is null. */
export function ExploreCursorChip({ title }: { title: string | null }) {
  const chip = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = chip.current;
    if (!el) return;
    const follower = followPointer(el);
    const move = (event: PointerEvent) => follower.move(event.clientX, event.clientY);
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      follower.stop();
    };
  }, []);

  useEffect(() => {
    const el = text.current;
    if (!el || !title) return;
    return scrambleTo(el, title, { duration: 0.5 });
  }, [title]);

  return (
    <div ref={chip} className="explore-map__chip ink-pill ink-label" data-on={title ? '' : undefined} aria-hidden="true">
      <span key={title ?? ''} ref={text}>
        {title}
      </span>
    </div>
  );
}
