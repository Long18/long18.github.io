import { describe, expect, it } from 'vitest';

import {
  nextPublishStateFromInvoke,
  publishErrorMessage,
} from '../../../src/admin/overview/publish-site';
import { adminText } from '../../../src/admin/admin-text';

describe('publish-site helpers', () => {
  it('maps 403 to owner-only copy', () => {
    expect(
      publishErrorMessage({ context: { status: 403 } }, adminText.overview.publishOwnerOnly),
    ).toBe(adminText.overview.publishOwnerOnly);
  });

  it('parses success with requestedAt', () => {
    expect(
      nextPublishStateFromInvoke(null, { requestedAt: '2026-11-22T10:00:00Z' }, ''),
    ).toEqual({ kind: 'done', requestedAt: '2026-11-22T10:00:00Z' });
  });

  it('parses missing requestedAt as error', () => {
    expect(nextPublishStateFromInvoke(null, {}, '')).toEqual({
      kind: 'error',
      message: 'Could not request a build.',
    });
  });
});