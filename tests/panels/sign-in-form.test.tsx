import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const actions = vi.hoisted(() => ({ sendSignInLink: vi.fn(async () => undefined), signInWithProvider: vi.fn() }));
vi.mock('../../src/visitor/visitor-actions', () => actions);

import { clearConsentState, resetConsentCacheForTests, writeConsentState } from '../../src/analytics/consent-gate';
import { SignInForm } from '../../src/panels/visitor/sign-in-form';

beforeEach(() => {
  localStorage.clear();
  clearConsentState();
  resetConsentCacheForTests();
  actions.sendSignInLink.mockClear();
});

describe('SignInForm', () => {
  it('asks before keeping XP, with the box unticked', () => {
    render(<SignInForm locale="en" />);
    expect(screen.getByRole('checkbox', { name: /Keep my XP/ })).not.toBeChecked();
  });

  it('says XP is kept instead of asking once Experience tracking is accepted', () => {
    writeConsentState({ preferences: false, experience: true, marketing: false });
    render(<SignInForm locale="en" />);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByText(/recorded with your account/)).toBeInTheDocument();
  });

  it('sends the link with the visitor choice and says where it went', async () => {
    render(<SignInForm locale="vi" />);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'player@example.test' } });
    await act(async () => fireEvent.submit(screen.getByRole('button', { name: 'Gửi link đăng nhập qua email' })));
    expect(actions.sendSignInLink).toHaveBeenCalledWith(expect.any(Function), 'player@example.test', {
      keepXp: true,
      redirectTo: expect.any(String),
    });
    expect(screen.getByRole('status')).toHaveTextContent('Mở hộp thư player@example.test');
  });

  it('says when the link could not be sent', async () => {
    actions.sendSignInLink.mockRejectedValueOnce(new Error('rate limited'));
    render(<SignInForm locale="en" />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'player@example.test' } });
    await act(async () => fireEvent.submit(screen.getByRole('button', { name: 'Email me a sign-in link' })));
    expect(screen.getByRole('status')).toHaveTextContent('Sign-in did not start');
  });

  it('sends the link back to the page it is told to', async () => {
    render(<SignInForm locale="en" redirectTo="/me/" />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'player@example.test' } });
    await act(async () => fireEvent.submit(screen.getByRole('button', { name: 'Email me a sign-in link' })));
    expect(actions.sendSignInLink).toHaveBeenCalledWith(expect.any(Function), 'player@example.test', {
      keepXp: false,
      redirectTo: `${window.location.origin}/me/`,
    });
  });
});
