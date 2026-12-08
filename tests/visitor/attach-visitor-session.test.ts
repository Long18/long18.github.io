import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const track = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock('../../src/analytics/track', () => ({ trackEvent: track.trackEvent, onTrackEvent: () => () => {} }));

import { attachVisitorSession, PROFILE_REFRESH_MS } from '../../src/visitor/attach-visitor-session';
import { markSignInStarted } from '../../src/visitor/sign-in-mark';
import type { VisitorAuthApi, VisitorUser } from '../../src/visitor/visitor-auth-api';
import { useVisitorStore } from '../../src/store/visitor-store';
import { useXpStore } from '../../src/store/xp-store';

const USER: VisitorUser = { id: 'user-1', email: 'player@example.test', name: null, avatarUrl: null };

function fakeApi() {
  let listener: (user: VisitorUser | null) => void = () => {};
  const api: VisitorAuthApi = {
    onChange: vi.fn((cb) => {
      listener = cb;
      return vi.fn();
    }),
    readProfile: vi.fn(async () => ({ xp_total: 60, level: 1 })),
    sendLink: vi.fn(async () => undefined),
    oauth: vi.fn(async () => undefined),
    signOut: vi.fn(async () => undefined),
    readAwards: vi.fn(async () => []),
    deleteAccount: vi.fn(async () => undefined),
  };
  return { api, emit: (user: VisitorUser | null) => listener(user) };
}

const flush = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  track.trackEvent.mockClear();
  useVisitorStore.setState({ ready: false, user: null, profile: null });
  useXpStore.setState({ awards: [], total: 0, last: null });
});
afterEach(() => vi.useRealTimers());

describe('attachVisitorSession', () => {
  it('marks a guest once the session is known', async () => {
    const { api, emit } = fakeApi();
    const detach = attachVisitorSession(async () => api);
    await flush();
    emit(null);
    await flush();
    expect(useVisitorStore.getState()).toMatchObject({ ready: true, user: null, profile: null });
    detach();
  });

  it('reads the profile of a signed-in visitor', async () => {
    const { api, emit } = fakeApi();
    const detach = attachVisitorSession(async () => api);
    await flush();
    emit(USER);
    await flush();
    expect(api.readProfile).toHaveBeenCalledWith('user-1');
    expect(useVisitorStore.getState()).toMatchObject({ ready: true, user: USER, profile: { xp_total: 60, level: 1 } });
    expect(track.trackEvent).not.toHaveBeenCalled();
    detach();
  });

  it('reports a sign-in this device started, once', async () => {
    markSignInStarted();
    const { api, emit } = fakeApi();
    const detach = attachVisitorSession(async () => api);
    await flush();
    emit(USER);
    emit(USER);
    await flush();
    expect(track.trackEvent).toHaveBeenCalledTimes(1);
    expect(track.trackEvent).toHaveBeenCalledWith({ event_name: 'auth_signin_success', event_category: 'auth' });
    detach();
  });

  it('reads the profile again after an award, once the server has had time', async () => {
    const { api, emit } = fakeApi();
    const detach = attachVisitorSession(async () => api);
    await flush();
    emit(USER);
    await vi.advanceTimersByTimeAsync(PROFILE_REFRESH_MS);
    vi.mocked(api.readProfile).mockClear();
    useXpStore.setState({ last: { seq: 1, xp: 10, rule: 'gate_passed' } });
    await vi.advanceTimersByTimeAsync(PROFILE_REFRESH_MS - 1);
    expect(api.readProfile).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(api.readProfile).toHaveBeenCalledTimes(1);
    detach();
  });

  it('does nothing without a configured client', async () => {
    const detach = attachVisitorSession(async () => null);
    await flush();
    expect(useVisitorStore.getState().ready).toBe(true);
    expect(useVisitorStore.getState().user).toBeNull();
    detach();
  });
});
