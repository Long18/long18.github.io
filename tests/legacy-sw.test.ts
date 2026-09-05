/* eslint-disable @typescript-eslint/ban-ts-comment -- node builtins lack @types/node in scaffold */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const SW_PATH = path.join(process.cwd(), 'public', 'sw.js');

function runServiceWorker() {
  const listeners: Record<string, Array<(event: unknown) => void>> = {};
  const skipWaiting = vi.fn();
  const unregister = vi.fn(() => Promise.resolve(true));
  const cacheDelete = vi.fn(() => Promise.resolve(true));
  const navigate = vi.fn(() => Promise.resolve());

  const cacheNames = ['static-v2.1.0', 'dynamic-v2.1.0'];
  const caches = {
    keys: vi.fn(() => Promise.resolve([...cacheNames])),
    delete: cacheDelete,
  };

  const clientList = [{ url: 'https://long18.github.io/', navigate }];
  const clients = {
    matchAll: vi.fn(() => Promise.resolve(clientList)),
  };

  const self = {
    addEventListener: (type: string, handler: (event: unknown) => void) => {
      if (!listeners[type]) listeners[type] = [];
      listeners[type].push(handler);
    },
    skipWaiting,
    registration: { unregister },
    clients,
  };

  const context: vm.Context = {
    self,
    caches,
    clients,
    console,
  };
  context.globalThis = context;

  const source = readFileSync(SW_PATH, 'utf8');
  vm.runInNewContext(source, context, { filename: SW_PATH });

  return {
    listeners,
    skipWaiting,
    unregister,
    cacheDelete,
    navigate,
    caches,
    clients,
  };
}

function dispatch(
  listeners: Record<string, Array<(event: unknown) => void>>,
  type: string,
) {
  const waitUntilPromises: Promise<unknown>[] = [];
  const handlers = listeners[type] ?? [];
  for (const handler of handlers) {
    handler({
      waitUntil: (promise: Promise<unknown>) => {
        waitUntilPromises.push(promise);
      },
    });
  }
  return Promise.all(waitUntilPromises);
}

describe('legacy sw.js kill switch', () => {
  it('skips waiting, deletes caches, unregisters, and does not handle fetch', async () => {
    const { listeners, skipWaiting, unregister, cacheDelete, navigate, caches } =
      runServiceWorker();

    expect(listeners.fetch).toBeUndefined();

    await dispatch(listeners, 'install');
    expect(skipWaiting).toHaveBeenCalledOnce();

    await dispatch(listeners, 'activate');
    expect(caches.keys).toHaveBeenCalled();
    expect(cacheDelete).toHaveBeenCalledTimes(2);
    expect(cacheDelete).toHaveBeenCalledWith('static-v2.1.0');
    expect(cacheDelete).toHaveBeenCalledWith('dynamic-v2.1.0');
    expect(unregister).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('https://long18.github.io/');
  });
});