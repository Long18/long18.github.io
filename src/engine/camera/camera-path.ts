export type Vec3 = [number, number, number];

export type CameraKeyframe = {
  t: number;
  position: Vec3;
  target: Vec3;
};

export type CameraPath = CameraKeyframe[];

export type CameraSample = {
  position: Vec3;
  target: Vec3;
};

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (span === 0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / span);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(from: Vec3, to: Vec3, t: number): Vec3 {
  return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)];
}

export function sampleCameraPath(path: CameraPath, t: number): CameraSample {
  const u = clamp01(t);
  if (path.length === 0) {
    return { position: [0, 0, 0], target: [0, 0, 0] };
  }
  if (path.length === 1 || u <= path[0].t) {
    const key = path[0];
    return { position: [...key.position], target: [...key.target] };
  }
  const last = path[path.length - 1];
  if (u >= last.t) {
    return { position: [...last.position], target: [...last.target] };
  }
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (u >= a.t && u <= b.t) {
      const w = smoothstep(a.t, b.t, u);
      return {
        position: lerpVec3(a.position, b.position, w),
        target: lerpVec3(a.target, b.target, w),
      };
    }
  }
  return { position: [...last.position], target: [...last.target] };
}