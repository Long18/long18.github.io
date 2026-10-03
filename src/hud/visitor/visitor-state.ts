import { useEffect, useState } from 'react';

export const PORTFOLIO_VISITOR_EVENT = 'portfolio:visitor';

export type PortfolioVisitorDetail = {
  level: number;
  xp: number;
  /** XP threshold for the next level; 0 at max level. */
  next: number;
  awarded?: number;
};

export type VisitorEventDetail = PortfolioVisitorDetail;

export function toVisitorSnapshot(
  detail: PortfolioVisitorDetail | null | undefined,
): PortfolioVisitorDetail | null {
  if (detail === null || detail === undefined || detail.level < 1) {
    return null;
  }
  return detail;
}

export function dispatchVisitorState(detail: VisitorEventDetail): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(
    new CustomEvent<VisitorEventDetail>(PORTFOLIO_VISITOR_EVENT, { detail }),
  );
}

export function subscribeVisitorState(
  listener: (detail: VisitorEventDetail | null) => void,
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const handler = (event: Event) => {
    const custom = event as CustomEvent<VisitorEventDetail>;
    listener(custom.detail ?? null);
  };
  window.addEventListener(PORTFOLIO_VISITOR_EVENT, handler);
  return () => window.removeEventListener(PORTFOLIO_VISITOR_EVENT, handler);
}

export function useVisitorState(): VisitorEventDetail | null {
  const [detail, setDetail] = useState<VisitorEventDetail | null>(null);

  useEffect(() => subscribeVisitorState(setDetail), []);

  return detail;
}