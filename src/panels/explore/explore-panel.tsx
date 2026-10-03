import { useEffect, useMemo, useRef, useState } from 'react';

import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { onExploreSelect } from '../../engine/stages/explore/explore-map-events';
import { useTriggered } from '../use-triggered';

import { ExploreCard } from './explore-card';
import { ExploreChips } from './explore-chips';
import { ExploreDeck } from './explore-deck';
import { ExploreGrid } from './explore-grid';
import { ExploreMapCard } from './explore-map-card';
import { ExploreMapUi } from './explore-map-ui';
import {
  exploreCategoryChips,
  filterExploreByCategory,
  publishedExploreProjects,
} from './explore-projects';
import { useNarrowViewport } from './use-narrow-viewport';

export type ExplorePanelProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  allChipLabel: string;
  localProgress: number;
  beatStart: number;
  beatEnd: number;
};

export function ExplorePanel({
  locale,
  snapshot,
  allChipLabel,
  localProgress,
  beatStart,
  beatEnd,
}: ExplorePanelProps) {
  const narrow = useNarrowViewport();
  const phase = useTriggered(localProgress, beatStart, beatEnd);
  const allProjects = useMemo(
    () => publishedExploreProjects(snapshot),
    [snapshot],
  );
  const chips = useMemo(
    () => exploreCategoryChips(snapshot, allProjects),
    [snapshot, allProjects],
  );
  const [categoryId, setCategoryId] = useState<string | 'all'>('all');
  const filtered = useMemo(
    () => filterExploreByCategory(allProjects, categoryId),
    [allProjects, categoryId],
  );
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [deckIndex, setDeckIndex] = useState(0);
  const [listMode, setListMode] = useState(false);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [mapProjectIndex, setMapProjectIndex] = useState<number | null>(null);
  const [returnTileIndex, setReturnTileIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => onExploreSelect((detail) => {
    if (listMode) return;
    if (detail.index === null) {
      setMapProjectIndex(null);
      return;
    }
    setMapProjectIndex(detail.index);
  }), [listMode]);

  const openProject = filtered.find((p) => p.id === openProjectId) ?? null;
  const mapProject =
    mapProjectIndex !== null ? allProjects[mapProjectIndex] ?? null : null;
  const visible = phase === 'in';

  const handleCategory = (id: string | 'all') => {
    setCategoryId(id);
    setFocusedIndex(0);
    setDeckIndex(0);
    setOpenProjectId(null);
    setMapProjectIndex(null);
  };

  const handleOpen = (projectId: string, tileIndex: number) => {
    setReturnTileIndex(tileIndex);
    setOpenProjectId(projectId);
  };

  const handleClose = (tileIndex: number) => {
    setOpenProjectId(null);
    requestAnimationFrame(() => {
      const root = panelRef.current;
      if (!root) return;
      const project = filtered[tileIndex];
      if (!project) return;
      const tile = root.querySelector<HTMLElement>(
        `[data-project-id="${project.id}"]`,
      );
      tile?.focus();
    });
  };

  return (
  <>
    <div
      ref={panelRef}
      className="explore-panel"
      data-visible={visible ? 'true' : 'false'}
      data-view={listMode ? 'list' : 'city'}
    >
      <div className="explore-panel__bar pointer-events-auto">
        <ExploreChips
          allLabel={allChipLabel}
          allCount={allProjects.length}
          ariaLabel={t(locale, 'panels.explore.chips.aria')}
          chips={chips}
          selectedId={categoryId}
          onSelect={handleCategory}
        />
        <ExploreMapUi
          locale={locale}
          listMode={listMode}
          projects={allProjects}
          part="bar"
          onToggleList={() => setListMode((v) => !v)}
        />
      </div>
      {!listMode ? (
        <div className="explore-panel__controls pointer-events-auto">
          <ExploreMapUi
            locale={locale}
            listMode={listMode}
            projects={allProjects}
            part="controls"
            onToggleList={() => setListMode((v) => !v)}
          />
        </div>
      ) : null}
      {listMode ? (
        <div className="explore-panel__list pointer-events-auto">
          {narrow ? (
            <ExploreDeck
              locale={locale}
              projects={filtered}
              index={Math.min(deckIndex, Math.max(0, filtered.length - 1))}
              ariaLabel={t(locale, 'panels.explore.deck.aria')}
              onIndexChange={setDeckIndex}
              onOpenProject={handleOpen}
            />
          ) : (
            <ExploreGrid
              projects={filtered}
              ariaLabel={t(locale, 'panels.explore.grid.aria')}
              focusedIndex={Math.min(focusedIndex, Math.max(0, filtered.length - 1))}
              onFocusIndexChange={setFocusedIndex}
              onOpenProject={handleOpen}
            />
          )}
        </div>
      ) : null}
      {listMode && openProject ? (
        <ExploreCard
          locale={locale}
          snapshot={snapshot}
          project={openProject}
          returnTileIndex={returnTileIndex}
          onClose={handleClose}
        />
      ) : null}
    </div>
    {!listMode && mapProject && mapProjectIndex !== null ? (
      <ExploreMapCard
        locale={locale}
        snapshot={snapshot}
        project={mapProject}
        projectIndex={mapProjectIndex}
        onClose={() => setMapProjectIndex(null)}
      />
    ) : null}
  </>
  );
}