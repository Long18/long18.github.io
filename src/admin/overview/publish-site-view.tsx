import { adminText } from '../admin-text';

import { formatRequestedAt, type PublishUiState } from './publish-site';

type PublishSiteViewProps = {
  state: PublishUiState;
  onPublish: () => void;
};

export function PublishSiteView({ state, onPublish }: PublishSiteViewProps) {
  const t = adminText.overview;
  const busy = state.kind === 'pending';

  return (
    <section className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
      <h2 className="text-base font-semibold text-zinc-100">{t.publishTitle}</h2>
      <p className="mt-1 text-xs text-zinc-500">{t.publishNote}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onPublish}
          className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? t.publishPending : t.publishButton}
        </button>
        {state.kind === 'done' ? (
          <p className="text-sm text-emerald-300">
            {t.buildRequestedAt(formatRequestedAt(state.requestedAt))}
          </p>
        ) : null}
        {state.kind === 'error' ? (
          <p className="text-sm text-red-400" role="alert">
            {state.message}
          </p>
        ) : null}
      </div>
    </section>
  );
}