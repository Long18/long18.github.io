export type ExploreMapPan = { x: number; y: number };

export type ExploreMapController = {
  pan: ExploreMapPan;
  panGoal: ExploreMapPan;
  velocity: ExploreMapPan;
  zoomHalf: number;
  zoomGoal: number;
  entryElapsed: number;
  selectedIndex: number | null;
  stick: { x: number; y: number };
  step: (dt: number, reducedMotion: boolean, viewport: { w: number; h: number; aspect: number }, mapW: number, mapH: number) => number;
  screenOf: (mapX: number, mapY: number, viewport: { w: number; h: number }, framingMul: number) => { x: number; y: number };
  pickAt: (px: number, py: number, sites: Array<{ x: number; y: number }>, viewport: { w: number; h: number }, framingMul: number) => number | null;
  pointerDown: (x: number, y: number) => void;
  pointerMove: (x: number, y: number) => void;
  pointerUp: () => { lastX: number; lastY: number; moved: boolean } | null;
  wheel: (deltaY: number, clientX: number, clientY: number, viewport: { w: number; h: number; aspect: number }) => void;
  bindCommands: () => () => void;
  reset: () => void;
};