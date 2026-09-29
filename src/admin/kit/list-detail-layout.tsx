import type { ReactNode } from 'react';

import { Button } from '../../components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../../components/ui/sheet';
import { cn } from '../../lib/utils';

import { adminText } from '../admin-text';
import { useIsMobileAdmin } from '../hooks/use-is-mobile-admin';

type ListDetailLayoutProps = {
  list: ReactNode;
  detail: ReactNode | null;
  onCloseDetail: () => void;
};

export function ListDetailLayout({ list, detail, onCloseDetail }: ListDetailLayoutProps) {
  const hasDetail = detail !== null;
  const isMobile = useIsMobileAdmin();

  if (isMobile) {
    return (
      <div className="mx-auto max-w-[105rem] px-4 py-4">
        <section className="w-full">{list}</section>
        <Sheet open={hasDetail} onOpenChange={(open) => !open && onCloseDetail()}>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{adminText.kit.detailTitle}</SheetTitle>
            </SheetHeader>
            <div className="pb-4">{detail}</div>
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[105rem] px-4 py-4">
      <div
        className={cn(
          'flex flex-col gap-4 min-[80rem]:flex-row min-[80rem]:items-start',
          !hasDetail && 'flex-col',
        )}
      >
        <section
          className={cn(
            'min-w-0',
            hasDetail ? 'min-[80rem]:max-w-[min(50%,42rem)] min-[80rem]:flex-1' : 'w-full',
          )}
        >
          {list}
        </section>
        {hasDetail ? (
          <section className="bg-card min-w-0 flex-1 rounded-lg border p-4 min-[80rem]:sticky min-[80rem]:top-24">
            <div className="mb-3 flex justify-end">
              <Button variant="outline" size="sm" type="button" onClick={onCloseDetail}>
                {adminText.kit.closeDetail}
              </Button>
            </div>
            {detail}
          </section>
        ) : null}
      </div>
    </div>
  );
}