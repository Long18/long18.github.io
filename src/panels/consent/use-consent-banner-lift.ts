import { useEffect, type RefObject } from 'react';

import { useNarrowViewport } from '../explore/use-narrow-viewport';

export function useConsentBannerLift(
  bannerRef: RefObject<HTMLElement | null>,
  liftTargetRef: RefObject<HTMLElement | null> | undefined,
  visible: boolean,
): void {
  const narrow = useNarrowViewport();

  useEffect(() => {
    const target = liftTargetRef?.current ?? null;
    const sync = () => {
      const height =
        visible && narrow && bannerRef.current
          ? bannerRef.current.offsetHeight
          : 0;
      const px = height > 0 ? `${height}px` : '0px';
      if (target) {
        target.style.setProperty('--consent-dock-lift', px);
      } else {
        document.documentElement.style.setProperty('--consent-dock-lift', px);
      }
    };
    sync();
    const banner = bannerRef.current;
    if (!banner || typeof ResizeObserver === 'undefined') {
      return () => {
        if (target) {
          target.style.removeProperty('--consent-dock-lift');
        } else {
          document.documentElement.style.removeProperty('--consent-dock-lift');
        }
      };
    }
    const observer = new ResizeObserver(sync);
    observer.observe(banner);
    return () => {
      observer.disconnect();
      if (target) {
        target.style.removeProperty('--consent-dock-lift');
      } else {
        document.documentElement.style.removeProperty('--consent-dock-lift');
      }
    };
  }, [bannerRef, liftTargetRef, narrow, visible]);
}