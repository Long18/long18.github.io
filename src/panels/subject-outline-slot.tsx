import { subjectSlotForStage } from '../engine/camera/subject-slot-config';

export function SubjectOutlineSlot({ stageId, active }: { stageId: string; active: boolean }) {
  const spec = subjectSlotForStage(stageId);
  return (
    <div
      className="subject-slot"
      data-subject-slot
      data-active={active ? 'true' : 'false'}
      data-anchor={spec.anchor}
      data-size={spec.size ?? undefined}
      aria-hidden="true"
    />
  );
}
