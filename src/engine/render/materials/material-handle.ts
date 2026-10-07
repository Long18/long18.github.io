import type { Material } from 'three';

/** A material the stage owns; `dispose` runs once. */
export type MaterialHandle<T extends Material = Material> = {
  material: T;
  dispose: () => void;
};