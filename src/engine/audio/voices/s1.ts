import { connectLfo, createBedVoice } from './bed-shell';
import { getNoiseBuffer } from './noise-cache';
import type { BedVoice } from './voice-types';

export const createS1Voice = (ctx: AudioContext, bus: AudioNode): BedVoice =>
  createBedVoice(ctx, bus, 's1', (context, out, nodes) => {
    const lp = context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    connectLfo(context, lp.frequency, 0.05, 400, nodes);
    lp.connect(out);
    [130.81, 164.81, 196, 293.66].forEach((f, i) => {
      const o = context.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.detune.value = i % 2 ? 6 : -6;
      const g = context.createGain();
      g.gain.value = 0.12;
      o.connect(g);
      g.connect(lp);
      nodes.push(o);
    });
    const n = context.createBufferSource();
    n.buffer = getNoiseBuffer(context);
    n.loop = true;
    const bp = context.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 0.5;
    const ng = context.createGain();
    ng.gain.value = 0.06;
    n.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    nodes.push(n);
    const spark = context.createOscillator();
    spark.type = 'sine';
    spark.frequency.value = 1046.5;
    const tremolo = context.createGain();
    tremolo.gain.value = 0.02;
    connectLfo(context, tremolo.gain, 0.3, 0.02, nodes);
    spark.connect(tremolo);
    tremolo.connect(out);
    nodes.push(spark);
  });