import { adminText } from './admin-text';

export function AdminNotConfigured() {
  return (
    <div className="admin-root flex min-h-screen flex-col items-center justify-center bg-[var(--color-paper)] px-4 text-center text-zinc-100">
      <h1 className="text-2xl font-semibold">{adminText.notConfiguredTitle}</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        {adminText.notConfiguredBody}
      </p>
      <a
        href="/"
        className="mt-8 rounded-md border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900"
      >
        {adminText.backToSite}
      </a>
    </div>
  );
}