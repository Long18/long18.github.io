export const funnelText = {
  title: 'Conversion funnel',
  loading: 'Loading funnel…',
  error: 'Could not load the funnel.',
  empty: 'No sessions in this range.',
  summary: (start: string, completed: string, overall: string) =>
    `${start} visitors at start · ${completed} completed · ${overall} overall conversion`,
  colStep: 'Step',
  colName: 'Name',
  colVisitors: 'Visitors',
  colBar: 'Share of step 1',
  colConversion: 'Conversion',
  colDropOff: 'Drop-off',
  none: '–',
};
