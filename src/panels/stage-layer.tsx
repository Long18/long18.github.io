import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { useExperienceStore } from '../store/experience-store';
import { StageBody } from './stage-body';
import { stageView } from './stage-view-model';
import '../styles/content-layer.css';

export function StageLayer() {
  const locale = useExperienceStore((state) => state.locale);
  const stageId = useExperienceStore((state) => state.snapshot.stageId);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  const content = loadSnapshot(locale);
  const view = stageView(content, stageId, localProgress);

  return (
    <div className="layer layer--content" data-stage={stageId}>
      <StageBody view={view} />
    </div>
  );
}
