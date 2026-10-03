import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { routePath } from '../routes';
import { PlainLayout } from '../plain-layout';

export type SignInPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const inputClass =
  'w-full min-h-[var(--hud-control)] rounded-[var(--radius-sm,0.375rem)] border border-[var(--hud-border)] bg-[var(--hud-bg)] px-3 py-2';

const pillClass =
  'inline-flex min-h-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)] bg-[var(--hud-bg)] px-4 py-2 text-sm font-medium';

const pillSolidClass = `${pillClass} border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-ink)]`;

export function SignInPage({ locale, snapshot }: SignInPageProps) {
  const mePath = routePath('me', locale);
  const backDefault = routePath('home', locale);

  return (
    <PlainLayout locale={locale} pageId="sign-in" snapshot={snapshot}>
      <div data-visitor-sign-in="" data-me-path={mePath} data-back-default={backDefault}>
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--hud-fg-muted)]">
          {t(locale, 'visitor.signIn.kicker')}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
          {t(locale, 'visitor.signIn.h1')}
        </h1>
        <p className="mt-4 max-w-prose text-[var(--hud-fg-muted)]">
          {t(locale, 'visitor.signIn.intro')}
        </p>
        <div className="mt-8 max-w-md rounded-[var(--radius-md,0.5rem)] border border-[var(--hud-border)] bg-[var(--hud-bg-elevated)] p-6">
          <OAuthProvidersShell locale={locale} />
          <form data-visitor-email="" className="mt-6 grid gap-3" noValidate>
            <label className="grid gap-1 text-sm font-medium" htmlFor="visitor-email">
              {t(locale, 'visitor.signIn.emailLabel')}
            </label>
            <input
              id="visitor-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={inputClass}
              placeholder={t(locale, 'visitor.signIn.emailPlaceholder')}
            />
            <button type="submit" className={pillClass}>
              {t(locale, 'visitor.signIn.emailSubmit')}
            </button>
            <p
              data-visitor-email-status=""
              className="min-h-[1.25rem] text-sm text-[var(--hud-fg-muted)]"
              role="status"
              aria-live="polite"
            />
          </form>
        </div>
        <p className="mt-6 max-w-prose text-sm text-[var(--hud-fg-muted)]">
          {t(locale, 'visitor.signIn.consentNote')}
        </p>
      </div>
    </PlainLayout>
  );
}

function OAuthProvidersShell({ locale }: { locale: Locale }) {
  return (
    <div data-visitor-oauth="" className="grid gap-3">
      <button type="button" data-provider="google" className={pillSolidClass} hidden>
        {t(locale, 'visitor.signIn.google')}
      </button>
      <button type="button" data-provider="github" className={pillClass} hidden>
        {t(locale, 'visitor.signIn.github')}
      </button>
      <p
        data-visitor-oauth-status=""
        className="min-h-[1.25rem] text-sm text-[var(--hud-fg-muted)]"
        role="status"
        aria-live="polite"
        hidden
      />
    </div>
  );
}