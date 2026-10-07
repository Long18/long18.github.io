import { useLogout } from '@refinedev/core';

import { adminText } from './admin-text';

export function NotOwnerPage() {
  const { mutate: logout, isPending } = useLogout();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold text-zinc-100">{adminText.notOwnerTitle}</h1>
      <p className="mt-3 text-sm text-zinc-400">{adminText.notOwnerBody}</p>
      <button
        type="button"
        disabled={isPending}
        onClick={() => logout()}
        className="mt-8 rounded border border-zinc-600 px-4 py-2 text-sm text-zinc-100 hover:bg-zinc-900 disabled:opacity-60"
      >
        {adminText.signOut}
      </button>
    </div>
  );
}