import { useEffect, useState } from 'react';

import { useVisitorStore } from '../store/visitor-store';
import { loadVisitorAuth, type VisitorAward } from './visitor-auth-api';

/** The signed-in visitor's awards, read again when the profile total moves; null until read, 'error' if it fails. */
export function useVisitorAwards(): VisitorAward[] | null | 'error' {
  const userId = useVisitorStore((state) => state.user?.id ?? null);
  const total = useVisitorStore((state) => state.profile?.xp_total ?? 0);
  const [awards, setAwards] = useState<VisitorAward[] | null | 'error'>(null);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    loadVisitorAuth()
      .then((api) => (api ? api.readAwards(userId) : []))
      .then(
        (rows) => live && setAwards(rows),
        () => live && setAwards('error'),
      );
    return () => {
      live = false;
    };
  }, [userId, total]);
  return userId ? awards : null;
}
