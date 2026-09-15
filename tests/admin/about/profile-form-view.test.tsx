import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProfileFormView } from '../../../src/admin/about/profile-form-view';
import { aboutText } from '../../../src/admin/about/about-text';
import { adminText } from '../../../src/admin/admin-text';

const profile = {
  id: 'main',
  display_name: 'Long',
  full_name: 'William',
  role: { en: 'Dev' },
  location: { en: 'VN' },
  statement: { en: 'Hi' },
  email: 'a@b.c',
  links: [],
  avatar_path: null,
  resume_path: null,
  resume_url: null,
};

describe('ProfileFormView', () => {
  it('shows labels and VI missing on role', () => {
    const html = renderToString(
      <ProfileFormView
        draft={profile}
        errors={{}}
        onField={() => {}}
        onSave={() => {}}
        onDiscard={() => {}}
      />,
    );
    expect(html).toContain(aboutText.email);
    expect(html).toContain(adminText.kit.viMissing);
  });
});