import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { HudPlainOffer } from '../../../src/hud/a11y/hud-plain-offer';
import { plainOfferKeyDismiss } from '../../../src/hud/a11y/plain-offer-key-dismiss';
import {
  readPlainOfferDismissed,
  writePlainOfferDismissed,
} from '../../../src/hud/a11y/plain-offer-storage';

describe('HudPlainOffer', () => {
  it('shows once before dismissal', () => {
    const storage = new Map<string, string>();
    const localStorageStub: Storage = {
      get length() {
        return storage.size;
      },
      clear() {
        storage.clear();
      },
      getItem(key: string) {
        return storage.get(key) ?? null;
      },
      key() {
        return null;
      },
      removeItem(key: string) {
        storage.delete(key);
      },
      setItem(key: string, value: string) {
        storage.set(key, value);
      },
    };
    vi.stubGlobal('localStorage', localStorageStub);

    const html = renderToString(<HudPlainOffer locale="en" />);
    expect(html).toContain('Prefer a simple page?');
    expect(html).toContain('/?plain');

    writePlainOfferDismissed();
    expect(readPlainOfferDismissed()).toBe(true);
    expect(renderToString(<HudPlainOffer locale="en" />)).toBe('');

    vi.unstubAllGlobals();
  });

  it('hides after Escape and survives a throwing localStorage', () => {
    const throwingStorage: Storage = {
      get length() {
        return 0;
      },
      clear() {},
      getItem() {
        throw new Error('blocked');
      },
      key() {
        return null;
      },
      removeItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    };
    vi.stubGlobal('localStorage', throwingStorage);

    expect(readPlainOfferDismissed()).toBe(false);
    expect(renderToString(<HudPlainOffer locale="en" />)).toContain('aside');

    const dismiss = vi.fn();
    const event = new Event('keydown', { cancelable: true }) as KeyboardEvent;
    Object.defineProperty(event, 'key', { value: 'Escape' });
    plainOfferKeyDismiss(event, dismiss);
    expect(event.defaultPrevented).toBe(true);
    expect(dismiss).toHaveBeenCalledOnce();

    writePlainOfferDismissed();
    vi.unstubAllGlobals();
  });
});