import { useCallback, useEffect, useState } from 'react';

import { ListDetailLayout } from '../../kit/list-detail-layout';
import type { LiveLogEvent } from '../enhanced-types';
import { fetchLiveLog, getEventDisplayName } from '../enhanced-data';

import { EventDetailPanel } from './event-detail-panel';
import { LiveLogTable } from './live-log-table';
import { SkeletonTable } from '../../kit/skeleton-table';
import { liveLogText as t } from './live-log-text';
import { LiveLogToolbar } from './live-log-toolbar';
import './live-log-view.css';

type LiveLogViewProps = {
  autoRefresh?: boolean;
  refreshIntervalMs?: number;
  filters?: { eventName?: string; visitorId?: string; userId?: string };
};

const SHORTCUT_IGNORED = 'input, select, textarea, button, a, [contenteditable="true"]';

export function LiveLogView({ autoRefresh = false, refreshIntervalMs = 5000, filters }: LiveLogViewProps) {
  const visitorId = filters?.visitorId;
  const userId = filters?.userId;
  const [eventName, setEventName] = useState(filters?.eventName ?? '');
  const [events, setEvents] = useState<LiveLogEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [paused, setPaused] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    fetchLiveLog({ limit: 200, offset: 0, eventName: eventName || undefined, visitorId, userId }).then(
      (data) => {
        if (cancelled) return;
        setEvents(data);
        setError(false);
        setUpdatedAt(Date.now());
      },
      () => {
        if (!cancelled) setError(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [eventName, visitorId, userId, tick]);

  useEffect(() => {
    if (!autoRefresh || paused) return;
    const interval = setInterval(refresh, refreshIntervalMs);
    return () => clearInterval(interval);
  }, [autoRefresh, paused, refreshIntervalMs, refresh]);

  // Ticks the "Updated N s ago" line.
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Space pauses, R refreshes, unless focus is in a control that owns those keys.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest(SHORTCUT_IGNORED)) return;
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        refresh();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [refresh]);

  const rows = events ?? [];
  const selected = rows.find((event) => event.id === selectedId) ?? null;

  return (
    <section role="tabpanel">
      <LiveLogToolbar
        eventName={eventName}
        onEventName={setEventName}
        live={autoRefresh && !paused}
        paused={paused}
        onTogglePause={() => setPaused((prev) => !prev)}
        onRefresh={refresh}
        count={rows.length}
        updatedSecondsAgo={updatedAt === null ? null : Math.max(0, Math.floor((now - updatedAt) / 1000))}
      />
      {error ? (
        <p className="muted" role="alert">
          {t.error}
        </p>
      ) : null}
      {events === null && !error ? (
        <SkeletonTable label={t.loading} columns={4} rows={6} />
      ) : (
        <ListDetailLayout
          detailTitle={selected ? getEventDisplayName(selected.eventName) : t.detailTitle}
          list={
            <section className="card">
              <LiveLogTable
                events={rows}
                now={now}
                openId={openId}
                onToggle={(id) => {
                  setOpenId((prev) => (prev === id ? null : id));
                  setSelectedId(null);
                }}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </section>
          }
          detail={selected ? <EventDetailPanel event={selected} /> : null}
          onCloseDetail={() => setSelectedId(null)}
        />
      )}
    </section>
  );
}
