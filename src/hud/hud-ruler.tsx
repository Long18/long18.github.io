import { trackEvent } from '../analytics/track';
import { RULER_MARKS } from '../engine/core/segments';
import type { Locale } from '../i18n/messages';
import { stageLabel, translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { rulerProgress } from './hud-view';
import { useEffect, useRef, useCallback } from 'react';

type HudRulerProps = { locale: Locale };

const MARKS = [0, 0.2, 0.45, 0.7, 0.95];

export function HudRuler({ locale }: HudRulerProps) {
  const stageIndex = useExperienceStore((state) => state.snapshot.stageIndex);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  const send = useExperienceStore((state) => state.send);
  const progress = rulerProgress(stageIndex, localProgress, RULER_MARKS);

  const navRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const buttons = buttonsRef.current.filter(Boolean);
      if (buttons.length === 0) return;

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          buttons[(index + 1) % buttons.length]?.focus();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
          break;
        case 'Home':
          event.preventDefault();
          buttons[0]?.focus();
          break;
        case 'End':
          event.preventDefault();
          buttons[buttons.length - 1]?.focus();
          break;
        case 'Enter':
        case ' ':
          event.preventDefault();
          // Trigger click to activate jump
          buttons[index]?.click();
          break;
        default:
          return;
      }
    },
    []
  );

  // Manage data-nav attribute for hover/focus states
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const handleFocusIn = () => nav.setAttribute('data-nav', 'open');
    const handleFocusOut = () => nav.removeAttribute('data-nav');
    const handleMouseEnter = () => nav.setAttribute('data-nav', 'open');
    const handleMouseLeave = () => {
      // Only close if no button is focused
      if (!nav.querySelector(':focus')) {
        nav.removeAttribute('data-nav');
      }
    };

    nav.addEventListener('focusin', handleFocusIn);
    nav.addEventListener('focusout', handleFocusOut);
    nav.addEventListener('mouseenter', handleMouseEnter);
    nav.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      nav.removeEventListener('focusin', handleFocusIn);
      nav.removeEventListener('focusout', handleFocusOut);
      nav.removeEventListener('mouseenter', handleMouseEnter);
      nav.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      className="ruler"
      aria-label={translate(locale, 'hud.ruler.aria')}
      style={{ ['--ruler-ticks' as string]: 120, ['--ruler-progress' as string]: progress }}
    >
      <div className="ruler__track ink-label" aria-hidden="true">
        {MARKS.map((at, index) => (
          <span
            key={at}
            className="ruler__major"
            style={{ ['--at' as string]: at }}
            data-testid="ruler-track-mark"
          >
            {stageLabel(locale, index)}
          </span>
        ))}
      </div>
      <div className="ruler__indicator" aria-hidden="true" />
      <div className="ruler__nav" role="tablist" aria-label={translate(locale, 'hud.ruler.aria')}>
        {MARKS.map((at, index) => (
          <button
            ref={(el) => {
              buttonsRef.current[index] = el;
            }}
            key={at}
            className={`ruler__jump ${index === stageIndex ? 'ruler__jump--active' : ''}`}
            type="button"
            role="tab"
            aria-selected={index === stageIndex}
            aria-current={index === stageIndex ? 'step' : undefined}
            aria-controls={`ruler-panel-${index}`}
            id={`ruler-tab-${index}`}
            data-testid={`ruler-tab-${index}`}
            onClick={() => {
              const stageId = String(index + 1);
              trackEvent({ event_name: 'stage_jumped', event_category: 'experience', properties: { to_stage: stageId, source: 'ruler' } });
              send({ type: 'jumpTo', stageId });
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {stageLabel(locale, index)}
          </button>
        ))}
      </div>
    </nav>
  );
}