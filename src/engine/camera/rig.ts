export type RigOffset = {
  x: number;
  y: number;
};

export type Rig = {
  setPointer: (x: number, y: number) => void;
  step: (dt: number, localProgress: number) => RigOffset;
};

type RigConfig = {
  timeConstant: number;
  maxOffset: number;
  reducedMotion: boolean;
};

function clamp11(value: number): number {
  if (value < -1) return -1;
  if (value > 1) return 1;
  return value;
}

function rigInfluence(localProgress: number): number {
  if (localProgress <= 0.85) return 1;
  if (localProgress >= 1) return 0;
  return 1 - (localProgress - 0.85) / 0.15;
}

function smoothFactor(dt: number, timeConstant: number): number {
  if (dt <= 0) return 0;
  const tau = timeConstant > 0 ? timeConstant : 1e-6;
  return 1 - Math.exp(-dt / tau);
}

export function createRig({ timeConstant, maxOffset, reducedMotion }: RigConfig): Rig {
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;

  const setPointer = (pointerX: number, pointerY: number): void => {
    tx = clamp11(pointerX);
    ty = clamp11(pointerY);
  };

  const step = (dt: number, localProgress: number): RigOffset => {
    if (reducedMotion) return { x: 0, y: 0 };

    const k = smoothFactor(dt, timeConstant);
    x += (tx - x) * k;
    y += (ty - y) * k;

    const influence = rigInfluence(localProgress);
    return {
      x: x * maxOffset * influence,
      y: y * maxOffset * influence,
    };
  };

  return { setPointer, step };
}