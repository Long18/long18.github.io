export const rampLinear = (param: AudioParam, value: number, seconds: number, now: number) => {
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  if (seconds > 0) param.linearRampToValueAtTime(value, now + seconds);
  else param.setValueAtTime(value, now);
};

export const followTarget = (param: AudioParam, value: number, now: number, tau = 0.04) => {
  param.setTargetAtTime(value, now, tau);
};