import type { StageContext } from '../stage-context';
import type { StackConfig } from './stack-config';
import { buildWorkshopModelSubject } from './subjects/workshop-model-subject';
import { buildWorkshopSubject, type WorkshopSubject } from './subjects/workshop-subject';

export async function loadStackWorkshopSubject(
  stageCtx: StageContext,
  config: StackConfig,
  signal: AbortSignal,
): Promise<WorkshopSubject> {
  if (!stageCtx.assets) return buildWorkshopSubject(stageCtx, config);
  try {
    return await buildWorkshopModelSubject(stageCtx, config);
  } catch (error) {
    if (signal.aborted) throw error;
    return buildWorkshopSubject(stageCtx, config);
  }
}