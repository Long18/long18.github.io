import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SignInPageView } from '../../src/admin/sign-in-page';
import { adminText } from '../../src/admin/admin-text';

describe('SignInPage', () => {
  it('renders email label and submit button', () => {
    const html = renderToString(
      <SignInPageView
        email=""
        sent={false}
        errorMessage={null}
        isPending={false}
        onEmailChange={() => {}}
        onSubmit={(event) => event.preventDefault()}
      />,
    );

    expect(html).toContain(adminText.signInEmailLabel);
    expect(html).toContain(adminText.signInSubmit);
  });
});