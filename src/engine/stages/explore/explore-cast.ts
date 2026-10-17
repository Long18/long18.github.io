import type { ActorLayout, ActorPose } from '../../world/actors/actor-types';
import { EXPLORE_MAP_SIZE } from '../../world/sets/explore/explore-map-uv';
import { exploreOpenPinRef } from './explore-open-pin';

const PROFILE = 1.1;
const frac = (n: number) => n - Math.floor(n);
const margin = 3;
const cornerX = -EXPLORE_MAP_SIZE / 2 + margin;
const cornerZ = EXPLORE_MAP_SIZE / 2 - margin;

/** Red guide beside the map's bottom-left corner; points at the open pin in world space. */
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
    world: { x: cornerX, z: cornerZ },
  };
  const all = [guide];
  return (_t, _layout, time) => {
    const pin = exploreOpenPinRef.world;
    if (pin) {
      guide.facing = pin.x < cornerX ? -1 : 1;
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