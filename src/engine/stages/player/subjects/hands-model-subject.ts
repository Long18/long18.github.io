import { Box3, Color, Group, Mesh, MeshStandardMaterial, Object3D, Vector3 } from 'three';

import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';
import type { HandsSubject } from './hands-subject';
import { trackSceneDisposables } from '../../track-scene-disposables';

function handReach(root: Object3D): number {
  const box = new Box3().setFromObject(root);
  const size = new Vector3();
  box.getSize(size);
  return Math.max(size.x, size.y, size.z, 0.001);
}

function tintHandClone(ctx: StageContext, source: Object3D, color: string): Group {
  const clone = source.clone(true);
  trackSceneDisposables(ctx, clone);
  const skin = ctx.tracker.track(
    new MeshStandardMaterial({ color: new Color(color), roughness: 0.85 }),
  );
  clone.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.material = skin;
    mesh.frustumCulled = false;
  });
  const wrapper = new Group();
  wrapper.add(clone);
  return wrapper;
}

export async function buildHandsModelSubject(
  ctx: StageContext,
  config: PlayerConfig,
): Promise<HandsSubject> {
  if (!ctx.assets) throw new Error('assets required');
  const master = await ctx.assets.model('hand');
  trackSceneDisposables(ctx, master);
  const leftRoot = tintHandClone(ctx, master, ctx.palette.paper);
  const rightRoot = tintHandClone(ctx, master, ctx.palette.ink);
  rightRoot.rotation.y = -0.45;
  leftRoot.rotation.y = 0.55;

  const reach = handReach(master);
  const group = new Group();
  group.add(leftRoot, rightRoot);

  const deg = (d: number) => (d * Math.PI) / 180;

  return {
    group,
    pose({ closeness, meetX, meetY, unit, bobL, bobR, curl }) {
      const len = config.hands.handLenShare * unit;
      const scale = len / reach;
      const lerpTip = (gap: number) => gap + (config.hands.tipEnd - gap) * closeness;
      const place = (
        hand: Group,
        side: -1 | 1,
        gap: number,
        angleDeg: number,
        bob: number,
      ) => {
        const angle = side < 0 ? deg(angleDeg) : Math.PI - deg(angleDeg);
        const tip = lerpTip(gap) * unit;
        hand.position.set(
          meetX + Math.cos(angle) * -(tip + len * 0.5) + bob,
          meetY + Math.sin(angle) * -(tip + len * 0.5) * 0.2,
          0,
        );
        hand.rotation.z = angle - Math.PI / 2;
        hand.scale.set(side < 0 ? scale : -scale, scale, scale);
        hand.rotation.x = curl * 0.15;
      };
      place(leftRoot, -1, config.hands.tipGap[0], config.hands.anglesDeg[0], bobL);
      place(rightRoot, 1, config.hands.tipGap[1], config.hands.anglesDeg[1], bobR);
    },
  };
}