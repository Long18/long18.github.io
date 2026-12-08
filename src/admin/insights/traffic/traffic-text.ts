const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

export const trafficText = {
  allMediums: 'All mediums',
  mediumAria: 'Medium',
  clearFilters: 'Clear filters',
  filterBy: (key: string) => `Show only ${key}`,
  openSessions: (key: string) => `Open sessions that viewed ${key}`,
  openCountry: (key: string) => `Open sessions from ${key}`,
  // Daily chart
  dailyTitle: 'Visits per day',
  dailySub: 'Yellow: this range · grey: the same day of the range before',
  dailyAria: 'Visits per day',
  metricAria: 'What the chart counts',
  sessions: 'Sessions',
  visitors: 'Visitors',
  dailySummary: (total: number, unit: string, active: number, days: number, busiest: string | null) =>
    `${plural(total, unit, `${unit}s`)} · visits on ${active} of ${days} days${busiest ? ` · busiest ${busiest}` : ''}`,
  dailyEmpty: 'No visits in this range yet. Quiet days still show as empty columns.',
  dayReadout: (label: string, value: number, unit: string, previous: number | null) =>
    `${label}: ${plural(value, unit, `${unit}s`)}${previous === null ? '' : ` · ${previous.toLocaleString('en-US')} the range before`}`,
  today: 'Today',
  dailyMissing: 'The daily chart and places need the database update 20261208120000 on this project.',
  // Places
  placesTitle: 'Where visitors are',
  placesSub: 'Country from every visit; city only with Experience consent',
  placesAria: 'Countries or cities',
  countries: 'Countries',
  cities: 'Cities',
  placesHead: (countries: number, located: number, sessions: number) =>
    `${plural(countries, 'country', 'countries')} · ${located.toLocaleString('en-US')} of ${plural(sessions, 'visit', 'visits')} placed`,
  placesEmpty: 'No visit in this range has a place yet.',
  // Breakdowns
  languagesSub: 'Share of sessions with a language',
};
