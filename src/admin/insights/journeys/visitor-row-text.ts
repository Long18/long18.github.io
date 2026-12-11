export const visitorRowText = {
  today: 'Today',
  now: 'Now',
  earlier: (n: number) => `+${n} earlier`,
  stripAria: (shown: number, window: string) => `${shown} visit${shown === 1 ? '' : 's'} in the last ${window}`,
  dotTitle: (when: string, events: number) => `${when} · ${events} event${events === 1 ? '' : 's'}`,
  counts: (visits: number, events: number) =>
    `${visits} visit${visits === 1 ? '' : 's'} · ${events} event${events === 1 ? '' : 's'}`,
  liveNow: 'Live now',
  anonymous: 'Anonymous',
  signedIn: 'Signed in',
  unknownPlace: 'Unknown place',
  device: { mobile: 'Phone', tablet: 'Tablet', desktop: 'Desktop' } as Record<string, string>,
};
