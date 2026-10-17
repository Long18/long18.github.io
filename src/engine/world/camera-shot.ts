/** World camera pose; pure data, no three.js. */
export type CameraShot = {
  position: [x: number, y: number, z: number];
  target: [x: number, y: number, z: number];
  fov: number;
};