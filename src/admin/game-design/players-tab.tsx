import { useEffect, useState } from 'react';

import { fetchVisitorIdentities, identityEmail, identityName } from '../insights/visitor-identities';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { supabaseClient } from '../supabase-client';
import type { PlayerStatRow } from './game-design-logic';
import { SkeletonTable } from '../kit/skeleton-table';
import { gameDesignText } from './game-design-text';
import { PlayersTable } from './players-table';

export function PlayersTab() {
  const client = supabaseClient;
  const t = gameDesignText;
  const [rows, setRows] = useState<PlayerStatRow[] | null>(null);
  const [pending, setPending] = useState<PlayerStatRow | null>(null);
  const [error, setError] = useState(!client);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client
      .from('visitor_player_stat')
      .select('user_id, display_name, level, xp_total, last_seen_at, projects_read, projects_tried')
      .order('xp_total', { ascending: false })
      .then(async ({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) {
          setError(true);
          return;
        }
        const players = (data ?? []) as PlayerStatRow[];
        const identities = await fetchVisitorIdentities(players.map((p) => p.user_id));
        if (cancelled) return;
        setRows(
          players.map((p) => {
            const who = identities.get(p.user_id);
            return {
              ...p,
              display_name: identityName(who) ?? p.display_name,
              email: identityEmail(who),
              avatar_url: who?.avatarUrl ?? null,
            };
          }),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [client]);

  const onConfirm = () => {
    if (!client || !pending) return;
    const userId = pending.user_id;
    void client.rpc('owner_reset_player_xp', { p_user_id: userId }).then(({ error: rpcError }) => {
      if (rpcError) {
        setError(true);
        return;
      }
      setRows((current) =>
        current?.map((row) =>
          row.user_id === userId ? { ...row, xp_total: 0, level: 1, projects_read: 0, projects_tried: 0 } : row,
        ) ?? null,
      );
      setPending(null);
    });
  };

  if (error) return <p className="muted" role="alert">{t.loadError}</p>;
  if (!rows) return <SkeletonTable label={t.loading} columns={5} rows={6} />;

  return (
    <>
      <PlayersTable rows={rows} onReset={setPending} />
      <ConfirmDialog
        open={pending !== null}
        title={t.resetTitle}
        message={pending ? t.resetMessage(pending.display_name) : ''}
        confirmLabel={t.resetXp}
        onCancel={() => setPending(null)}
        onConfirm={onConfirm}
      />
    </>
  );
}
