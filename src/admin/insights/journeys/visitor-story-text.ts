/** Labels for the visitor story: one sentence per step. */
export const visitorStoryText = {
  title: 'What they did',
  hint: 'One card per visit, newest first. Each step shows when it happened and how long the visitor stayed on it.',
  empty: 'No steps recorded in this visit.',
  visit: (n: number, date: string, duration: string) => `Visit ${n} · ${date} · ${duration}`,
  home: 'home',
  project: (slug: string) => `project ${slug}`,
  opened: (page: string) => `Opened ${page}`,
  stage: (stage: string) => `Watched the ${stage} stage`,
  jumped: (stage: string) => `Jumped to the ${stage} stage`,
  gate: 'Passed the gate and started the experience',
  projectOpened: (slug: string, quick: boolean) => (quick ? `Quick look at ${slug}` : `Opened project ${slug}`),
  section: (section: string) => `Read section “${section}”`,
  link: (kind: string, project: string | null, host: string | null) =>
    `Clicked the ${kind} link${project ? ` of ${project}` : ''}${host ? ` (${host})` : ''}`,
  contact: 'Opened the email contact',
  leftStage: (stage: string, pct: number) => `Left or switched tab at the ${stage} stage, ${pct}% through`,
  leftPage: (page: string, pct: number | null) =>
    pct === null ? `Left or switched tab on ${page}` : `Left or switched tab on ${page}, scrolled ${pct}%`,
  stayed: (duration: string) => `stayed ${duration}`,
  details: 'Raw properties',
  direct: 'direct',
  from: (source: string) => `from ${source}`,
  on: (browser: string, os: string) => `${browser} on ${os}`,
};
