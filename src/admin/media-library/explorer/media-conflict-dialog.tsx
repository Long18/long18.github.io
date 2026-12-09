import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import type { ConflictMode } from '../data/media-types';
import { mediaLibraryText as m } from '../media-library-text';

const t = m.actions;

/** One answer for every item whose name is taken in the target folder; closing it cancels the action. */
export function MediaConflictDialog({ name, onAnswer }: { name: string; onAnswer: (mode: ConflictMode | null) => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onAnswer(null)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.conflictTitle}</DialogTitle>
          <DialogDescription>{t.conflictBody(name)}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onAnswer(null)}>
            {t.cancel}
          </Button>
          <Button type="button" variant="outline" onClick={() => onAnswer('skip')}>
            {t.skip}
          </Button>
          <Button type="button" variant="outline" onClick={() => onAnswer('replace')}>
            {t.replace}
          </Button>
          <Button type="button" onClick={() => onAnswer('keep_both')}>
            {t.keepBoth}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
