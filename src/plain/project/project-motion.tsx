import { useInRouterContext } from 'react-router';

import { useArrival } from './use-arrival';
import { useDrift } from './use-drift';
import { useNextFlight } from './use-next-flight';

/** Project page motion: gallery drift, arrival, and the next-project flight. Renders nothing. */
export function ProjectMotion() {
  useDrift();
  useArrival();
  return useInRouterContext() ? <NextFlight /> : null;
}

function NextFlight() {
  useNextFlight();
  return null;
}
