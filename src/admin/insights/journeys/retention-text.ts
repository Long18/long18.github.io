export const retentionText = {
  title: 'Weekly retention',
  loading: 'Loading retention…',
  error: 'Could not load retention.',
  empty: 'No cohorts in this range.',
  colCohort: 'Cohort',
  colSize: 'Size',
  colWeek: (n: number) => `Week ${n}`,
  notStarted: 'Not started yet',
  visitors: (n: string) => `${n} visitors`,
  none: '–',
  help:
    'Each row is the visitors first seen in that week. Week 0 is that week itself; later weeks show the share who came back. A darker cell means a higher rate; empty cells are weeks that have not started.',
};
