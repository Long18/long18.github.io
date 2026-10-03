import { describe, expect, it, vi } from 'vitest';

const contact = vi.hoisted(() => vi.fn());
const project = vi.hoisted(() => vi.fn());
vi.mock('../../src/plain/contact/enhance-contact-form', () => ({ enhanceContactForm: contact }));
vi.mock('../../src/plain/project/enhance/enhance-project-page', () => ({
  enhanceProjectPage: project,
}));

import { enhancePlainPage } from '../../src/plain/enhance-plain-page';

function fakeDoc(lang: string, form: { action: string } | null, projectPage: object | null) {
  return {
    documentElement: { lang },
    querySelector: (selector: string) => {
      if (selector.startsWith('form')) {
        return form && { getAttribute: () => form.action };
      }
      if (selector.includes('visitor')) {
        return null;
      }
      return projectPage;
    },
  } as unknown as Document;
}

describe('enhancePlainPage', () => {
  it('enhances the contact form with the page locale and the inbox from its mailto action', () => {
    const doc = fakeDoc('vi', { action: 'mailto:me@example.com' }, null);
    enhancePlainPage(doc);
    expect(contact).toHaveBeenCalledWith(doc, { locale: 'vi', inbox: 'me@example.com' });
    expect(project).not.toHaveBeenCalled();
  });

  it('enhances a project page only when one is present', () => {
    const page = {};
    enhancePlainPage(fakeDoc('en', null, page));
    expect(project).toHaveBeenCalledWith(page);
  });
});
