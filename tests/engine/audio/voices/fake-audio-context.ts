export type ParamEvent =
  | { type: 'set'; time: number; value: number }
  | { type: 'linear'; time: number; value: number; end: number }
  | { type: 'exp'; time: number; value: number; end: number }
  | { type: 'target'; time: number; value: number; tau: number };

export class FakeAudioParam {
  value = 1;
  readonly events: ParamEvent[] = [];

  cancelScheduledValues(time: number) {
    this.events.push({ type: 'set', time, value: this.value });
  }

  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.events.push({ type: 'set', time, value });
  }

  linearRampToValueAtTime(value: number, end: number) {
    this.events.push({ type: 'linear', time: end - 0.05, value: this.value, end });
    this.value = value;
  }

  exponentialRampToValueAtTime(value: number, end: number) {
    this.events.push({ type: 'exp', time: end - 0.25, value: this.value, end });
    this.value = value;
  }

  setTargetAtTime(value: number, time: number, tau: number) {
    this.value = value;
    this.events.push({ type: 'target', time, value, tau });
  }
}

export class FakeNode {
  readonly connections: FakeNode[] = [];
  readonly nodeType: string;
  disconnected = false;

  constructor(nodeType: string) {
    this.nodeType = nodeType;
  }

  connect(dest: FakeNode) {
    this.connections.push(dest);
    return dest;
  }

  disconnect() {
    this.disconnected = true;
    this.connections.length = 0;
  }
}

export class FakeGainNode extends FakeNode {
  gain = new FakeAudioParam();
  constructor() {
    super('gain');
    this.gain.value = 1;
  }
}

export class FakeBiquadFilterNode extends FakeNode {
  type: BiquadFilterType = 'lowpass';
  readonly Q = new FakeAudioParam();
  readonly frequency = new FakeAudioParam();
  constructor() {
    super('biquad');
    this.Q.value = 1;
    this.frequency.value = 1000;
  }
}

export class FakeOscillatorNode extends FakeNode {
  type: OscillatorType = 'sine';
  readonly frequency = new FakeAudioParam();
  readonly detune = new FakeAudioParam();
  started = false;
  stopped = false;

  constructor() {
    super('oscillator');
    this.frequency.value = 440;
    this.detune.value = 0;
  }

  start(at?: number) {
    this.started = true;
    this.startAt = at ?? 0;
  }

  stop(at?: number) {
    this.stopped = true;
    this.stopAt = at;
  }

  startAt = 0;
  stopAt?: number;
}

export class FakeBufferSourceNode extends FakeNode {
  buffer: AudioBuffer | null = null;
  loop = false;
  readonly playbackRate = new FakeAudioParam();
  started = false;
  stopped = false;
  startOffset = 0;

  constructor() {
    super('bufferSource');
    this.playbackRate.value = 1;
  }

  start(at?: number, offset?: number) {
    this.started = true;
    this.startAt = at ?? 0;
    this.startOffset = offset ?? 0;
  }

  stop(at?: number) {
    this.stopped = true;
    this.stopAt = at;
  }

  startAt = 0;
  stopAt?: number;
}

export class FakeAudioBuffer {
  readonly length: number;
  readonly sampleRate: number;
  readonly numberOfChannels: number;
  readonly duration: number;

  constructor(length: number, sampleRate: number) {
    this.length = length;
    this.sampleRate = sampleRate;
    this.numberOfChannels = 1;
    this.duration = length / sampleRate;
  }

  getChannelData(channel: number) {
    void channel;
    return new Float32Array(this.length);
  }
}

export class FakeAudioContext {
  readonly sampleRate = 48000;
  currentTime = 1;
  readonly destination = new FakeGainNode();
  readonly nodes: FakeNode[] = [];
  readonly buffers: FakeAudioBuffer[] = [];

  createGain() {
    const node = new FakeGainNode();
    this.nodes.push(node);
    return node as unknown as GainNode;
  }

  createBiquadFilter() {
    const node = new FakeBiquadFilterNode();
    this.nodes.push(node);
    return node as unknown as BiquadFilterNode;
  }

  createOscillator() {
    const node = new FakeOscillatorNode();
    this.nodes.push(node);
    return node as unknown as OscillatorNode;
  }

  createBufferSource() {
    const node = new FakeBufferSourceNode();
    this.nodes.push(node);
    return node as unknown as AudioBufferSourceNode;
  }

  createBuffer(_channels: number, length: number, sampleRate: number) {
    const buffer = new FakeAudioBuffer(length, sampleRate);
    this.buffers.push(buffer);
    return buffer as unknown as AudioBuffer;
  }
}

export const createVoiceFakeContext = () => new FakeAudioContext();