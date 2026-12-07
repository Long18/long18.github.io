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
  'explore_map',
  'explore_map_pins',
] as const;

export type AdminResourceName = (typeof names)[number];

export const ADMIN_RESOURCE_NAMES: readonly AdminResourceName[] = names;

export const adminResources: ResourceProps[] = names.map((name) => ({
  name,
  list: `/admin/${name}`,
}));