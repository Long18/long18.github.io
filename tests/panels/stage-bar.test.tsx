import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

const mode = vi.hoisted(() => ({ set: vi.fn(), current: 'cards' as 'cards' | 'map' }));
vi.mock('@long18/stages/explore/explore-mode', () => ({ setExploreMode: mode.set }));
vi.mock('@long18/stages/explore/use-explore-mode', () => ({ useExploreMode: () => mode.current }));

import { ExploreViewSwitch } from '../../src/panels/explore-view-switch';
import { ProjectsLink } from '../../src/panels/projects-link';

describe('ProjectsLink', () => {
  it('is one link to the project list, with its tracking id and a decorative arrow', () => {
    render(
      <MemoryRouter>
        <ProjectsLink locale="vi" label="Xem tất cả project" trackId="explore-list" />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'Xem tất cả project' });
    expect(link).toHaveAttribute('href', '/vi/projects/');
    expect(link).toHaveAttribute('data-track-id', 'explore-list');
    expect(link.querySelector('[aria-hidden="true"]')).toHaveTextContent('→');
  });
});

describe('ExploreViewSwitch', () => {
  it('shows both views, marks the one on screen, and switches to the other', () => {
    mode.current = 'cards';
    render(<ExploreViewSwitch locale="en" />);
    expect(screen.getByRole('group', { name: 'View' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cards' })).toHaveAttribute('aria-pressed', 'true');
    const map = screen.getByRole('button', { name: 'Map' });
    expect(map).toHaveAttribute('aria-pressed', 'false');
    expect(map).toHaveAttribute('data-track-layout', 'map');
    fireEvent.click(map);
    expect(mode.set).toHaveBeenCalledWith('map');
  });
});
