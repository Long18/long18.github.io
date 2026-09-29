import type { CoverKind } from '../../core/covers/cover-kind';
import type { StagePalette } from '../../stages/stage-context';
import { NEUTRAL_GRADE } from '../grade-config';
import type { GradeUniforms } from './grade-ease';

function smoothstep(p: number): number {
  const t = p < 0 ? 0 : p > 1 ? 1 : p;
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [
    number,
    number,
    number,
  ];
}

export type HoldGradeResult = {
  grade: GradeUniforms;
  zoom: number;
  tintColor: [number, number, number];
};

export function holdGradeForCover(
  cover: CoverKind,
  p: number,
  palette: StagePalette,
): HoldGradeResult {
  const t = p < 0 ? 0 : p > 1 ? 1 : p;
  const accent = hexToRgb(palette.accentStrong);

  if (cover === 'shatter') {
    return {
      grade: {
        exposure: 1 - 0.88 * t,
        contrast: 1 + 0.9 * t,
        saturation: NEUTRAL_GRADE.saturation,
        tintAmount: 0.85 * t,
        ripple: 0.4 + 0.6 * t,
        rippleAt: [0.5, 0.5],
        rippleWidth: 0.4 - 0.25 * t,
        rays: 0,
        raysAt: [...NEUTRAL_GRADE.raysAt],
        vignette: NEUTRAL_GRADE.vignette,
        grain: NEUTRAL_GRADE.grain,
        paper: 0,
      },
      zoom: 1 - 0.08 * t,
      tintColor: accent,
    };
  }

  if (cover === 'tunnel') {
    const z = smoothstep(t);
    return {
      grade: {
        exposure: 1 + 0.12 * t,
        contrast: NEUTRAL_GRADE.contrast,
        saturation: NEUTRAL_GRADE.saturation,
        tintAmount: 0,
        ripple: 0,
        rippleAt: [0.5, 0.5],
        rippleWidth: NEUTRAL_GRADE.rippleWidth,
        rays: 0,
        raysAt: [...NEUTRAL_GRADE.raysAt],
        vignette: 0.18 + 0.25 * t,
        grain: NEUTRAL_GRADE.grain,
        paper: 0,
      },
      zoom: 1 - 0.3 * z,
      tintColor: accent,
    };
  }

  return {
    grade: {
      exposure: NEUTRAL_GRADE.exposure,
      contrast: NEUTRAL_GRADE.contrast,
      saturation: NEUTRAL_GRADE.saturation,
      tintAmount: 0,
      ripple: 0,
      rippleAt: [0.5, 0.5],
      rippleWidth: NEUTRAL_GRADE.rippleWidth,
      rays: 0,
      raysAt: [...NEUTRAL_GRADE.raysAt],
      vignette: 0.18 + 0.2 * t,
      grain: NEUTRAL_GRADE.grain,
      paper: cover === 'paper' ? t * 0.2 : 0,
    },
    zoom: 1 - 0.04 * t,
    tintColor: accent,
  };
}