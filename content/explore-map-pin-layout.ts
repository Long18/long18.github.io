/** Explore map pin layout — positions for project pins on the map. */
export const EXPLORE_MAP_PIN_LAYOUT = {
  /** Pin positions as [x, z] in world metres. */
  pins: {
    'zero-university': [0, 0],
    'portfolio-v4': [15, -10],
    'fair-pay': [-20, 5],
    'rtk': [10, 25],
  } as const,

  /** Pin categories for filtering. */
  categories: {
    'zero-university': 'core',
    'portfolio-v4': 'web',
    'fair-pay': 'product',
    'rtk': 'tool',
  } as const,

  /** Ring layout for pins without admin override. */
  ring: { radius: 30, startAngle: -Math.PI / 2, angleStep: (2 * Math.PI) / 24 },
} as const;

export type ExploreMapPinLayout = typeof EXPLORE_MAP_PIN_LAYOUT;

/** UV position for a pin at `index` on the ring. */
export function explorePinUvFromIndex(index: number): { u: number; v: number } {
  const { radius, startAngle, angleStep } = EXPLORE_MAP_PIN_LAYOUT.ring;
  const angle = startAngle + index * angleStep;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return { u: (x + 120) / 240, v: (z + 120) / 240 };
}