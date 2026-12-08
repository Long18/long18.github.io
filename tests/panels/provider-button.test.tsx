import { readFileSync } from 'fs';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ visitorOAuthProviders: () => ['google', 'github'] }));
vi.mock('../../src/visitor/visitor-auth-flags', () => flags);
const actions = vi.hoisted(() => ({ sendSignInLink: vi.fn(), signInWithProvider: vi.fn(async () => undefined) }));
vi.mock('../../src/visitor/visitor-actions', () => actions);

import { ProviderButton } from '../../src/panels/visitor/provider-button';
import { SignInForm } from '../../src/panels/visitor/sign-in-form';

describe('ProviderButton', () => {
  it("draws Google's four-colour G on the light theme, named by its text only", () => {
    render(<ProviderButton provider="google" label="Tiếp tục với Google" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: 'Tiếp tục với Google' });
    expect(button).toHaveAttribute('data-provider', 'google');
    const logo = button.querySelector('svg');
    expect(logo).toHaveAttribute('aria-hidden', 'true');
    const parts = [...logo!.querySelectorAll('path')].map((path) => path.getAttribute('class'));
    expect(parts).toEqual(['red', 'blue', 'yellow', 'green'].map((colour) => `provider-button__g-${colour}`));
    const tokens = readFileSync('src/styles/tokens.css', 'utf8');
    for (const hex of ['#ea4335', '#4285f4', '#fbbc05', '#34a853']) expect(tokens).toContain(hex);
  });

  it("draws GitHub's mark in one colour", () => {
    render(<ProviderButton provider="github" label="Continue with GitHub" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: 'Continue with GitHub' });
    expect(button.querySelectorAll('svg path')).toHaveLength(1);
    expect(button.querySelector('svg path')).toHaveAttribute('fill', 'currentColor');
  });
});

describe('SignInForm providers', () => {
  it('shows each enabled provider with its own button and starts that sign-in', () => {
    render(<SignInForm locale="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(actions.signInWithProvider).toHaveBeenCalledWith(expect.any(Function), 'google', expect.any(Object));
    expect(screen.getByRole('button', { name: 'Continue with GitHub' })).toHaveAttribute('data-provider', 'github');
  });
});
