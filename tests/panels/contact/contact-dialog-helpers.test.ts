import { describe, expect, it, vi } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import {
  CONTACT_MUFFLE_EVENT,
  dispatchContactMuffle,
  profileLinkRows,
} from '../../../src/panels/contact/contact-dialog-helpers';

describe('contact dialog helpers', () => {
  it('extracts profile links with URLs', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    const rows = profileLinkRows(snapshot);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.url.length > 0)).toBe(true);
  });

  it('dispatches muffle CustomEvent with detail', () => {
    const target = new EventTarget();
    const handler = vi.fn();
    target.addEventListener(CONTACT_MUFFLE_EVENT, handler);
    dispatchContactMuffle(target, true);
    dispatchContactMuffle(target, false);
    expect(handler).toHaveBeenCalledTimes(2);
    expect((handler.mock.calls[0][0] as CustomEvent<boolean>).detail).toBe(true);
    expect((handler.mock.calls[1][0] as CustomEvent<boolean>).detail).toBe(false);
  });
});