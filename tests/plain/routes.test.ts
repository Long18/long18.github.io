import { describe, expect, it } from 'vitest';

import {
  localePath,
  plainNavRouteIds,
  routePath,
} from '../../src/plain/routes';

describe('plain routes', () => {
  it('maps D22 URLs for English', () => {
    expect(routePath('home', 'en')).toBe('/');
    expect(routePath('about', 'en')).toBe('/about/');
    expect(routePath('projects', 'en')).toBe('/projects/');
    expect(routePath('project', 'en', 'heroic-defense')).toBe(
      '/projects/heroic-defense/',
    );
    expect(routePath('contact', 'en')).toBe('/contact/');
    expect(routePath('versions', 'en')).toBe('/versions/');
  });

  it('maps D22 URLs for Vietnamese', () => {
    expect(routePath('home', 'vi')).toBe('/vi/');
    expect(routePath('about', 'vi')).toBe('/vi/about/');
    expect(routePath('projects', 'vi')).toBe('/vi/projects/');
    expect(routePath('project', 'vi', 'heroic-defense')).toBe(
      '/vi/projects/heroic-defense/',
    );
    expect(routePath('contact', 'vi')).toBe('/vi/contact/');
    expect(routePath('versions', 'vi')).toBe('/vi/versions/');
  });

  it('localePath prefixes /vi for Vietnamese only', () => {
    expect(localePath('en', '/about')).toBe('/about/');
    expect(localePath('vi', '/about')).toBe('/vi/about/');
    expect(localePath('vi', '/')).toBe('/vi/');
  });

  it('exposes every nav page except project slug routes', () => {
    expect(plainNavRouteIds).not.toContain('project');
    expect(plainNavRouteIds).toHaveLength(5);
  });
});