import { useCallback, useRef, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { adminText } from '../admin-text';

import { nextPublishStateFromInvoke, type PublishUiState } from './publish-site';

export function usePublishSite(client: SupabaseClient) {
  const [state, setState] = useState<PublishUiState>({ kind: 'idle' });
  const inFlight = useRef(false);

  const publish = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setState({ kind: 'pending' });
    const { data, error } = await client.functions.invoke('publish', { method: 'POST' });
    setState(
      nextPublishStateFromInvoke(
        error,
        data as { requestedAt?: string } | null,
        adminText.overview.publishOwnerOnly,
      ),
    );
    inFlight.current = false;
  }, [client]);

  return { publishState: state, publish };
}