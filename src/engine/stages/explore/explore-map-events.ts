export type ExploreMapHoverDetail = { index: number | null; x: number; y: number };
export type ExploreMapSelectDetail = { index: number | null };
export type ExploreMapMarkerDetail = { x: number; y: number };
export type ExploreMapOpenDetail = { id: string };

const HOVER = 'portfolio:explore-hover';
const SELECT = 'portfolio:explore-select';
const MARKER = 'portfolio:explore-marker';
const COMMAND = 'portfolio:explore';
const ENTER = 'portfolio:explore-enter';
const OPEN = 'portfolio:explore-open';

export type ExploreMapCommand =
  | { command: 'next' }
  | { command: 'prev' }
  | { command: 'zoom-in' }
  | { command: 'zoom-out' }
  | { command: 'select'; index: number | null }
  | { command: 'filter'; value: string };

export function emitExploreHover(detail: ExploreMapHoverDetail): void {
  window.dispatchEvent(new CustomEvent(HOVER, { detail }));
}

export function emitExploreSelect(detail: ExploreMapSelectDetail): void {
  window.dispatchEvent(new CustomEvent(SELECT, { detail }));
}

export function emitExploreMarker(detail: ExploreMapMarkerDetail): void {
  window.dispatchEvent(new CustomEvent(MARKER, { detail }));
}

export function emitExploreEnter(): void {
  window.dispatchEvent(new CustomEvent(ENTER));
}

export function sendExploreCommand(detail: ExploreMapCommand): void {
  window.dispatchEvent(new CustomEvent(COMMAND, { detail }));
}

export function onExploreCommand(handler: (detail: ExploreMapCommand) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapCommand>).detail);
  window.addEventListener(COMMAND, fn);
  return () => window.removeEventListener(COMMAND, fn);
}

export function onExploreHover(handler: (detail: ExploreMapHoverDetail) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapHoverDetail>).detail);
  window.addEventListener(HOVER, fn);
  return () => window.removeEventListener(HOVER, fn);
}

export function onExploreSelect(handler: (detail: ExploreMapSelectDetail) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapSelectDetail>).detail);
  window.addEventListener(SELECT, fn);
  return () => window.removeEventListener(SELECT, fn);
}

export function onExploreMarker(handler: (detail: ExploreMapMarkerDetail) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapMarkerDetail>).detail);
  window.addEventListener(MARKER, fn);
  return () => window.removeEventListener(MARKER, fn);
}
export function emitExploreOpen(detail: ExploreMapOpenDetail): void {
  window.dispatchEvent(new CustomEvent(OPEN, { detail }));
}

export function onExploreOpen(handler: (detail: ExploreMapOpenDetail) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapOpenDetail>).detail);
  window.addEventListener(OPEN, fn);
  return () => window.removeEventListener(OPEN, fn);
}
