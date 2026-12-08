import { useEffect, useRef, useState } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { fill, translate, type Locale } from '../i18n/messages';
import { DURATIONS } from '../motion/durations';
import { useXpStore } from '../store/xp-store';

/** `+10 XP · Pass the gate` under the pill; awards that land while it shows add up into one line. */
export function XpToast({ locale }: { locale: Locale }) {
  const last = useXpStore((state) => state.last);
  const seen = useRef(useXpStore.getState().last?.seq ?? 0);
  const [toast, setToast] = useState<{ xp: number; rule: string; visible: boolean } | null>(null);

  useEffect(() => {
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    setToast((prev) => ({ xp: (prev?.visible ? prev.xp : 0) + last.xp, rule: last.rule, visible: true }));
    const timer = window.setTimeout(() => setToast((prev) => prev && { ...prev, visible: false }), DURATIONS.xpToast);
    return () => window.clearTimeout(timer);
  }, [last]);

  const label = toast
    ? (loadSnapshot(locale).progression?.rules.find((rule) => rule.key === toast.rule)?.label ?? toast.rule)
    : '';
  // The live region stays in the DOM, and its text stays while it fades, so screen readers hear each award once.
  return (
    <p className="hud-xp-toast" role="status" data-shown={toast?.visible ? 'true' : 'false'}>
      {toast ? fill(translate(locale, 'hud.xp.toast'), { xp: String(toast.xp), rule: label }) : ''}
    </p>
  );
}
