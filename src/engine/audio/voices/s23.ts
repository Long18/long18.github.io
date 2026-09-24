import { connectLfo, createBedVoice } from './bed-shell';
import { getNoiseBuffer } from './noise-cache';
import type { BedVoice } from './voice-types';

export const createS23Voice = (ctx: AudioContext, bus: AudioNode): BedVoice =>
  createBedVoice(ctx, bus, 's23', (context, out, nodes) => {
    const lp = context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    connectLfo(context, lp.frequency, 0.12, 800, nodes);
    const shimmer = context.createGain();
    shimmer.gain.value = 0.9;
    connectLfo(context, shimmer.gain, 3.2, 0.08, nodes);
    lp.connect(shimmer);
    shimmer.connect(out);
    [174.61, 220, 261.63, 329.63, 392].forEach((f, i) => {
      const o = context.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 2) * 4;
      const g = context.createGain();
      g.gain.value = 0.1;
      o.connect(g);
      g.connect(lp);
      nodes.push(o);
    });
    const n = context.createBufferSource();
    n.buffer = getNoiseBuffer(context);
    n.loop = true;
    const bp = context.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3200;
    bp.Q.value = 0.6;
    const ng = context.createGain();
    ng.gain.value = 0.05;
    n.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    nodes.push(n);
  });