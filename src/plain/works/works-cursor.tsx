import { useEffect, useState } from 'react';

import { CursorChip } from '../../components/ink/cursor-chip';

/** Names the project card under the pointer in a chip that trails it (cards carry `data-title`). */
export function WorksCursor() {
  const [title, setTitle] = useState<string | null>(null);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      setTitle((event.target as Element | null)?.closest<HTMLElement>('[data-title]')?.dataset.title ?? null);
    };
    document.addEventListener('pointermove', move);
    return () => document.removeEventListener('pointermove', move);
  }, []);
  return <CursorChip title={title} />;
}
