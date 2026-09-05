export type HoldGate = {
  kind: 'hold';
  duration: number;
};

export type ClickGate = {
  kind: 'click';
};

export type AutoGate = {
  kind: 'auto';
  threshold: number;
};

export type GateKind = HoldGate | ClickGate | AutoGate;

export function holdGate(duration: number): HoldGate {
  return { kind: 'hold', duration };
}

export function clickGate(): ClickGate {
  return { kind: 'click' };
}

export function autoGate(threshold: number): AutoGate {
  return { kind: 'auto', threshold };
}

export function autoGateMet(localProgress: number, gate: AutoGate): boolean {
  return localProgress >= gate.threshold;
}

export function clickGateMet(clicked: boolean): boolean {
  return clicked;
}