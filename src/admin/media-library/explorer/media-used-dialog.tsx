import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { describeUsage, type UsageLine } from '../data/describe-usage';
import type { MediaUsage } from '../data/media-types';
import { mediaLibraryText as m } from '../media-library-text';

const t = m.actions;

type MediaUsedDialogProps = {
  client: SupabaseClient;
  usage: MediaUsage[];
  onConfirm: () => void;
  onCancel: () => void;
};

/** Warns before trashing files that content still shows; Cancel is the default. */
export function MediaUsedDialog({ client, usage, onConfirm, onCancel }: MediaUsedDialogProps) {
  const [lines, setLines] = useState<UsageLine[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    void describeUsage(client, usage).then((next) => !cancelled && setLines(next));
    return () => {
      cancelled = true;
    };
  }, [client, usage]);

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t.usedTitle}</DialogTitle>
          <DialogDescription>{t.usedBody(usage.length)}</DialogDescription>
        </DialogHeader>
        <ul className="mlib-usage">
          {(lines ?? []).map((line) => (
            <li key={line.key}>
              {line.href ? <Link to={line.href}>{line.label}</Link> : <code>{line.label}</code>}
              <span className="muted"> · {line.field}</span>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button type="button" variant="outline" autoFocus onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            {t.trashAnyway}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
