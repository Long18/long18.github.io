import { BufferAttribute, BufferGeometry, Mesh, Object3D, Vector3, type Material } from 'three';

import type { DisposalTracker } from '../../disposal-tracker';
import { skinnedMeshes } from '../../player/subjects/hand-curl-rig';

/** The gate pose is fixed. A live skeleton on the front pass was drawing the bind pose. */
export function bakeSkinnedPose(root: Object3D, material: Material, tracker: DisposalTracker): void {
  const vertex = new Vector3();
  for (const skin of skinnedMeshes(root)) {
    const source = skin.geometry.getAttribute('position');
    const array = new Float32Array(source.count * 3);
    for (let i = 0; i < source.count; i += 1) {
      skin.getVertexPosition(i, vertex);
      array[i * 3] = vertex.x;
      array[i * 3 + 1] = vertex.y;
      array[i * 3 + 2] = vertex.z;
    }

    const baked = tracker.track(new BufferGeometry());
    baked.setAttribute('position', new BufferAttribute(array, 3));
    const index = skin.geometry.getIndex();
    if (index) baked.setIndex(index.clone());
    baked.computeVertexNormals();

    const mesh = new Mesh(baked, material);
    mesh.name = skin.name;
    mesh.frustumCulled = false;
    mesh.position.copy(skin.position);
    mesh.quaternion.copy(skin.quaternion);
    mesh.scale.copy(skin.scale);
    skin.parent?.add(mesh);
    skin.removeFromParent();
  }
}
