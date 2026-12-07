import { getEventDisplayName } from '../enhanced-data';

import { LIVE_LOG_FILTER_EVENTS, liveLogText as t } from './live-log-text';

type LiveLogToolbarProps = {
  eventName: string;
  onEventName: (next: string) => void;
  live: boolean;
  paused: boolean;
  onTogglePause: () => void;
  onRefresh: () => void;
  count: number;
  updatedSecondsAgo: number | null;
};

export function LiveLogToolbar(props: LiveLogToolbarProps) {
  const { eventName, onEventName, live, paused, onTogglePause, onRefresh, count, updatedSecondsAgo } = props;
  return (
    <div className="panel-toolbar">
      <div className="toolbar">
        <label className="inline-field">
          {t.eventFilter}
          <select className="select" value={eventName} onChange={(e) => onEventName(e.target.value)}>
            <option value="">{t.allEvents}</option>
            {LIVE_LOG_FILTER_EVENTS.map((name) => (
              <option key={name} value={name}>
                {getEventDisplayName(name)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--sm" aria-pressed={paused} onClick={onTogglePause}>
          {paused ? t.resume : t.pause}
        </button>
        <button type="button" className="btn btn--sm" onClick={onRefresh}>
          {t.refresh}
        </button>
      </div>
      <p className="muted live-log__status" aria-live="polite">
        <span className={live ? 'badge badge--live' : 'badge'}>{live ? t.live : t.paused}</span>
        {t.count(count)}
        {updatedSecondsAgo === null ? null : ` · ${t.updated(updatedSecondsAgo)}`}
      </p>
    </div>
  );
}
