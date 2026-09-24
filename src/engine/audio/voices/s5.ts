import { connectLfo, createBedVoice } from './bed-shell';
import { getNoiseBuffer } from './noise-cache';
import type { BedVoice } from './voice-types';

export const createS5Voice = (ctx: AudioContext, bus: AudioNode): BedVoice =>
  createBedVoice(ctx, bus, 's5', (context, out, nodes) => {
    const partials: [number, number, number][] = [
      [587.33, 0.06, 5.5],
      [880, 0.05, 6.1],
      [739.99, 0.04, 4.7],
    ];
    for (const [f, a, rate] of partials) {
      const o = context.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = context.createGain();
      g.gain.value = a / 2;
      connectLfo(context, g.gain, rate, a / 2, nodes);
      o.connect(g);
      g.connect(out);
      nodes.push(o);
    }
    const n = context.createBufferSource();
    n.buffer = getNoiseBuffer(context);
    n.loop = true;
    const hp = context.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4000;
    const ng = context.createGain();
    ng.gain.value = 0.03;
    n.connect(hp);
    hp.connect(ng);
    ng.connect(out);
    nodes.push(n);
  });