import { connectLfo, createBedVoice } from './bed-shell';
import { getNoiseBuffer } from './noise-cache';
import type { BedVoice } from './voice-types';

export const createS45Voice = (ctx: AudioContext, bus: AudioNode): BedVoice =>
  createBedVoice(ctx, bus, 's45', (context, out, nodes) => {
    const tones: [OscillatorType, number, number][] = [
      ['sine', 73.42, 0.5],
      ['sine', 110, 0.25],
      ['triangle', 146.83, 0.12],
    ];
    for (const [type, f, a] of tones) {
      const o = context.createOscillator();
      o.type = type;
      o.frequency.value = f;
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
    lp.frequency.value = 220;
    connectLfo(context, lp.frequency, 0.04, 80, nodes);
    const ng = context.createGain();
    ng.gain.value = 0.45;
    n.connect(lp);
    lp.connect(ng);
    ng.connect(out);
    nodes.push(n);
  });