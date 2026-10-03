import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { routePath } from '../routes';
import { PlainLayout } from '../plain-layout';

export type MePageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const pillClass =
  'inline-flex min-h-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)] bg-[var(--hud-bg)] px-4 py-2 text-sm font-medium';

const dangerClass = `${pillClass} border-[var(--color-danger,#c44)] text-[var(--color-danger,#c44)]`;

export function MePage({ locale, snapshot }: MePageProps) {
  const signInPath = routePath('sign-in', locale);

  return (
    <PlainLayout locale={locale} pageId="me" snapshot={snapshot}>
      <ProfileRoot locale={locale} signInPath={signInPath} />
    </PlainLayout>
  );
}

function ProfileRoot({
  locale,
  signInPath,
}: {
  locale: Locale;
  signInPath: string;
}) {
  return (
    <div data-visitor-me="" data-locale={locale} data-sign-in-path={signInPath}>
      <section data-visitor-signed-out="">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
          {t(locale, 'visitor.me.signedOut.h1')}
        </h1>
        <p className="mt-4 max-w-prose text-[var(--hud-fg-muted)]">
          {t(locale, 'visitor.me.signedOut.intro')}
        </p>
        <p className="mt-6">
          <a
            href={`${signInPath}?back=${encodeURIComponent(routePath('me', locale))}`}
            className={`${pillClass} border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-ink)] no-underline`}
          >
            {t(locale, 'visitor.me.signedOut.cta')}
          </a>
        </p>
      </section>

      <section data-visitor-signed-in="" hidden>
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--hud-fg-muted)]">
          <span data-visitor-level-label="">LV 1</span>
          <span className="mx-2">·</span>
          <span data-visitor-title-xp="">Visitor · 0 XP</span>
        </p>
        <p
          className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold"
          data-visitor-name=""
        >
          {t(locale, 'visitor.me.placeholderName')}
        </p>
        <div
          className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-[var(--hud-border)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          data-visitor-progress=""
          aria-label={t(locale, 'visitor.me.progressAria')}
        >
          <span
            data-visitor-progress-bar=""
            className="block h-full bg-[var(--color-accent)]"
            style={{ width: '0%' }}
          />
        </div>
        <p className="mt-2 text-sm text-[var(--hud-fg-muted)]" data-visitor-next="" />
        <p
          data-visitor-no-consent=""
          className="mt-4 max-w-prose text-sm text-[var(--hud-fg-muted)]"
          hidden
        >
          {t(locale, 'visitor.me.noConsent')}
        </p>

        <MeAwardsSection locale={locale} />
        <MeRulesSection locale={locale} />

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" data-visitor-sign-out="" className={pillClass}>
            {t(locale, 'visitor.me.signOut')}
          </button>
          <button type="button" data-visitor-delete="" className={dangerClass}>
            {t(locale, 'visitor.me.delete')}
          </button>
        </div>
      </section>
    </div>
  );
}

function MeAwardsSection({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide">
          {t(locale, 'visitor.me.readHeading')}{' '}
          <span data-visitor-read-count="">0</span>
        </h2>
        <ul data-visitor-read="" className="mt-3 list-disc pl-5 text-sm" />
      </section>
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide">
          {t(locale, 'visitor.me.triedHeading')}{' '}
          <span data-visitor-tried-count="">0</span>
        </h2>
        <ul data-visitor-tried="" className="mt-3 list-disc pl-5 text-sm" />
      </section>
    </>
  );
}

function MeRulesSection({ locale }: { locale: Locale }) {
  return (
    <section className="mt-8">
      <h2 className="text-sm font-semibold uppercase tracking-wide">
        {t(locale, 'visitor.me.rulesHeading')}
      </h2>
      <ul data-visitor-rules="" className="mt-3 grid gap-2 text-sm" />
    </section>
  );
}