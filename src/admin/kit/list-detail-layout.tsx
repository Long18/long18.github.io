import type { ReactNode } from 'react';
import { X } from 'runeicons-react';

import { kitText } from './kit-text';

type ListDetailLayoutProps = {
  list: ReactNode;
  detail: ReactNode | null;
  onCloseDetail: () => void;
  /** Detail heading: the chosen record's name. */
  detailTitle?: ReactNode;
};

/** Port's list and detail: beside the list from 80rem, a sheet from the right below that. */
export function ListDetailLayout({ list, detail, onCloseDetail, detailTitle }: ListDetailLayoutProps) {
  const hasDetail = detail !== null;

  return (
    <div className="md" data-open={hasDetail ? '' : undefined}>
      <div>{list}</div>
      {hasDetail ? (
        <aside className="card md__detail" aria-label={kitText.detailTitle}>
          <div className="card__head">
            <h2>{detailTitle ?? kitText.detailTitle}</h2>
            <button
              className="icon-btn"
              type="button"
              aria-label={kitText.closeDetail}
              onClick={onCloseDetail}
            >
              <X />
            </button>
          </div>
          <div className="card__body">{detail}</div>
        </aside>
      ) : null}
    </div>
  );
}
