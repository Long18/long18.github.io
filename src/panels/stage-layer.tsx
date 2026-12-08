import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { useExperienceStore } from '../store/experience-store';
import { ExploreLayer } from './explore-layer';
import { ProjectsLink } from './projects-link';
import { StageBeats } from './stage-beats';
import { stageView } from './stage-view-model';
import '../styles/content-layer.css';
import '../styles/stage-bar.css';

export function StageLayer() {
  const locale = useExperienceStore((state) => state.locale);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const stageId = useExperienceStore((state) => state.snapshot.stageId);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  if (phase === 'loading' || phase === 'gate') return null;
  const view = stageView(loadSnapshot(locale), stageId, localProgress);

  return (
    <>
      <div className="layer layer--content" data-stage={stageId}>
        {view.kind === 'explore' ? (
          <ExploreLayer view={view} />
        ) : (
          <>
            {/* no stage names on screen (D72): Shipped keeps only its way to the project list (D37) */}
            {view.kind === 'shipped' && view.allProjects ? (
              <div className="stage-bar">
                <ProjectsLink locale={locale} label={view.allProjects} trackId="stage-all-projects" />
              </div>
            ) : null}
            {/* stages 1 to 4 show Zero's own text sprites in the world (D43); the plain pages keep the owner's copy */}
            {Number(stageId) > 4 ? <StageBeats beats={view.beats} t={localProgress} centered /> : null}
          </>
        )}
      </div>
    </>
  );
}
