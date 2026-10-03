import type { SubjectFrame } from '../../src/engine/camera/framing';

/** Port `scene.css` right anchor at 1280×800: `left: 68%`, slot `min(46vh, 60vw)`. */
export function stackSubjectSlotFrame(width: number, height: number): SubjectFrame {
  const size = Math.min(0.46 * height, 0.6 * width);
  return { cx: width * 0.68, cy: height / 2, size };
}