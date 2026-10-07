import {
  type Intersection,
  Object3D,
  PerspectiveCamera,
  Raycaster,
  Vector2,
} from 'three';

export type PickSubjectHit = {
  object: Object3D;
  id: string;
};

export type PickSubject = {
  pick: (
    camera: PerspectiveCamera,
    pointerX: number,
    pointerY: number,
    pickables: readonly Object3D[],
  ) => PickSubjectHit | null;
};

function readPickId(object: Object3D): string {
  const fromData = object.userData.pickId;
  if (typeof fromData === 'string' && fromData.length > 0) return fromData;
  return object.name;
}

export function createPickSubject(): PickSubject {
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const hits: Intersection[] = [];

  return {
    pick(camera, pointerX, pointerY, pickables) {
      if (pickables.length === 0) return null;
      pointer.set(pointerX, pointerY);
      raycaster.setFromCamera(pointer, camera);
      hits.length = 0;
      raycaster.intersectObjects(pickables as Object3D[], true, hits);
      if (hits.length === 0) return null;
      let node: Object3D | null = hits[0].object;
      while (node) {
        const id = readPickId(node);
        if (id) return { object: node, id };
        node = node.parent;
      }
      return null;
    },
  };
}