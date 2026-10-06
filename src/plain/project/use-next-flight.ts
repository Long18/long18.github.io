import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

import { reducedMotion } from './media-steps';
import { flightPending, lockInput, parkFlight } from './next-flight';

/** The next-project cover flies into the hero's place, then that project opens in this page (Port rule 22). */
export function useNextFlight() {
  const navigate = useNavigate();
  useEffect(() => {
    const next = document.querySelector<HTMLAnchorElement>('a.next');
    const cover = next?.querySelector<HTMLElement>('.frame');
    const hero = document.querySelector<HTMLElement>('.frame--hero');
    if (!next || !cover || !hero) return;
    const onClick = (event: MouseEvent) => {
      if (reducedMotion() || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (flightPending()) return;
      event.preventDefault();
      lockInput();
      const from = cover.getBoundingClientRect();
      // The next page opens at the top, so its hero sits where this one sits at scroll 0.
      const to = hero.getBoundingClientRect();
      const flight = document.createElement('div');
      flight.className = 'flight';
      const picture = cover.querySelector('img, video');
      if (picture) flight.append(picture.cloneNode(true));
      else flight.append(cover.cloneNode(true));
      const veil = document.createElement('div');
      veil.className = 'flight-veil';
      Object.assign(flight.style, {
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`,
      });
      document.body.append(veil, flight);
      parkFlight([veil, flight]);
      requestAnimationFrame(() => veil.classList.add('is-on'));
      const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--duration-arrive')) || 900;
      const path = next.getAttribute('href') || next.pathname;
      const go = () => flushSync(() => navigate(path));
      // Grow the frame itself. Scaling the element zoomed the bitmap, then the real hero snapped in.
      flight
        .animate(
          [
            { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` },
            {
              left: `${to.left}px`,
              top: `${to.top + scrollY}px`,
              width: `${to.width}px`,
              height: `${to.height}px`,
            },
          ],
          { duration, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
        )
        .finished.then(go, go);
    };
    next.addEventListener('click', onClick);
    return () => next.removeEventListener('click', onClick);
  }, [navigate]);
}
