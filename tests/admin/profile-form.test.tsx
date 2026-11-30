import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProfileFormView } from '../../src/admin/about/profile-form-view';
import { profileRowSchema } from '../../src/content/schema';
import { snapshotFixture } from '../../src/content/snapshot/fixture';

const draft = profileRowSchema.parse(snapshotFixture.profile[0]);
const render = (row = draft) =>
  renderToStaticMarkup(
    <ProfileFormView draft={row} errors={{}} onField={() => {}} onSave={() => {}} onDiscard={() => {}} />,
  );

describe('admin profile form', () => {
  it('edits the phone and the birthday', () => {
    const html = render();
    expect(html).toMatch(/<input class="input" id="profile-phone" type="tel" value="\+84 918 399 443"/);
    expect(html).toMatch(/<input class="input" id="profile-birthday" type="date" value="2000-06-18"/);
  });

  it('shows empty inputs for a row without them', () => {
    const html = render({ ...draft, phone: null, birthday: undefined });
    expect(html).toContain('id="profile-phone" type="tel" value=""');
    expect(html).toContain('id="profile-birthday" type="date" value=""');
  });
});
