import { connectLfo, createBedVoice } from './bed-shell';
import { getNoiseBuffer } from './noise-cache';
import type { BedVoice } from './voice-types';

export const createGateVoice = (ctx: AudioContext, bus: AudioNode): BedVoice =>
  createBedVoice(ctx, bus, 'gate', (context, out, nodes) => {
    const freqs: [number, number, number][] = [
      [55, 0.5, 0],
      [82.41, 0.3, 4],
      [110.4, 0.14, -5],
    ];
    for (const [f, a, d] of freqs) {
      const o = context.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.detune.value = d;
      const g = context.createGain();
      g.gain.value = a;
      o.connect(g);
      g.connect(out);
      nodes.push(o);
    }
    const n = context.createBufferSource();
    n.buffer = getNoiseBuffer(context);
    n.loop = true;
    const lp = context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 300;
    connectLfo(context, lp.frequency, 0.07, 120, nodes);
    const ng = context.createGain();
    ng.gain.value = 0.35;
    n.connect(lp);
    lp.connect(ng);
    ng.connect(out);
    nodes.push(n);
  });