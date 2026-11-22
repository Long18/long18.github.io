import { useEffect, useState } from 'react';

import { useExperienceStore } from '../store/experience-store';

/** Zero's XP pill: it appears when the page opens, then counts up to the level reached (0 to 100 over two seconds). */
export function HudXp({ delayMs = 5500 }: { delayMs?: number }) {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const [value, setValue] = useState(0);
  const running = phase === 'running' || phase === 'jumping';

  useEffect(() => {
    if (!running) return;
    const start = performance.now() + delayMs;
    let frame = 0;
    const tick = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - start) / 2000));
      setValue(Math.round(100 * (1 - (1 - u) ** 2)));
      if (u < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, delayMs]);

  if (!running) return null;
  return (
    <div className="hud-xp" aria-label={`${value} XP`}>
      <img className="hud-xp__star" src={`${import.meta.env.BASE_URL}assets/zero/ui/xp.webp`} width={16} height={16} alt="" />
      <span className="hud-xp__value">{value}</span>
      <span className="hud-xp__unit">XP</span>
    </div>
  );
}
