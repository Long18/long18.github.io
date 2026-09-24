const noiseByContext = new WeakMap<BaseAudioContext, AudioBuffer>();

export const getNoiseBuffer = (ctx: BaseAudioContext): AudioBuffer => {
  const cached = noiseByContext.get(ctx);
  if (cached) return cached;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  noiseByContext.set(ctx, buffer);
  return buffer;
};