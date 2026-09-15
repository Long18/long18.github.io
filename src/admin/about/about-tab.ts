export const ABOUT_TABS = ['profile', 'experience', 'education', 'skills'] as const;

export type AboutTab = (typeof ABOUT_TABS)[number];

export function parseAboutTab(raw: string | null): AboutTab {
  if (raw && (ABOUT_TABS as readonly string[]).includes(raw)) {
    return raw as AboutTab;
  }
  return 'profile';
}