/** Minimal Web Audio API mock for Node.js test environment. */
/* eslint-disable @typescript-eslint/no-unused-vars */

class MockAudioParam {
  value: number;
  constructor(value: number = 0) {
    this.value = value;
  }
  setTargetAtTime(target: number, _time: number, _timeConstant: number) {
    this.value = target;
  }
  setValueAtTime(value: number, _time: number) {
    this.value = value;
  }
  linearRampToValueAtTime(value: number, _time: number) {
    this.value = value;
  }
  exponentialRampToValueAtTime(value: number, _time: number) {
    this.value = value;
  }
  cancelScheduledValues(_time: number) {}
}

class MockAudioNode {
  connect(_destination: MockAudioNode, _output?: number, _input?: number): MockAudioNode {
    return _destination;
  }
  disconnect(_destination?: MockAudioNode | number, _output?: number, _input?: number) {}
}

class MockGainNode extends MockAudioNode {
  gain: MockAudioParam;
  constructor() {
    super();
    this.gain = new MockAudioParam(1);
  }
}

class MockBiquadFilterNode extends MockAudioNode {
  type: BiquadFilterType = 'lowpass';
  frequency: MockAudioParam;
  Q: MockAudioParam;
  detune: MockAudioParam;
  gain: MockAudioParam;
  constructor() {
    super();
    this.frequency = new MockAudioParam(350);
    this.Q = new MockAudioParam(1);
    this.detune = new MockAudioParam(0);
    this.gain = new MockAudioParam(0);
  }
}

class MockOscillatorNode extends MockAudioNode {
  type: OscillatorType = 'sine';
  frequency: MockAudioParam;
  detune: MockAudioParam;
  constructor() {
    super();
    this.frequency = new MockAudioParam(440);
    this.detune = new MockAudioParam(0);
  }
  start(_when?: number) {}
  stop(_when?: number) {}
}

class MockAudioDestinationNode extends MockAudioNode {
  maxChannelCount = 2;
  channelCount = 2;
  channelCountMode: ChannelCountMode = 'max';
  channelInterpretation: ChannelInterpretation = 'speakers';
}

class MockAudioContext {
  state: AudioContextState = 'running';
  sampleRate = 44100;
  currentTime = 0;
  destination = new MockAudioDestinationNode();
  listener = { positionX: new MockAudioParam(), positionY: new MockAudioParam(), positionZ: new MockAudioParam() };

  createGain(): MockGainNode {
    return new MockGainNode();
  }
  createBiquadFilter(): MockBiquadFilterNode {
    return new MockBiquadFilterNode();
  }
  createOscillator(): MockOscillatorNode {
    return new MockOscillatorNode();
  }
  createBuffer(_channels: number, length: number, _sampleRate: number) {
    const data = new Float32Array(length);
    return {
      length,
      sampleRate: this.sampleRate,
      numberOfChannels: _channels,
      getChannelData: () => data,
      copyFromChannel: () => {},
      copyToChannel: () => {},
    };
  }
  createBufferSource() {
    let onended: (() => void) | null = null;
    const source = {
      buffer: null as AudioBuffer | null,
      connect: () => {},
      disconnect: () => {},
      start: () => {
        // Synchronously call onended for tests
        if (onended) onended();
      },
      stop: () => {},
      get onended() {
        return onended;
      },
      set onended(fn: (() => void) | null) {
        onended = fn;
      },
    };
    return source;
  }
  decodeAudioData(_audioData: ArrayBuffer) {
    return Promise.resolve({ length: 1, sampleRate: this.sampleRate, numberOfChannels: 1 });
  }
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
  suspend(): Promise<void> {
    this.state = 'suspended';
    return Promise.resolve();
  }
  close(): Promise<void> {
    this.state = 'closed';
    return Promise.resolve();
  }
}

const g = globalThis as Record<string, unknown>;
g.AudioContext = MockAudioContext;
g.GainNode = MockGainNode;
g.BiquadFilterNode = MockBiquadFilterNode;
g.OscillatorNode = MockOscillatorNode;
g.AudioNode = MockAudioNode;
g.AudioDestinationNode = MockAudioDestinationNode;

// Cleanup between tests
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
