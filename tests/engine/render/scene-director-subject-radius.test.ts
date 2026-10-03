import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene } from 'three';
import { describe, expect, it } from 'vitest';

import { measureSubjectRadius } from '../../../src/engine/camera/subject-radius';
import { createDirectorCameraState } from '../../../src/engine/render/scene-director-camera';
import { registerAllDirectorSubjectRadii } from '../../../src/engine/render/scene-director-subject-radius';
import type { StageContext } from '../../../src/engine/stages/stage-context';
import type { StageView } from '../../../src/engine/stages/stage-view';

function meshBox(size: number): Mesh {
  return new Mesh(new BoxGeometry(size, size, size), new MeshBasicMaterial());
}

describe('registerAllDirectorSubjectRadii', () => {
  it('measures the subject assembly, not a full-screen backdrop on the stage root', () => {
    const state = createDirectorCameraState(false);
    const root = new Group();
    root.scale.setScalar(0.85);
    const backdrop = meshBox(40);
    const subject = meshBox(0.5);
    root.add(backdrop, subject);

    const views = new Map<string, StageView<StageContext>>([
      [
        'test',
        {
          build: () => {},
          enter: () => {},
          scrub: () => {},
          update: () => {},
          teardown: () => {},
          subject: () => subject,
        },
      ],
    ]);

    registerAllDirectorSubjectRadii(state, ['test'], new Map([['test', root]]), new Scene(), views);
    const wholeRoot = root.scale.x;
    root.scale.setScalar(1);
    root.updateWorldMatrix(true, true);
    root.scale.setScalar(1);
    root.updateWorldMatrix(true, true);
    const ifWholeStage = measureSubjectRadius([root]);

    const radius = state.subjectRadii.get('test') ?? 0;
    expect(radius).toBeLessThan(ifWholeStage * 0.2);
    expect(radius).toBeLessThan(2);
    root.scale.setScalar(wholeRoot);
  });
});