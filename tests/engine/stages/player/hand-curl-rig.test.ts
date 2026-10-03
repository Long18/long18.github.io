/* eslint-disable @typescript-eslint/ban-ts-comment -- read meshopt GLB from public/ */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Bone, Group, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { loadModel } from '../../../../src/engine/assets/model-loader';
import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import {
  buildHandCurlRig,
  CURL_JOINT_ANGLES,
  GATE_INDEX_ANGLES,
} from '../../../../src/engine/stages/player/subjects/hand-curl-rig';
import {
  GATE_SLEEVE_LENGTH_SHARE,
  PLAYER_SLEEVE_LENGTH_SHARE,
  sleeveLengthForHand,
} from '../../../../src/engine/stages/player/subjects/hand-sleeve-mesh';

describe('hand curl rig Port numbers', () => {
  it('exports gate index and shared curl joint angles from Port hand.js', () => {
    expect(GATE_INDEX_ANGLES).toEqual([0.08, 0.06]);
    expect(CURL_JOINT_ANGLES).toEqual([1.45, 1.6, 0.9]);
  });

  it('sleeve length is four hand lengths on gate and six on player', () => {
    const handSize = 0.11;
    expect(sleeveLengthForHand(handSize, GATE_SLEEVE_LENGTH_SHARE)).toBeCloseTo(handSize * 4, 8);
    expect(sleeveLengthForHand(handSize, PLAYER_SLEEVE_LENGTH_SHARE)).toBeCloseTo(handSize * 6, 8);
    expect(PLAYER_SLEEVE_LENGTH_SHARE).toBe(6);
    expect(GATE_SLEEVE_LENGTH_SHARE).toBe(4);
  });
});

async function loadHandScene(): Promise<Group> {
  if (typeof globalThis.self === 'undefined') {
    Object.defineProperty(globalThis, 'self', { value: globalThis });
  }
  const loading = createLoadingState();
  const file = readFileSync(join(process.cwd(), 'public/models/godot-xr-hand.glb'));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  return loadModel(
    'hand',
    { loading, group: 'critical' },
    { loadBuffer: async () => buffer },
  );
}

function boneAngleFromRest(
  model: Group,
  finger: string,
  segment: string,
  rest: Map<string, number>,
): number {
  const name = `${finger}_${segment}_R`;
  const joint = model.getObjectByName(name) as Bone | null;
  if (!joint) return 0;
  const base = rest.get(name) ?? 0;
  const q = joint.quaternion;
  const angle = 2 * Math.acos(Math.min(1, Math.abs(q.w)));
  return angle - base;
}

describe('hand curl rig on godot-xr-hand', () => {
  it('gate handLength is the wrist–index tip distance after bends', async () => {
    const model = await loadHandScene();
    const rig = buildHandCurlRig(model, 'gate');
    expect(rig).not.toBeNull();
    const wrist = model.getObjectByName('Wrist_R') as Bone;
    const tip = model.getObjectByName('Index_Tip_R') as Bone;
    const a = new Vector3();
    const b = new Vector3();
    wrist.getWorldPosition(a);
    tip.getWorldPosition(b);
    expect(rig!.handLength).toBeCloseTo(a.distanceTo(b), 5);
  });

  it('player handLength shrinks after the curl bends', async () => {
    const model = await loadHandScene();
    const wrist = model.getObjectByName('Wrist_R') as Bone;
    const tip = model.getObjectByName('Index_Tip_R') as Bone;
    const a = new Vector3();
    const b = new Vector3();
    wrist.getWorldPosition(a);
    tip.getWorldPosition(b);
    const beforeBends = a.distanceTo(b);
    const rig = buildHandCurlRig(model, 'player');
    expect(rig).not.toBeNull();
    expect(rig!.layoutScaleLength).toBeCloseTo(beforeBends, 5);
    expect(rig!.handLength).toBeLessThan(rig!.layoutScaleLength * 0.98);
    expect(rig!.wristReach).toBeGreaterThan(0.35);
    expect(rig!.wristReach).toBeLessThan(0.55);
  });

  it('gate preset keeps index straighter than middle at pose(0, 0)', async () => {
    const model = await loadHandScene();
    const restQ = new Map<string, number>();
    model.traverse((node) => {
      const b = node as Bone;
      if (b.isBone) {
        restQ.set(b.name, 2 * Math.acos(Math.min(1, Math.abs(b.quaternion.w))));
      }
    });
    const rig = buildHandCurlRig(model, 'gate');
    expect(rig).not.toBeNull();
    rig!.pose(0, 0);

    const indexProx = boneAngleFromRest(model, 'Index', 'Proximal', restQ);
    const middleProx = boneAngleFromRest(model, 'Middle', 'Proximal', restQ);
    expect(middleProx).toBeGreaterThan(indexProx * 3);
    expect(indexProx).toBeLessThan(0.25);
    expect(middleProx).toBeGreaterThan(0.5);
  });

  it('player preset curls index at pose(0.2, 0)', async () => {
    const model = await loadHandScene();
    const rig = buildHandCurlRig(model, 'player');
    expect(rig).not.toBeNull();
    rig!.pose(0.2, 0);

    const mid = model.getObjectByName('Middle_Proximal_R') as Bone;
    const idx = model.getObjectByName('Index_Proximal_R') as Bone;
    const midAngle = 2 * Math.acos(Math.min(1, Math.abs(mid.quaternion.w)));
    const idxAngle = 2 * Math.acos(Math.min(1, Math.abs(idx.quaternion.w)));
    expect(midAngle).toBeGreaterThan(0.15);
    expect(idxAngle).toBeGreaterThan(0.05);
  });
});