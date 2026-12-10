import { toolsText } from './tools-text';

const t = toolsText.bulk;

type MediaBulkBarProps = {
  count: number;
  allStarred: boolean;
  onClear: () => void;
  onMoveTo: () => void;
  onCopyTo: () => void;
  onStar: () => void;
  onTags: () => void;
  onDownload: () => void;
  onTrash: () => void;
};

/** Actions on everything selected, shown once two or more items are picked. */
export function MediaBulkBar(props: MediaBulkBarProps) {
  return (
    <div className="mlib-bulk" role="toolbar" aria-label={t.label}>
      <span className="badge">{t.selected(props.count)}</span>
      <button type="button" className="btn btn--sm" onClick={props.onMoveTo}>
        {t.moveTo}
      </button>
      <button type="button" className="btn btn--sm" onClick={props.onCopyTo}>
        {t.copyTo}
      </button>
      <button type="button" className="btn btn--sm" onClick={props.onStar}>
        {props.allStarred ? toolsText.menu.unstar : toolsText.menu.star}
      </button>
      <button type="button" className="btn btn--sm" onClick={props.onTags}>
        {toolsText.menu.tags}
      </button>
      <button type="button" className="btn btn--sm" onClick={props.onDownload}>
        {t.download}
      </button>
      <button type="button" className="btn btn--sm btn--danger" onClick={props.onTrash}>
        {t.trash}
      </button>
      <button type="button" className="btn btn--sm" onClick={props.onClear}>
        {t.clear}
      </button>
    </div>
  );
}
