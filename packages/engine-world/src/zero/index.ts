// Zero character assets and rendering

export { zeroUrl, createZeroLoader } from './zero-assets';
export { loadZeroAtlas } from './zero-ktx2';
export { buildZeroRig } from './zero-rig';
export { buildSkinnedHand, atlasCell, skinBlend } from './zero-skin';
export { handRippleUniforms, patchHandRipple, type HandRippleUniforms } from './zero-hand-ripple';
export { buildRadialPull, radialPullAlpha, type RadialPullSpec, STAGE2_RADIAL_PULL } from './zero-radial-pull';
export { buildZeroGrade } from './zero-grade';
export { dualRadialMix, dualRadialPixels, dualRadialTexture, type DualRadialSpec, STAGE1_DUAL_RADIAL } from './zero-dual-radial';
export { buildZeroTexts } from './zero-texts';
export { STAGE1_TEXTS, STAGE2_TEXTS, STAGE3_TEXTS, STAGE4_TEXTS, type TextLine, type TextAnchor } from './zero-text-specs';
export { stageLines, wrapWords } from './zero-text-lines';
export { drawStageLine } from './zero-text-canvas';
export { TEXT_VERT, TEXT_FRAG } from './zero-text-shader';
export { stageTiers, type StageTiers } from './zero-text-tiers';
