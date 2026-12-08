import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PersonAvatar } from '../../src/panels/visitor/person-avatar';

describe('PersonAvatar', () => {
  it('shows the picture without sending the page as referrer', () => {
    const { container } = render(<PersonAvatar name="Ada" url="https://lh3.googleusercontent.com/a/x" className="avatar" />);
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('src', 'https://lh3.googleusercontent.com/a/x');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
    expect(img).toHaveAttribute('alt', '');
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('falls back to the first letter when there is no picture or it fails to load', () => {
    const { container, rerender } = render(<PersonAvatar name="ada" url={null} className="avatar" />);
    expect(container.firstChild).toHaveTextContent('A');
    rerender(<PersonAvatar name="ada" url="https://avatars.githubusercontent.com/u/1" className="avatar" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.firstChild).toHaveTextContent('A');
  });
});
