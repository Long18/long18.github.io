import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ readAwards: vi.fn() }));
vi.mock('../../src/visitor/visitor-auth-api', () => ({
  loadVisitorAuth: async () => ({ readAwards: auth.readAwards }),
}));
const actions = vi.hoisted(() => ({ deleteVisitorAccount: vi.fn(async () => undefined), signOutVisitor: vi.fn() }));
vi.mock('../../src/visitor/visitor-actions', () => actions);

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { MePage } from '../../src/plain/me-page';
import { listPages, matchPlainPage } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';
import { sitemapXmlForPages } from '../../src/plain/seo/sitemap-xml';
import { useVisitorStore } from '../../src/store/visitor-store';

const snapshot = buildSnapshot(snapshotFixture, 'en');
// The generated snapshot wins over the fixture when it exists, so labels come from whichever one loads.
const label = (key: string) => loadSnapshot('en').progression?.rules.find((rule) => rule.key === key)?.label ?? '';
const USER = { id: 'user-1', email: 'player@example.test', name: 'Ada Lovelace', avatarUrl: 'https://lh3.googleusercontent.com/a/x' };
const replace = vi.fn();

beforeEach(() => {
  replace.mockClear();
  vi.stubGlobal('location', { ...window.location, replace });
  auth.readAwards.mockReset().mockResolvedValue([
    { rule_key: 'gate_passed', subject_key: 'once', xp: 10, awarded_at: '2026-12-01T09:00:00Z' },
    { rule_key: 'project_opened', subject_key: 'jewel-sort', xp: 20, awarded_at: '2026-12-02T09:00:00Z' },
  ]);
  actions.deleteVisitorAccount.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

function renderMe(locale: 'en' | 'vi' = 'en') {
  const page = matchPlainPage(locale === 'vi' ? '/vi/me/' : '/me/', snapshot)!;
  return render(<MePage page={page} snapshot={buildSnapshot(snapshotFixture, locale)} />);
}

describe('/me/', () => {
  it('is a page in both languages, kept out of search and the sitemap', () => {
    const page = matchPlainPage('/vi/me/', snapshot);
    expect(page).toMatchObject({ routeId: 'me', locale: 'vi' });
    const rendered = renderPage(matchPlainPage('/me/', snapshot)!, snapshot);
    expect(rendered.robots).toBe('noindex');
    expect(rendered.title).toBe('Your progress · Long');
    expect(sitemapXmlForPages(listPages(snapshot), 'https://site.test', () => '/')).not.toContain('/me/');
  });

  it('sends a guest to the sign-in page once the session is known', () => {
    useVisitorStore.setState({ ready: false, user: null, profile: null });
    renderMe('vi');
    expect(replace).not.toHaveBeenCalled();
    act(() => useVisitorStore.setState({ ready: true }));
    expect(replace).toHaveBeenCalledWith('/vi/sign-in/');
  });

  it('shows the account level and its quest log, newest first, with the rules it earned ticked', async () => {
    useVisitorStore.setState({ ready: true, user: USER, profile: { xp_total: 30, level: 1 } });
    renderMe();
    const log = await screen.findByRole('list', { name: 'Quest log' });
    const rows = log.querySelectorAll('li');
    expect(rows[0]).toHaveTextContent(`${label('project_opened')} · jewel-sort`);
    expect(rows[0]).toHaveTextContent('+20 XP');
    expect(rows[1]).toHaveTextContent(label('gate_passed'));
    expect(rows[1]).not.toHaveTextContent('once');
    expect(auth.readAwards).toHaveBeenCalledWith('user-1');
    expect(document.querySelector('.ways__rule[data-earned="true"]')).toHaveTextContent(label('gate_passed'));
    expect(screen.getByText('Signed in as player@example.test')).toBeInTheDocument();
  });

  it('shows the name and picture the sign-in provider shared', () => {
    useVisitorStore.setState({ ready: true, user: USER, profile: null });
    const { container } = renderMe();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(container.querySelector('.sign-in__avatar img')).toHaveAttribute('src', USER.avatarUrl);
  });

  it('deletes the account only after a second, explicit choice, then says so instead of redirecting', async () => {
    useVisitorStore.setState({ ready: true, user: USER, profile: null });
    renderMe();
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    expect(actions.deleteVisitorAccount).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Keep my account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete for good' })));
    expect(actions.deleteVisitorAccount).toHaveBeenCalledTimes(1);
    act(() => useVisitorStore.setState({ user: null, profile: null }));
    expect(screen.getByText(/Your account is deleted/)).toHaveAttribute('role', 'status');
    expect(replace).not.toHaveBeenCalled();
  });

  it('keeps the account and says so when deletion fails', async () => {
    actions.deleteVisitorAccount.mockRejectedValueOnce(new Error('owner_cannot_delete'));
    useVisitorStore.setState({ ready: true, user: USER, profile: null });
    renderMe();
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Delete for good' })));
    expect(screen.getByRole('alert')).toHaveTextContent('was not deleted');
  });
});
