export type ParamEvent =
  | { type: 'set'; time: number; value: number }
  | { type: 'linear'; time: number; value: number; end: number }
  | { type: 'exp'; time: number; value: number; end: number };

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

  setTargetAtTime(value: number) {
    this.value = value;
  }
}

export class FakeNode {
  readonly connections: FakeNode[] = [];
  readonly nodeType: string;
  disconnected = false;

  constructor(nodeType: string) {
    this.nodeType = nodeType;
  }

  connect(dest: FakeNode | FakeAudioContext) {
    const target = dest instanceof FakeAudioContext ? dest.destination : dest;
    this.connections.push(target);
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
  }
}

export class FakeBiquadFilterNode extends FakeNode {
  type = 'lowpass';
  readonly Q = new FakeAudioParam();
  readonly frequency = new FakeAudioParam();
  constructor() {
    super('biquad');
    this.Q.value = 1;
    this.frequency.value = 22050;
  }
}

export class FakeDynamicsCompressorNode extends FakeNode {
  constructor() {
    super('compressor');
  }
}

export class FakeAudioDestinationNode extends FakeNode {
  constructor() {
    super('destination');
  }
}

export class FakeAudioContext {
  readonly sampleRate = 48000;
  currentTime = 0;
  state: AudioContextState = 'running';
  readonly destination = new FakeAudioDestinationNode();
  readonly nodes: FakeNode[] = [];
  readonly suspendCalls: number[] = [];
  readonly resumeCalls: number[] = [];
  closed = false;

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

  createDynamicsCompressor() {
    const node = new FakeDynamicsCompressorNode();
    this.nodes.push(node);
    return node as unknown as DynamicsCompressorNode;
  }

  suspend() {
    this.suspendCalls.push(this.currentTime);
    this.state = 'suspended';
    return Promise.resolve();
  }

  resume() {
    this.resumeCalls.push(this.currentTime);
    this.state = 'running';
    return Promise.resolve();
  }

  close() {
    this.closed = true;
    this.state = 'closed';
    return Promise.resolve();
  }
}

export const createFakeAudioContext = () => new FakeAudioContext();