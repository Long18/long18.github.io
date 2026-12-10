import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { openShare, sharedFileUrl } from '../../src/plain/share/share-api';
import { SharePage } from '../../src/plain/share/share-page';

const TOKEN = 'AbCdEfGhIjKlMnOpQrStUvWx';
const ok = {
  status: 'ok',
  name: 'Shots',
  kind: 'folder',
  allow_download: false,
  expires_at: null,
  files: [{ name: 'a b.png', path: 'Day 2/', key: 'portfolio/assets/x/1.png', mime: 'image/png', size: 2048, width: 4, height: 3 }],
};

const reply = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body)));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[`/s/${TOKEN}`]}>
      <Routes>
        <Route path="/s/:token" element={<SharePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.head.querySelectorAll('meta[name="robots"]').forEach((m) => m.remove());
});

describe('share api', () => {
  it('posts the token and password and keeps only known answers', async () => {
    const fetcher = vi.fn(() => reply({ status: 'surprise' })) as unknown as typeof fetch;
    expect(await openShare(TOKEN, 'pw', fetcher)).toEqual({ status: 'error' });
    const [url, init] = (fetcher as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0]!;
    expect(url).toMatch(/\/functions\/v1\/media\/share$/);
    expect(JSON.parse(init.body as string)).toEqual({ token: TOKEN, password: 'pw' });
    expect(await openShare(TOKEN, null, (() => Promise.reject(new Error('offline'))) as typeof fetch)).toEqual({ status: 'error' });
  });

  it('builds public file addresses, with a download name when asked', () => {
    expect(sharedFileUrl('portfolio/a b/c#1.png')).toMatch(/\/storage\/v1\/object\/public\/media\/portfolio\/a%20b\/c%231\.png$/);
    expect(sharedFileUrl('k.png', 'my file.png')).toMatch(/k\.png\?download=my%20file\.png$/);
  });
});

describe('SharePage', () => {
  it('asks for the password, says when it is wrong, then shows the files without Download', async () => {
    const fetcher = vi
      .fn()
      .mockImplementationOnce(() => reply({ status: 'password' }))
      .mockImplementationOnce(() => reply({ status: 'wrong_password' }))
      .mockImplementationOnce(() => reply(ok));
    vi.stubGlobal('fetch', fetcher);
    renderPage();

    const field = await screen.findByLabelText('Password');
    await userEvent.type(field, 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That password is not right.');

    await userEvent.clear(screen.getByLabelText('Password'));
    await userEvent.type(screen.getByLabelText('Password'), 'right');
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('heading', { name: 'Shots' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'a b.png' })).toBeInTheDocument();
    expect(screen.getByText('Day 2/a b.png')).toBeInTheDocument();
    expect(screen.queryByText('Download')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('ends at a plain message for an expired link, with the loading backdrop hidden', async () => {
    const backdrop = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fp-backdrop' }));
    vi.stubGlobal('fetch', vi.fn(() => reply({ status: 'expired' })));
    renderPage();
    expect(backdrop.hidden).toBe(true);
    backdrop.remove();
    await waitFor(() => expect(screen.getByText('This link has expired.')).toBeInTheDocument());
    expect(screen.queryByLabelText('Password')).toBeNull();
  });
});
