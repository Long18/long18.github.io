import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { contactFieldLabel } from '../panels/contact/contact-form-i18n';
import { CONTACT_FIELD_MAX } from '../panels/contact/contact-validate';
import type { ContactFormField } from '../panels/contact/contact-form-types';
import { PLAIN_CONTACT_FORM_ID } from './contact/enhance-contact-form';
import { PlainLayout } from './plain-layout';

export type ContactPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

const inputClass =
  'w-full min-h-[var(--hud-control)] rounded-[var(--radius-sm,0.375rem)] border border-[var(--hud-border)] bg-[var(--hud-bg)] px-3 py-2';

function fieldIds(formId: string, field: string) {
  return {
    input: `${formId}-${field}`,
    error: `${formId}-${field}-error`,
  };
}

export function ContactPage({ locale, snapshot }: ContactPageProps) {
  const { profile } = snapshot;
  const formId = PLAIN_CONTACT_FORM_ID;
  const mailto = `mailto:${profile.email}`;

  return (
    <PlainLayout locale={locale} pageId="contact" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.contact.h1')}
      </h1>
      <noscript>
        <p className="mt-6">
          <a href={mailto} className={linkClass}>
            {t(locale, 'contact.form.fallbackMailto')}
          </a>
        </p>
      </noscript>
      <form
        id={formId}
        data-contact-form=""
        className="contact-form mt-6 max-w-md"
        action={mailto}
        method="get"
        noValidate
      >
        <p className="mb-4 text-[var(--hud-fg-muted)]">{t(locale, 'contact.form.intro')}</p>
        <ContactStatusRegion />
        {(['name', 'email', 'subject', 'message'] as const satisfies readonly ContactFormField[]).map(
          (field) => {
          const { input } = fieldIds(formId, field);
          return (
            <label key={field} className="mb-4 grid gap-1">
              <span className="text-sm font-medium">{contactFieldLabel(locale, field)}</span>
              {field === 'message' ? (
                <textarea
                  id={input}
                  name={field}
                  className={`${inputClass} min-h-24 resize-y`}
                  rows={5}
                  required
                  maxLength={CONTACT_FIELD_MAX[field]}
                />
              ) : (
                <input
                  id={input}
                  name={field}
                  className={inputClass}
                  type={field === 'email' ? 'email' : 'text'}
                  required
                  maxLength={CONTACT_FIELD_MAX[field]}
                  autoComplete={
                    field === 'name' ? 'name' : field === 'email' ? 'email' : 'off'
                  }
                />
              )}
            </label>
          );
        },
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[var(--hud-control)] items-center rounded-full border border-[var(--hud-border)] bg-[var(--color-accent)] px-4 font-medium text-[var(--color-on-accent)]"
          >
            {t(locale, 'contact.form.send')}
          </button>
        </div>
      </form>
      <p className="mt-6">
        <span className="text-[var(--hud-fg-muted)]">
          {t(locale, 'plain.contact.email')}
          {': '}
        </span>
        <a href={mailto} className={linkClass}>
          {profile.email}
        </a>
      </p>
      <ul className="mt-6 space-y-2">
        {profile.links
          .filter((link): link is { label: string; url: string } =>
            Boolean(link.url),
          )
          .map((link) => (
            <li key={link.url}>
              <a href={link.url} className={linkClass}>
                {link.label}
              </a>
            </li>
          ))}
      </ul>
    </PlainLayout>
  );
}

function ContactStatusRegion() {
  return (
    <p
      className="sr-only"
      data-contact-status=""
      aria-live="polite"
      aria-atomic="true"
      role="status"
    >
    </p>
  );
}