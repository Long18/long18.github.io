import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/analytics/journey-tracking/manager', () => ({ journeyTracking: { trackEvent: vi.fn(), pageView: vi.fn() } }));
vi.mock('../../src/analytics/anonymous-telemetry/manager', () => ({ anonymousTelemetry: { trackEvent: vi.fn(), pageView: vi.fn() } }));

import { clearConsentState, resetConsentCacheForTests, writeConsentState } from '../../src/analytics/consent-gate';
import { trackEvent } from '../../src/analytics/track';
import { attachGuestXp } from '../../src/app/attach-guest-xp';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { useXpStore } from '../../src/store/xp-store';

const progression = buildSnapshot(snapshotFixture, 'en').progression;
const KEY = 'portfolio.xp:v1';
const consent = (experience: boolean) => writeConsentState({ preferences: false, experience, marketing: false });
const passGate = () => trackEvent({ event_name: 'gate_passed', event_category: 'experience', properties: { stage: 'player' } });

let detach = () => {};

beforeEach(() => {
  localStorage.clear();
  clearConsentState();
  resetConsentCacheForTests();
  useXpStore.setState({ awards: [], total: 0, last: null });
});

afterEach(() => detach());

describe('attachGuestXp', () => {
  it('counts XP in memory without Experience consent', () => {
    detach = attachGuestXp(progression);
    passGate();
    expect(useXpStore.getState().total).toBe(10);
    expect(useXpStore.getState().last).toEqual({ seq: 1, xp: 10, rule: 'gate_passed' });
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('keeps XP on the device under Experience consent and reads it back', () => {
    consent(true);
    detach = attachGuestXp(progression);
    passGate();
    detach();
    useXpStore.setState({ awards: [], total: 0, last: null });
    detach = attachGuestXp(progression);
    expect(useXpStore.getState().total).toBe(10);
    passGate();
    expect(useXpStore.getState().total).toBe(10);
  });

  it('forgets the kept XP when consent is withdrawn', () => {
    consent(true);
    detach = attachGuestXp(progression);
    passGate();
    expect(localStorage.getItem(KEY)).not.toBeNull();
    consent(false);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(useXpStore.getState().total).toBe(10);
  });

  it('ignores a damaged stored value', () => {
    consent(true);
    localStorage.setItem(KEY, '{"not":"a list"');
    detach = attachGuestXp(progression);
    expect(useXpStore.getState().total).toBe(0);
  });

  it('does nothing without progression data', () => {
    detach = attachGuestXp(null);
    passGate();
    expect(useXpStore.getState().total).toBe(0);
  });
});
