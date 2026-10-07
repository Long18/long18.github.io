export type TrendTone = 'up' | 'down' | 'flat';

export function trendPercent(current: number, previous: number): { text: string; tone: TrendTone } {
  if (current === 0 && previous === 0) {
    return { text: '+0%', tone: 'flat' };
  }
  if (previous <= 0) {
    return { text: '+100%', tone: 'up' };
  }
  const delta = ((current - previous) / previous) * 100;
  const rounded = Math.round(delta);
  if (rounded === 0) {
    return { text: '+0%', tone: 'flat' };
  }
  const sign = rounded > 0 ? '+' : '';
  return { text: `${sign}${rounded}%`, tone: rounded > 0 ? 'up' : 'down' };
}

export function trendClassName(tone: TrendTone): string {
  if (tone === 'down') return 'trend trend--down';
  return 'trend trend--up';
}