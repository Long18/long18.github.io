import { useLayoutEffect } from 'react';
import { useInRouterContext } from 'react-router';

import { flightPending, settleFlight, unlockInput, whenHeroReady } from './next-flight';
import { useArrival } from './use-arrival';
import { useDrift } from './use-drift';
import { useNextFlight } from './use-next-flight';

/** Port's project-page motion: gallery drift, arrival, next-project flight. Renders nothing. */
export function ProjectMotion() {
  useLayoutEffect(() => {
    if (!flightPending()) return;
    scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const flight = document.querySelector<HTMLElement>('.flight');
    const hero = document.querySelector<HTMLElement>('.frame--hero');
    if (flight && hero) {
      flight.getAnimations().forEach((animation) => animation.cancel());
      const box = hero.getBoundingClientRect();
      Object.assign(flight.style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        transform: 'none',
      });
    }
    // Input comes back once the new hero has loaded, not when the veil lifts.
    if (hero) whenHeroReady(hero, unlockInput);
    else unlockInput();
    const veil = document.querySelector<HTMLElement>('.flight-veil');
    const nodes = [veil, flight].filter((node): node is HTMLElement => Boolean(node));
    if (!veil) {
      settleFlight(nodes);
      return;
    }
    veil.classList.remove('is-on');
    const done = () => settleFlight(nodes);
    veil.addEventListener('transitionend', done, { once: true });
    window.setTimeout(done, 700);
  }, []);
  useDrift();
  useArrival();
  return useInRouterContext() ? <NextFlight /> : null;
}

function NextFlight() {
  useNextFlight();
  return null;
}
