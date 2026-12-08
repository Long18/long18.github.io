import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { XpPill } from '../../src/hud/xp-pill';
import { DURATIONS } from '../../src/motion/durations';
import { useXpStore } from '../../src/store/xp-store';

// The generated snapshot wins over the fixture when it exists, so labels come from whichever one loads.
const label = (key: string) => loadSnapshot('en').progression?.rules.find((rule) => rule.key === key)?.label;

const burst = (seq: number, xp: number, rule: string) =>
  act(() => useXpStore.setState((state) => ({ total: state.total + xp, last: { seq, xp, rule } })));

beforeEach(() => {
  vi.useFakeTimers();
  useXpStore.setState({ awards: [], total: 0, last: null });
});
afterEach(() => vi.useRealTimers());

describe('XpPill', () => {
  it('shows the total and names it for screen readers', () => {
    useXpStore.setState({ total: 30 });
    render(<XpPill locale="vi" />);
    expect(screen.getByRole('img', { name: 'Điểm kinh nghiệm của bạn: 30 XP' })).toBeInTheDocument();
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
});
