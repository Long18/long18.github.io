let yaw = 0;

/** Written from the set's update so the camera can orbit without a time argument on cameraPath. */
export function syncPressStartOrbit(time: number, reduced: boolean) {
  yaw = reduced ? 0 : Math.sin(time * 0.38) * 0.14;
}

export function pressStartOrbitYaw() {
  return yaw;
}