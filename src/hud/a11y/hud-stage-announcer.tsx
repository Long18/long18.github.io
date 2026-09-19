import { useEffect, useRef, useState } from 'react';

import type { Locale } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { announceOnStageChange } from './stage-announce';
import { activeStageTitle } from './stage-plain-route';

export type HudStageAnnouncerProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudStageAnnouncer({ store, locale }: HudStageAnnouncerProps) {
  const stageIndex = useSnapshot(store, (s) => s.stageIndex);
  const [message, setMessage] = useState('');
  const prevIndex = useRef<number | null>(null);

  useEffect(() => {
    if (prevIndex.current === null) {
      prevIndex.current = stageIndex;
      return;
    }
    if (prevIndex.current === stageIndex) {
      return;
    }
    const title = activeStageTitle(stageIndex, locale);
    setMessage(announceOnStageChange(locale, prevIndex.current, stageIndex, title));
    prevIndex.current = stageIndex;
  }, [locale, stageIndex]);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}