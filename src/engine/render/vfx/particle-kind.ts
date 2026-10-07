export const PARTICLE_KINDS = ['spark', 'petal', 'dust', 'ember'] as const;

export type ParticleKind = (typeof PARTICLE_KINDS)[number];

export const PARTICLE_KIND_INDEX: Record<ParticleKind, number> = {
  spark: 0,
  petal: 1,
  dust: 2,
  ember: 3,
};