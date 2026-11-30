export type ArchiveReplacement = { old: string; value: string; before?: string; after?: string };

export type ArchiveProfile = {
  full_name: string;
  email: string;
  phone?: string | null;
  birthday?: string | null;
  location: string;
  links?: { label: string; url: string | null }[];
};

export const archiveProfileMap: {
  old: string;
  value: (profile: ArchiveProfile) => string | null | undefined;
  before?: string;
  after?: string;
}[];

export function archiveReplacements(profile: ArchiveProfile): ArchiveReplacement[];
