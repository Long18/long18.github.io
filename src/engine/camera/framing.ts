export type FramingInput = {
  designAspect: number;
  designFov: number;
  aspect: number;
  capFov: number;
};

export function fovFor({ designAspect, designFov, aspect, capFov }: FramingInput): number {
  if (designAspect <= 0) return designFov;
  if (aspect >= designAspect) return designFov;
  const narrow = aspect / designAspect;
  return designFov + (1 - narrow) * (capFov - designFov);
}