import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { SnapshotLocale } from '../../content/snapshot/resolve-i18n';
import type { QualityTier } from '../core/quality/quality-manager';
import type { Intent } from '../core/snapshot';
import type { DisposalTracker } from './disposal-tracker';

/** What every stage component gets. Stages read it; the host owns it. */
export type StageContext = {
  snapshot: ContentSnapshot;
  locale: SnapshotLocale;
  tier: QualityTier;
  reducedMotion: boolean;
  narrow: boolean;
  tracker: DisposalTracker;
  send: (intent: Intent) => void;
};
