import { describe, expect, it } from 'vitest';

import { projectLinksSchema } from '../../src/content/schema';

describe('project links', () => {
  it('reads rows saved before the App Store link existed', () => {
    expect(projectLinksSchema.parse({ store: null, site: null, source: null, video: null }).appStore).toBeNull();
  });
});
