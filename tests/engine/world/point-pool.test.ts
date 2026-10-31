import { Texture } from 'three';
import { describe, expect, it } from 'vitest';

import { createPointPool } from '../../../src/engine/world/effects/point-pool';

const make = (max = 4, fade: 'out' | 'twinkle' = 'out') =>
  createPointPool({ max, size: 1, texture: new Texture(), gravity: 10, fade });
const pos = (p: ReturnType<typeof make>) => p.points.geometry.attributes.position!.array as Float32Array;
const col = (p: ReturnType<typeof make>) => p.points.geometry.attributes.color!.array as Float32Array;

describe('createPointPool', () => {
  it('parks every slot until something is emitted', () => {
    const p = make();
    expect(Array.from(pos(p)).filter((_v, i) => i % 3 === 1).every((y) => y < -50)).toBe(true);
  });
  it('moves a particle under gravity and fades it out, then parks it after its life', () => {
    const p = make();
    p.emit(0, 1, 0, 2, 0, 0, 1, 1, 0, 0);
    p.step(0.5);
    expect(pos(p)[0]).toBeCloseTo(1);
    expect(pos(p)[1]).toBeLessThan(1);
    expect(col(p)[3]).toBeCloseTo(0.75);
    p.step(0.6);
    expect(pos(p)[1]).toBeLessThan(-50);
    expect(col(p)[3]).toBe(0);
  });
  it('twinkles: transparent at birth and death, brightest in the middle', () => {
    const p = make(2, 'twinkle');
    p.emit(0, 0, 0, 0, 0, 0, 1, 1, 1, 1);
    p.step(0.5);
    expect(col(p)[3]).toBeCloseTo(1);
    p.step(0.49);
    expect(col(p)[3]).toBeLessThan(0.1);
  });
  it('recycles the oldest slot when full and keeps one fixed geometry', () => {
    const p = make(2);
    const geometry = p.points.geometry;
    for (let i = 0; i < 5; i += 1) p.emit(i, 0, 0, 0, 0, 0, 1, 1, 1, 1);
    expect(p.points.geometry).toBe(geometry);
    expect(pos(p)[0]).toBe(4);
    expect(pos(p)[3]).toBe(3);
    p.clear();
    expect(col(p)[3]).toBe(0);
  });
});
