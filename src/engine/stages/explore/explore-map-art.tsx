// Original line art on a 1600 x 1000 sheet: a river, three roads, a few blocks and tree clusters.
const ROADS = [
  'M -20 620 C 260 560, 420 700, 700 640 S 1180 520, 1620 600',
  'M 520 -20 C 560 200, 470 380, 560 560 S 640 860, 600 1020',
  'M 980 -20 C 1000 160, 1120 300, 1100 470 S 1020 760, 1160 1020',
];
const RIVER = 'M 1620 120 C 1400 180, 1300 80, 1150 170 S 900 320, 760 260 S 420 120, 260 230 S 60 380, -20 330';
const BLOCKS: Array<[number, number, number, number]> = [
  [150, 420, 190, 110], [690, 380, 150, 120], [1180, 330, 200, 100],
  [250, 740, 160, 150], [760, 720, 180, 130], [1260, 700, 210, 160],
];
const TREES: Array<[number, number]> = [
  [120, 110], [170, 150], [90, 170], [700, 120], [745, 90], [1400, 420], [1450, 460], [1360, 470],
  [430, 860], [470, 900], [980, 880], [1030, 840], [1500, 880], [80, 860], [880, 520], [330, 560],
];
const WAVES = [
  'M 1280 230 q 20 -12 40 0 t 40 0',
  'M 980 290 q 20 -12 40 0 t 40 0',
  'M 560 250 q 20 -12 40 0 t 40 0',
  'M 300 300 q 20 -12 40 0 t 40 0',
];

/** The map sheet; ink strokes go through the shared `#ink-wobble` filter (dropped on tier low in CSS). */
export function ExploreMapArt() {
  return (
    <svg className="explore-map__art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="explore-map__ink">
        <path className="explore-map__river" d={RIVER} />
        {WAVES.map((d) => (
          <path key={d} className="explore-map__line" d={d} />
        ))}
        {ROADS.map((d) => (
          <g key={d}>
            <path className="explore-map__road" d={d} />
            <path className="explore-map__road-mid" d={d} />
          </g>
        ))}
        {BLOCKS.map(([x, y, w, h]) => (
          <g key={`${x}-${y}`}>
            <rect className="explore-map__block" x={x} y={y} width={w} height={h} rx={14} />
            <path className="explore-map__line" d={`M ${x + 20} ${y + h - 18} l ${w * 0.35} ${-h * 0.5} M ${x + w * 0.45} ${y + h - 18} l ${w * 0.35} ${-h * 0.5}`} />
          </g>
        ))}
        {TREES.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <path className="explore-map__line" d={`M ${x} ${y + 18} v 22`} />
            <circle className="explore-map__tree" cx={x} cy={y} r={24} />
          </g>
        ))}
      </g>
    </svg>
  );
}
