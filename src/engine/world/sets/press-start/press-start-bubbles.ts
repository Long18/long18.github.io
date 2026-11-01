import { BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type CanvasTexture } from 'three';

import { stageCopy } from '../../../../content/stage-copy';
import { stageSiteText } from '../../../../content/snapshot/fixture-stage-text';
import type { ContentSnapshot } from '../../../../content/snapshot/build-snapshot';
import { BUBBLE_ASPECT, makeBubbleTexture, paintBubble, type BubbleFace } from './press-start-bubble-art';
import { PRESS_ACTORS, PRESS_GROUPS } from './press-start-layout';
import { BUBBLE_BANG, BUBBLE_FACES, bubbleEnvelope, bubbleFaceAt, newTalkState, talkState } from './press-start-talk';

const BUBBLE_H = 1.0;
const HOLD_FROM = 0.12;
const env = { scale: 0, alpha: 0 };
const st = newTalkState();

/** Icons, the six words (published copy, else the fixture copy that CI fills in), then the typing dots. */
const faces = (snapshot: ContentSnapshot): BubbleFace[] => {
  const copy = stageCopy(snapshot, snapshot.locale, 'press-start');
  const words = [1, 2, 3, 4, 5, 6].map((n): BubbleFace => {
    const key = `bubble-${n}`;
    const fixture = stageSiteText.find((r) => r.key === `stage.press-start.${key}`)?.value;
    return { kind: 'word', text: copy[key] ?? fixture?.[snapshot.locale] ?? key };
  });
  return [{ kind: 'gamepad' }, { kind: 'coin' }, { kind: 'bang' }, { kind: 'what' }, ...words, { kind: 'typing' }];
};

/** One ink speech bubble per conversation group; each face is drawn to a texture once, on first use. */
export function buildPressBubbles(snapshot: ContentSnapshot, reduced: boolean, hiddenGroups: readonly number[]) {
  const root = new Group();
  root.name = 'bubbles';
  const art = faces(snapshot);
  const textures: (CanvasTexture | undefined)[] = new Array(BUBBLE_FACES + 1).fill(undefined);
  const texture = (i: number) => (textures[i] ??= makeBubbleTexture(art[i]!));
  const geometry: BufferGeometry = new PlaneGeometry(BUBBLE_H * BUBBLE_ASPECT, BUBBLE_H).translate(0, BUBBLE_H / 2, 0);
  const meshes = PRESS_GROUPS.map((_g, g) => {
    const material = new MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false });
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = 20;
    mesh.visible = false;
    mesh.userData.face = -1;
    mesh.name = `bubble-${g}`;
    root.add(mesh);
    return mesh;
  });
  let gone = false;
  // Fraunces/Nunito may arrive after the first draw: repaint what exists once the fonts are ready.
  void document.fonts?.ready.then(() => {
    if (gone) return;
    textures.forEach((tex, i) => {
      if (!tex) return;
      paintBubble(tex.image as HTMLCanvasElement, art[i]!);
      tex.needsUpdate = true;
    });
  });

  return {
    root,
    /** `cam` is where the camera sits, so each bubble can face it. */
    update(time: number, hold: number, cam: readonly [number, number, number]) {
      meshes.forEach((mesh, g) => {
        if (hiddenGroups.includes(g)) return;
        talkState(g, time, st);
        if (st.quiet && hold <= HOLD_FROM && !reduced) {
          mesh.visible = false;
          return;
        }
        const a = PRESS_ACTORS[st.speaker]!;
        const holding = hold > HOLD_FROM;
        if (holding) {
          const u = Math.min(1, (hold - HOLD_FROM) / 0.25);
          bubbleEnvelope(0.04 + 0.14 * u, env);
          env.alpha = 1;
        } else bubbleEnvelope(reduced ? 0.5 : st.p, env);
        mesh.visible = env.alpha > 0.01 && env.scale > 0.01;
        if (!mesh.visible) return;
        const face = holding ? BUBBLE_BANG : reduced ? st.bubble : bubbleFaceAt(st.p, st.bubble);
        if (mesh.userData.face !== face) {
          mesh.userData.face = face;
          const m = mesh.material as MeshBasicMaterial;
          m.map = texture(face);
          m.needsUpdate = true;
        }
        (mesh.material as MeshBasicMaterial).opacity = env.alpha;
        mesh.scale.setScalar(env.scale * (a.crowd ? 0.9 : 1.15));
        mesh.position.set(a.x, a.y + a.scale * 2 + 0.05, a.z);
        mesh.lookAt(cam[0], cam[1], cam[2]);
      });
    },
    dispose() {
      gone = true;
      geometry.dispose();
      for (const mesh of meshes) (mesh.material as MeshBasicMaterial).dispose();
      for (const tex of textures) tex?.dispose();
    },
  };
}
