import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { XpPill } from '../../src/hud/xp-pill';
import { DURATIONS } from '../../src/motion/durations';
import { levelFor } from '../../src/progression/level-for';
import { useVisitorStore } from '../../src/store/visitor-store';
import { useXpStore } from '../../src/store/xp-store';

// The generated snapshot wins over the fixture when it exists, so labels come from whichever one loads.
const label = (key: string) => loadSnapshot('en').progression?.rules.find((rule) => rule.key === key)?.label;

const burst = (seq: number, xp: number, rule: string) =>
  act(() => useXpStore.setState((state) => ({ total: state.total + xp, last: { seq, xp, rule } })));

beforeEach(() => {
  vi.useFakeTimers();
  useXpStore.setState({ awards: [], total: 0, last: null });
  useVisitorStore.setState({ ready: true, user: null, profile: null });
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe('XpPill', () => {
  it('shows the total and names it for screen readers', () => {
    useXpStore.setState({ total: 30 });
    render(<XpPill locale="vi" />);
    expect(screen.getByRole('button', { name: 'Điểm kinh nghiệm của bạn: 30 XP' })).toBeInTheDocument();
  });

  it('shows an award with its rule label, adds a burst into one line, then fades', () => {
    render(<XpPill locale="en" />);
    const toast = screen.getByRole('status');
    expect(toast).toHaveAttribute('data-shown', 'false');

    burst(1, 10, 'gate_passed');
    expect(toast).toHaveTextContent(`+10 XP · ${label('gate_passed')}`);
    expect(toast).toHaveAttribute('data-shown', 'true');

    burst(2, 10, 'project_opened');
    expect(toast).toHaveTextContent(`+20 XP · ${label('project_opened')}`);

    act(() => vi.advanceTimersByTime(DURATIONS.xpToast));
    expect(toast).toHaveAttribute('data-shown', 'false');
    expect(toast).toHaveTextContent(`+20 XP · ${label('project_opened')}`);

    burst(3, 10, 'gate_passed');
    expect(toast).toHaveTextContent(`+10 XP · ${label('gate_passed')}`);
  });

  it('does not replay an award made before it mounted', () => {
    useXpStore.setState({ total: 10, last: { seq: 4, xp: 10, rule: 'gate_passed' } });
    render(<XpPill locale="en" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-shown', 'false');
  });

  it('shows a signed-in visitor the account total and level title', () => {
    useXpStore.setState({ total: 40 });
    useVisitorStore.setState({ user: { id: 'u', email: 'p@example.test', name: null, avatarUrl: null }, profile: { xp_total: 260, level: 3 } });
    render(<XpPill locale="en" />);
    const pill = screen.getByRole('button', { name: 'Your experience points: 260 XP' });
    // The title is the level the total reaches, whichever snapshot loads (the fixture has two levels).
    const title = levelFor(loadSnapshot('en').progression?.levels ?? [], 260).current?.title;
    expect(title).toBeTruthy();
    expect(pill).toHaveTextContent(title!);
  });

  it('counts the device XP for a signed-in visitor the server has not awarded yet', () => {
    useXpStore.setState({ total: 40 });
    useVisitorStore.setState({ user: { id: 'u', email: 'p@example.test', name: null, avatarUrl: null }, profile: null });
    render(<XpPill locale="en" />);
    expect(screen.getByRole('button', { name: 'Your experience points: 40 XP' })).toBeInTheDocument();
  });

  it('asks a guest to sign in on the first award of a visit only', () => {
    render(<XpPill locale="en" />);
    burst(1, 10, 'gate_passed');
    expect(screen.getByRole('status')).toHaveTextContent('Sign in to keep your XP');
    act(() => vi.advanceTimersByTime(DURATIONS.xpToast));
    burst(2, 10, 'project_opened');
    expect(screen.getByRole('status')).not.toHaveTextContent('Sign in to keep your XP');
  });

  it('opens the XP sheet with the sign-in form for a guest', () => {
    render(<XpPill locale="en" />);
    act(() => screen.getByRole('button', { name: /Your experience points/ }).click());
    const sheet = screen.getByRole('dialog', { name: 'Your XP' });
    expect(sheet).toHaveTextContent('Ways to earn');
    expect(screen.getByRole('button', { name: 'Email me a sign-in link' })).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'Close' }).click());
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
