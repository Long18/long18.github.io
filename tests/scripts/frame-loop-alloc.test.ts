import { describe, expect, it } from 'vitest';

import { findFrameLoopAllocations } from '../../scripts/lib/frame-loop-alloc.mjs';

describe('findFrameLoopAllocations', () => {
  it('flags new and clone inside update, scrub, tick and useFrame bodies', () => {
    const source = [
      'const v = new Vector3();', // 1: setup, allowed
      'export const stage = {',
      '  update: (dt) => {',
      '    const p = new Vector3(dt, 0, 0);', // 4
      '  },',
      '  scrub(t: number): void {',
      '    mesh.position.copy(target.clone());', // 7
      '  },',
      '};',
      'class Rig { tick(t) { this.m = new THREE.Matrix4(); } }', // 10
      'useFrame((state, dt) => {',
      '  const c = new Color();', // 12
      '});',
    ].join('\n');

    expect(findFrameLoopAllocations(source)).toEqual([
      { line: 4, frame: 'update', text: 'new Vector3(' },
      { line: 7, frame: 'scrub', text: '.clone()' },
      { line: 10, frame: 'tick', text: 'new THREE.Matrix4(' },
      { line: 12, frame: 'useFrame', text: 'new Color(' },
    ]);
  });

  it('ignores calls, interface members and allocations outside frame bodies', () => {
    const source = [
      'interface WorldSet { update(t: number): void; }',
      'mixer.update(0);',
      'sets?.update(t, time);',
      'function enter() { return new Mesh(new PlaneGeometry(1, 1)); }',
      'const stage = { update: () => undefined };',
    ].join('\n');

    expect(findFrameLoopAllocations(source)).toEqual([]);
  });
});
