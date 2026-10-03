import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { visitorRingProgress } from './visitor-ring-progress';
import {
  toVisitorSnapshot,
  useVisitorState,
  type PortfolioVisitorDetail,
} from './visitor-state';
import { visitorProfilePath, visitorSignInPath } from './visitor-paths';

const pillShellClass =
  'inline-flex min-h-[var(--hud-control)] items-center gap-2 rounded-full border border-[var(--hud-border)] bg-[var(--hud-surface)] px-3 text-[length:var(--text-label)] font-[family-name:var(--font-label)] font-extrabold tracking-[var(--tracking-label)] text-[var(--hud-fg)] backdrop-blur-[var(--hud-blur)]';

export type VisitorPillVariant = 'hud' | 'plain';

export type VisitorLevelPillContentProps = {
  locale: Locale;
  state: PortfolioVisitorDetail | null;
  variant: VisitorPillVariant;
};

export function VisitorLevelPillContent({
  locale,
  state,
  variant,
}: VisitorLevelPillContentProps) {
  if (state === null) {
    if (variant === 'hud') {
      return null;
    }
    return (
      <a href={visitorSignInPath(locale)} className={pillShellClass}>
        {t(locale, 'xp.signIn')}
      </a>
    );
  }

  const progress = visitorRingProgress(state.xp, state.level, state.next);
  const aria = t(locale, 'xp.pill.aria')
    .replace('{level}', String(state.level))
    .replace('{xp}', String(state.xp));

  return (
    <a
      href={visitorProfilePath(locale)}
      className={`${pillShellClass} pl-1`}
      aria-label={aria}
    >
      <span
        className="grid h-9 w-9 place-items-center rounded-full"
        style={{
          background: `conic-gradient(var(--color-accent) ${progress}%, var(--hud-border) 0)`,
        }}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--color-ink)] text-[var(--color-paper)]">
          {state.level}
        </span>
      </span>
      {t(locale, 'xp.pill.total').replace('{xp}', String(state.xp))}
    </a>
  );
}

export type HudLevelPillProps = {
  locale: Locale;
};

export function HudLevelPill({ locale }: HudLevelPillProps) {
  const detail = useVisitorState();
  const state = toVisitorSnapshot(detail);
  return <VisitorLevelPillContent locale={locale} state={state} variant="hud" />;
}

export type PlainVisitorHeaderPillProps = {
  locale: Locale;
};

export function PlainVisitorHeaderPill({ locale }: PlainVisitorHeaderPillProps) {
  const detail = useVisitorState();
  const state = toVisitorSnapshot(detail);
  return (
    <VisitorLevelPillContent locale={locale} state={state} variant="plain" />
  );
}