import { HOLD_CLIP_SECONDS } from './voice-levels';

const clipByContext = new WeakMap<BaseAudioContext, AudioBuffer>();

export const getHoldClipBuffer = (ctx: BaseAudioContext): AudioBuffer => {
  const cached = clipByContext.get(ctx);
  if (cached) return cached;
  const length = Math.floor(ctx.sampleRate * HOLD_CLIP_SECONDS);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let phase = 0;
  for (let i = 0; i < length; i += 1) {
    const x = i / length;
    const freq = 110 * 8 ** (x * x);
    phase += (2 * Math.PI * freq) / ctx.sampleRate;
    data[i] =
      (Math.sin(phase) * 0.6 + (Math.random() * 2 - 1) * 0.25 * x) * Math.min(x * 12, 1) * (0.35 + 0.65 * x);
  }
  clipByContext.set(ctx, buffer);
  return buffer;
};