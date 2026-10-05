import { ConfirmDialog } from '../kit/confirm-dialog';

import { projectsText } from './projects-text';

export type ProjectFormConfirmKind = 'unpublish' | 'delete' | 'slug';

function confirmCopy(kind: ProjectFormConfirmKind): { title: string; message: string } {
  if (kind === 'slug') {
    return { title: projectsText.confirmSlugTitle, message: projectsText.confirmSlugBody };
  }
  if (kind === 'unpublish') {
    return {
      title: projectsText.confirmUnpublishTitle,
      message: projectsText.confirmUnpublishBody,
    };
  }
  return { title: projectsText.confirmDeleteTitle, message: projectsText.confirmDeleteBody };
}

type ProjectFormConfirmDialogProps = {
  kind: ProjectFormConfirmKind | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ProjectFormConfirmDialog({
  kind,
  onConfirm,
  onCancel,
}: ProjectFormConfirmDialogProps) {
  if (!kind) {
    return null;
  }
  const { title, message } = confirmCopy(kind);
  return (
    <ConfirmDialog
      open
      title={title}
      message={message}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}