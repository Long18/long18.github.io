import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AdminChrome } from '../../../src/admin/shell/admin-chrome';

vi.mock('../../../src/admin/shell/use-owner-profile', () => ({
  useOwnerProfile: () => ({ displayName: 'Owner', avatarUrl: null }),
}));

vi.mock('@refinedev/core', () => ({
  useLogout: () => ({ mutate: vi.fn(), isPending: false }),
}));

afterEach(() => {
  cleanup();
});

describe('admin chrome shell', () => {
  it('shows one section tab strip and the brand, with no sidebar nav', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <div className="admin-root">
          <AdminChrome />
        </div>
      </MemoryRouter>,
    );

    expect(screen.getByRole('navigation', { name: 'Admin section tabs' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'L Admin' })).toBeNull();
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});
