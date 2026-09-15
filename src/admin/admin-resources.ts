import type { ResourceProps } from '@refinedev/core';

const names = [
  'project',
  'category',
  'profile',
  'experience',
  'education',
  'skill',
  'site_text',
  'stage_content',
] as const;

export type AdminResourceName = (typeof names)[number];

export const ADMIN_RESOURCE_NAMES: readonly AdminResourceName[] = names;

export const adminResources: ResourceProps[] = names.map((name) => ({
  name,
  list: `/admin/${name}`,
}));