import type { Locale } from '../i18n';
import { enhanceContactForm } from './contact/enhance-contact-form';
import { enhanceProjectPage } from './project/enhance/enhance-project-page';
import { enhanceVisitorPages } from './visitor/enhance-visitor-pages';

/** Adds the optional behaviour of a pre-rendered plain page; each page stays complete without it. */
export function enhancePlainPage(doc: Document): void {
  const locale: Locale = doc.documentElement.lang === 'vi' ? 'vi' : 'en';

  const contactForm = doc.querySelector<HTMLFormElement>('form[data-contact-form]');
  if (contactForm) {
    const inbox = contactForm.getAttribute('action')?.replace(/^mailto:/, '') ?? '';
    enhanceContactForm(doc, { locale, inbox });
  }

  const projectPage = doc.querySelector('.project-page');
  if (projectPage) {
    enhanceProjectPage(projectPage);
  }

  const visitorRoot =
    doc.querySelector('[data-visitor-sign-in]') ??
    doc.querySelector('[data-visitor-me]');
  if (visitorRoot) {
    void enhanceVisitorPages(doc, { locale });
  }
}
