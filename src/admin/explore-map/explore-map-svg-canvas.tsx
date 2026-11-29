import { useRef, useState } from 'react';

import type { ExploreMapProp, ExploreMapZone } from '../../content/schema';
import { clientToMapUv } from './explore-map-uv';

type PinLabel = { projectId: string; title: string; u: number; v: number };

type ExploreMapSvgCanvasProps = {
  zones: ExploreMapZone[];
  roads: [number, number][][];
  props: ExploreMapProp[];
  pins: PinLabel[];
  onPinMove: (projectId: string, uv: { u: number; v: number }) => void;
};

const PROP_GLYPH: Record<ExploreMapProp['kind'], string> = {
  tree: '🌲',
  house: '🏠',
  rock: '●',
  water: '◌',
};

export function ExploreMapSvgCanvas({
  zones,
  roads,
  props,
  pins,
  onPinMove,
}: ExploreMapSvgCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragId || !svgRef.current) return;
    const uv = clientToMapUv(svgRef.current, event.clientX, event.clientY);
    onPinMove(dragId, uv);
  };

  const endDrag = () => setDragId(null);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1 1"
      preserveAspectRatio="xMidYMid meet"
      className="explore-map-canvas"
      style={{ width: '100%', maxWidth: 'var(--size-admin-map)', border: '2px solid var(--ink)', background: 'var(--color-map-paper)' }}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
    >
      {zones.map((zone) => (
        <polygon
          key={zone.id}
          points={zone.polygon.map(([u, v]) => `${u},${v}`).join(' ')}
          fill={zone.color}
          stroke="var(--ink)"
          strokeWidth={0.004}
        />
      ))}
      {roads.map((road, i) => (
        <polyline
          key={`road-${i}`}
          points={road.map(([u, v]) => `${u},${v}`).join(' ')}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={0.008}
          strokeLinecap="round"
        />
      ))}
      {props.map((prop, i) => (
        <text
          key={`prop-${i}`}
          x={prop.u}
          y={prop.v}
          fontSize={0.035 * prop.scale}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {PROP_GLYPH[prop.kind]}
        </text>
      ))}
      {pins.map((pin) => (
        <g
          key={pin.projectId}
          transform={`translate(${pin.u}, ${pin.v})`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragId(pin.projectId);
          }}
          style={{ cursor: 'grab' }}
        >
          <circle r={0.018} fill="var(--accent)" stroke="var(--ink)" strokeWidth={0.003} />
          <title>{pin.title}</title>
        </g>
      ))}
    </svg>
  );
}