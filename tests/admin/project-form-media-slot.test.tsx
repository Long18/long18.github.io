import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ProjectFormMediaSlot } from '../../src/admin/projects/project-form-media-slot';

vi.mock('../../src/admin/media/media-read-dimensions', () => ({
  readImageDimensions: async () => ({ width: 1920, height: 1080 }),
  readVideoDimensions: async () => ({ width: 1920, height: 1080 }),
}));

describe('ProjectFormMediaSlot', () => {
  it('keeps a dropped file pending after the row updates', async () => {
    const onStateChange = vi.fn();
    const { container } = render(
      <ProjectFormMediaSlot
        projectId="p1"
        slot="hero"
        media={[]}
        label="Hero"
        onStateChange={onStateChange}
        compact
      />,
    );
    const file = new File(['x'], 'banner.jpg', { type: 'image/jpeg' });
    fireEvent.drop(container.querySelector('.drop')!, { dataTransfer: { files: [file] } });

    await waitFor(() => expect(onStateChange.mock.calls.at(-1)?.[1].row.width).toBe(1920));
    expect(onStateChange.mock.calls.at(-1)?.[1].pending.file?.file).toBe(file);
  });
});
