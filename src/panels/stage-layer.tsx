import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { useExperienceStore } from '../store/experience-store';
import { ExploreLayer } from './explore-layer';
import { StageBeats } from './stage-beats';
import { StageCurtain } from './stage-curtain';
import { StageTitle } from './stage-title';
import { stageView } from './stage-view-model';
import '../styles/content-layer.css';

export function StageLayer() {
  const locale = useExperienceStore((state) => state.locale);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const stageId = useExperienceStore((state) => state.snapshot.stageId);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  if (phase === 'loading' || phase === 'gate') return null;
  const view = stageView(loadSnapshot(locale), stageId, localProgress);

  return (
    <>
      {Number(stageId) > 4 ? <StageCurtain key={stageId} stageId={stageId} title={view.title} /> : null}
      <div className="layer layer--content" data-stage={stageId}>
        {view.kind === 'explore' ? (
          <ExploreLayer view={view} />
        ) : (
          <>
            <StageTitle key={stageId} view={view} />
            {/* stages 1 to 4 show Zero's own text sprites in the world (D43); the plain pages keep the owner's copy */}
            {Number(stageId) > 4 ? <StageBeats beats={view.beats} t={localProgress} centered /> : null}
          </>
        )}
      </div>
    </>
  );
}
