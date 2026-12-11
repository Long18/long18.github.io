import { adminText } from '../admin-text';

/** Top-level admin section routes shared by the chrome tabs and the sidebar. */
export const sectionLinks = [
  { to: '/admin', label: adminText.sections.overview, end: true, id: 'overview' },
  { to: '/admin/projects', label: adminText.sections.projects, end: false, id: 'projects' },
  { to: '/admin/media', label: adminText.sections.media, end: false, id: 'media' },
  { to: '/admin/about', label: adminText.sections.about, end: false, id: 'about' },
  { to: '/admin/story', label: adminText.sections.story, end: false, id: 'story' },
  { to: '/admin/insights', label: adminText.sections.insights, end: false, id: 'insights' },
  { to: '/admin/game-design', label: adminText.sections.gameDesign, end: false, id: 'game-design' },
  { to: '/admin/audit', label: adminText.sections.audit, end: false, id: 'audit' },
] as const;

export type SectionLinkId = (typeof sectionLinks)[number]['id'];
