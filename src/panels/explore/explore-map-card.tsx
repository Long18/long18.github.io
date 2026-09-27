import { useEffect, useRef, useState } from 'react';

import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { fitMapCardPosition } from '../../engine/stages/explore/explore-map-motion';
import { EXPLORE_MAP } from '../../engine/stages/explore/explore-map-constants';
import { onExploreMarker, onExploreSelect } from '../../engine/stages/explore/explore-map-events';

import { ExploreCard } from './explore-card';

export type ExploreMapCardProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  project: ResolvedProject;
  projectIndex: number;
  onClose: () => void;
};

export function ExploreMapCard({
  locale,
  snapshot,
  project,
  projectIndex,
  onClose,
}: ExploreMapCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    const place = (x: number, y: number) => {
      if (window.innerWidth <= EXPLORE_MAP.narrowPx) {
        setPos(null);
        return;
      }
      const el = cardRef.current;
      const w = el?.offsetWidth ?? EXPLORE_MAP.cardWidthPx;
      const h = el?.offsetHeight ?? 320;
      setPos(fitMapCardPosition({ markerScreenX: x, markerScreenY: y, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight, cardWidth: w, cardHeight: h }));
    };
    return onExploreMarker(({ x, y }) => place(x, y));
  }, [projectIndex]);

  useEffect(() => onExploreSelect((detail) => {
    if (detail.index !== projectIndex) onClose();
  }), [onClose, projectIndex]);

  const style = pos
    ? { left: pos.left, top: pos.top, transform: 'translate(-50%, -50%)' }
    : undefined;

  return (
    <div
      ref={cardRef}
      className="explore-map-card"
      style={style ? { position: 'fixed', zIndex: 'calc(var(--z-content) + 3)', pointerEvents: 'auto', ...style } : { position: 'fixed', inset: 'auto 0 5rem 0', margin: '0 auto', zIndex: 'calc(var(--z-content) + 3)', pointerEvents: 'auto', width: 'min(25.25rem, 100%)' }}
      data-open="true"
    >
      <ExploreCard
        embedded
        locale={locale}
        snapshot={snapshot}
        project={project}
        returnTileIndex={projectIndex}
        onClose={() => onClose()}
      />
    </div>
  );
}