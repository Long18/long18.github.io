/** The road is y = 75 + 15 sin(2 pi x) on a 1000 x 120 sheet; timeline.css uses the same curve for the characters' feet. */
export const ROAD_PATH = 'M0 75 L20 76.88 L40 78.73 L60 80.52 L80 82.23 L100 83.82 L120 85.27 L140 86.56 L160 87.66 L180 88.57 L200 89.27 L220 89.73 L240 89.97 L260 89.97 L280 89.73 L300 89.27 L320 88.57 L340 87.66 L360 86.56 L380 85.27 L400 83.82 L420 82.23 L440 80.52 L460 78.73 L480 76.88 L500 75.00 L520 73.12 L540 71.27 L560 69.48 L580 67.77 L600 66.18 L620 64.73 L640 63.44 L660 62.34 L680 61.43 L700 60.73 L720 60.27 L740 60.03 L760 60.03 L780 60.27 L800 60.73 L820 61.43 L840 62.34 L860 63.44 L880 64.73 L900 66.18 L920 67.77 L940 69.48 L960 71.27 L980 73.12 L1000 75.00';

/** Road height at `x01` (0..1 along the track) as a fraction of the track height; the signs' CSS and the cast both read it, so feet stay on the ink. */
export const roadY = (x01: number) => (75 + 15 * Math.sin(2 * Math.PI * x01)) / 120;
