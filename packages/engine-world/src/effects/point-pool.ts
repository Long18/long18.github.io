import { BufferAttribute, BufferGeometry, Points, PointsMaterial, type Texture } from 'three';

export type PointPoolOptions = {
  max: number;
  /** World size of one point. */
  size: number;
  texture: Texture;
  /** Downward pull in world units per second squared. */
  gravity: number;
  /** Alpha over a particle's life: `out` fades away, `twinkle` rises and falls. */
  fade: 'out' | 'twinkle';
};

export type PointPool = {
  points: Points;
  /** Starts one particle in the next ring slot; the oldest is recycled when the pool is full. */
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, ttl: number, r: number, g: number, b: number): void;
  step(dt: number): void;
  clear(): void;
  dispose(): void;
};

const PARKED = -100;

/** Fixed-size pooled `Points`: all arrays and the geometry are made once, `emit` and `step` never allocate. */
export function createPointPool(opts: PointPoolOptions): PointPool {
  const { max, gravity, fade } = opts;
  const pos = new Float32Array(max * 3);
  const col = new Float32Array(max * 4);
  const vel = new Float32Array(max * 3);
  const age = new Float32Array(max);
  const ttl = new Float32Array(max);
  const alive = new Uint8Array(max);
  for (let i = 0; i < max; i += 1) pos[i * 3 + 1] = PARKED;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  geometry.setAttribute('color', new BufferAttribute(col, 4));
  const material = new PointsMaterial({
    size: opts.size,
    map: opts.texture,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 5;
  let next = 0;

  const park = (i: number) => {
    alive[i] = 0;
    pos[i * 3 + 1] = PARKED;
    col[i * 4 + 3] = 0;
  };
  return {
    points,
    emit(x, y, z, vx, vy, vz, life, r, g, b) {
      const i = next;
      next = (next + 1) % max;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      vel[i * 3] = vx;
      vel[i * 3 + 1] = vy;
      vel[i * 3 + 2] = vz;
      age[i] = 0;
      ttl[i] = life;
      alive[i] = 1;
      col[i * 4] = r;
      col[i * 4 + 1] = g;
      col[i * 4 + 2] = b;
      col[i * 4 + 3] = 1;
    },
    step(dt) {
      for (let i = 0; i < max; i += 1) {
        if (!alive[i]) continue;
        age[i] += dt;
        const u = age[i] / ttl[i];
        if (u >= 1) {
          park(i);
          continue;
        }
        vel[i * 3 + 1] -= gravity * dt;
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        col[i * 4 + 3] = fade === 'twinkle' ? Math.sin(u * Math.PI) : 1 - u * u;
      }
      geometry.attributes.position!.needsUpdate = true;
      geometry.attributes.color!.needsUpdate = true;
    },
    clear() {
      for (let i = 0; i < max; i += 1) park(i);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      opts.texture.dispose();
    },
  };
}
