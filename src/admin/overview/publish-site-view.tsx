import type { EditedSinceRow } from './edited-since';
import { formatLastBuild } from './overview-time';
import { overviewText } from './overview-text';
import { PublishSiteRow } from './publish-site-row';

type PublishSiteViewProps = {
  lastBuildIso: string | null;
  editedSince: EditedSinceRow[];
  busy: boolean;
  errorMessage?: string;
  onPublish: () => void;
};

export function PublishSiteView({
  lastBuildIso,
  editedSince,
  busy,
  errorMessage,
  onPublish,
}: PublishSiteViewProps) {
  const changeCount = editedSince.length;
  const actionLabel =
    changeCount > 0 ? overviewText.publishChanges(changeCount) : overviewText.publishButton;

  return (
    <section className="card activity">
      <div className="card__head">
        <div>
          <h2>{overviewText.publishTitle}</h2>
          <p className="muted card__sub">
            {lastBuildIso
              ? overviewText.lastBuild(formatLastBuild(lastBuildIso))
              : overviewText.lastBuildUnknown}
          </p>
        </div>
        <span className="badge">{overviewText.hostBadge}</span>
      </div>
      <p className="muted card__note">{overviewText.editedSinceNote}</p>
      {errorMessage ? (
        <p className="card__note field__error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <table className="table activity__list">
        <tbody>
          {editedSince.map((row) => (
            <PublishSiteRow key={`${row.kind}-${row.id}`} row={row} />
          ))}
        </tbody>
      </table>
      <div className="card__action">
        <button className="btn btn--primary" type="button" disabled={busy} onClick={onPublish}>
          {busy ? overviewText.publishPending : actionLabel}
        </button>
      </div>
    </section>
  );
}