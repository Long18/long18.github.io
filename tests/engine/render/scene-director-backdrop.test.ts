import { Color, Scene } from 'three';
import { describe, expect, it } from 'vitest';

import { createBackdropCrossfade } from '../../../src/engine/render/scene-director-backdrop';
import type { StagePalette } from '../../../src/engine/stages/stage-context';

const palette = { ink: '#14140f', paper: '#f4f3ef' } as StagePalette;

describe('backdrop crossfade', () => {
  it('opens on the tone field without fading from black', () => {
    const scene = new Scene();
    createBackdropCrossfade().sync(scene, 'light', palette, 1 / 60, false);
    expect((scene.background as Color).getHexString()).toBe('f4f3ef');
  });

  it('fades between the paper and ink fields and keeps one colour object', () => {
    const scene = new Scene();
    const fade = createBackdropCrossfade();
    fade.sync(scene, 'light', palette, 1 / 60, false);
    const field = scene.background;
    fade.sync(scene, 'dark', palette, 0.05, false);
    expect((scene.background as Color).getHexString()).not.toBe('14140f');
    for (let i = 0; i < 120; i += 1) fade.sync(scene, 'dark', palette, 1 / 60, false);
    expect((scene.background as Color).getHexString()).toBe('14140f');
    expect(scene.background).toBe(field);
  });
});
