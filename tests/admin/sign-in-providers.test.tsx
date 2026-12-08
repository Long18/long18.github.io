import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SignInPageView } from '../../src/admin/sign-in-page';

const props = {
  email: '',
  sent: false,
  errorMessage: null,
  isPending: false,
  onEmailChange: () => {},
  onSubmit: () => {},
};

describe('admin sign-in providers', () => {
  it("draws the same brand buttons as the public site: Google's four-colour G, GitHub's mark", () => {
    const onProvider = vi.fn();
    render(<SignInPageView {...props} onProvider={onProvider} />);
    const google = screen.getByRole('button', { name: /Continue with Google/ });
    expect(google).toHaveAttribute('data-provider', 'google');
    expect(google.querySelectorAll('svg path')).toHaveLength(4);
    expect(google).toBeDisabled();
    expect(google).toHaveTextContent('Coming soon');

    const github = screen.getByRole('button', { name: 'Continue with GitHub' });
    expect(github).toHaveAttribute('data-provider', 'github');
    fireEvent.click(github);
    expect(onProvider).toHaveBeenCalledWith('github');
  });
});
