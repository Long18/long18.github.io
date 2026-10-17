import { CanvasTexture, Group, type MeshBasicMaterial, Texture } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createPropKit } from '../../../src/engine/world/actors/actor-props';

afterEach(() => vi.unstubAllGlobals());

describe('createPropKit', () => {
  it('disposes a coin texture on dispose', () => {
    const g = new Proxy({}, { get: () => () => {}, set: () => true });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => g }) });
    vi.stubGlobal('Path2D', class {});
    const dispose = vi.spyOn(Texture.prototype, 'dispose');
    const kit = createPropKit();
    const slot = kit.mount(new Group());
    kit.set(slot, { kind: 'coin', ref: 'React' });
    const map = (slot.coin.material as MeshBasicMaterial).map as Texture;
    expect(map).toBeInstanceOf(CanvasTexture);
    kit.dispose();
    expect(dispose.mock.contexts).toContain(map);
  });
});
