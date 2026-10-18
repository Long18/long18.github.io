import { explorePinUvFromIndex } from '../../../content/explore-map-pin-layout';
import type { ActorLayout, ActorPose } from '../../world/actors/actor-types';
import { uvToWorld } from '../../world/sets/explore/explore-map-uv';
import { exploreOpenPinRef } from './explore-open-pin';

const PROFILE = 1.1;
const frac = (n: number) => n - Math.floor(n);
const seedPin = explorePinUvFromIndex(0);
const openingPin = uvToWorld(seedPin.u, seedPin.v);
const guideStand = { x: openingPin.x - 2.8, z: openingPin.z - 2.4 };

/** Red guide beside the first pin at the opening zoom; points at the open pin in world space. */
export function createExploreCast(): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const guide: ActorPose = {
    id: 'guide',
    color: 'red',
    x: 0,
    y: 0,
    scale: 1,
    facing: 1,
    action: 'idle',
    phase: 0,
    opacity: 1,
    world: { x: guideStand.x, z: guideStand.z },
  };
  const all = [guide];
  return (_t, _layout, time) => {
    const pin = exploreOpenPinRef.world;
    if (pin) {
      guide.facing = pin.x < guideStand.x ? -1 : 1;
      guide.action = 'point';
      guide.phase = 1;
      guide.turn = PROFILE;
    } else {
      guide.facing = 1;
      guide.action = 'idle';
      guide.phase = frac(time * 0.5);
      guide.turn = undefined;
    }
    return all;
  };
}