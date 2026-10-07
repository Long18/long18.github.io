// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from 'node:fs';
import { SkinnedMesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinnedRoot } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { describe, expect, it } from 'vitest';

import { buildHandCurlRig } from '../../../src/engine/stages/player/subjects/hand-curl-rig';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

describe('gate hand pose', () => {
  it('curls a fist and keeps the index extended', async () => {
    Object.assign(globalThis, { self: globalThis });
    const bytes = readFileSync('public/models/godot-xr-hand.glb');
    const gltf = await loader.parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      '',
    );
    const model = cloneSkinnedRoot(gltf.scene);
    const rig = buildHandCurlRig(model, 'gate');
    expect(rig).not.toBeNull();
    rig!.pose(0, 0);
    model.updateMatrixWorld(true);

    const at = (name: string) => {
      const point = new Vector3();
      model.getObjectByName(name)!.getWorldPosition(point);
      return point;
    };
    const index = at('Index_Tip_R');
    const middle = at('Middle_Tip_R');
    const wrist = at('Wrist_R');
    const along = rig!.along;
    const indexReach = index.clone().sub(wrist).dot(along);
    const middleReach = middle.clone().sub(wrist).dot(along);
    expect(indexReach).toBeGreaterThan(middleReach + 0.05);

    const skin = model.getObjectByProperty('type', 'SkinnedMesh') as SkinnedMesh;
    const indexAttr = skin.geometry.getIndex();
    expect(indexAttr).not.toBeNull();
    const a = new Vector3();
    const b = new Vector3();
    let longest = 0;
    for (let i = 0; i < indexAttr!.count; i += 3) {
      const ids = [indexAttr!.getX(i), indexAttr!.getX(i + 1), indexAttr!.getX(i + 2)];
      for (let k = 0; k < 3; k += 1) {
        skin.getVertexPosition(ids[k]!, a);
        skin.getVertexPosition(ids[(k + 1) % 3]!, b);
        longest = Math.max(longest, a.distanceTo(b));
      }
    }
    expect(longest).toBeLessThan(0.15);
  });
});
