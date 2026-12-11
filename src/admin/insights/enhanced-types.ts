/**
 * Enhanced Insights Types
 * Extended types for funnel, retention, live log, and visitor journey
 */

export type FunnelStep = {
  step: string;
  count: number;
  rate: number;
  dropOff: number;
};

export type FunnelInsightsPayload = {
  from: string;
  to: string;
  steps: FunnelStep[];
};

export type RetentionPeriod = {
  period: number;
  periodStart: string;
  periodEnd: string;
  retained: number;
  rate: number;
};

export type RetentionCohort = {
  cohortStart: string;
  cohortEnd: string;
  cohortSize: number;
  periods: RetentionPeriod[];
};

export type RetentionInsightsPayload = {
  cohorts: RetentionCohort[];
};

export type LiveLogEvent = {
  id: string;
  sessionId: string;
  visitorId: string;
  userId: string | null;
  eventName: string;
  pagePath: string;
  properties: Record<string, unknown>;
  occurredAt: string;
  sessionStartedAt: string;
  sessionLandingPath: string;
  sessionDeviceType: string | null;
  sessionLocale: string | null;
  attributionSource: string | null;
  attributionMedium: string | null;
  attributionCampaign: string | null;
};

export type LiveLogPayload = {
  data: LiveLogEvent[];
};

export type VisitorJourneyTimelineEvent = {
  sessionId: string;
  sessionStartedAt: string;
  eventName: string;
  pagePath: string;
  properties: Record<string, unknown>;
  occurredAt: string;
  relativeSec: number;
  userState: 'anonymous' | 'authenticated';
};

export type VisitorJourneySession = {
  id: string;
  startedAt: string;
  lastSeenAt: string;
  landingPath: string;
  landingReferrer: string | null;
  entryLink: string;
  deviceType: string | null;
  deviceModel: string | null;
  locale: string | null;
  country: string | null;
  city: string | null;
  networkOrg: string | null;
  browser: string | null;
  os: string | null;
  viewport: string | null;
  timezone: string | null;
  eventCount: number;
};

export type VisitorJourneyAttribution = {
  firstUtmSource: string | null;
  firstUtmMedium: string | null;
  firstUtmCampaign: string | null;
  firstReferrer: string | null;
  firstLandingPath: string | null;
  firstSeenAt: string | null;
  lastUtmSource: string | null;
  lastUtmMedium: string | null;
  lastUtmCampaign: string | null;
  lastReferrer: string | null;
  lastLandingPath: string | null;
  lastSeenAt: string | null;
};

export type VisitorJourneyProfile = {
  displayName: string | null;
  avatarUrl: string | null;
  xpTotal: number;
  level: number;
};

export type VisitorJourneyPayload = {
  visitorId: string;
  userId: string | null;
  merged: boolean;
  mergedAt: string | null;
  profile: VisitorJourneyProfile | null;
  /** The name and picture the sign-in provider shared, from `owner_visitor_identities`; filled in by the client. */
  identity?: { email: string | null; name: string | null; avatarUrl: string | null } | null;
  attribution: VisitorJourneyAttribution | null;
  sessions: VisitorJourneySession[];
  timeline: VisitorJourneyTimelineEvent[];
};

export type EnhancedTrafficPayload = {
  sessions: number;
  uniqueVisitors: number;
  events: number;
  avgEventsPerSession: number;
  bounceRate: number;
  bySource: { key: string; value: number }[];
  byCampaign: { key: string; value: number }[];
  byMedium: { key: string; value: number }[];
  byDevice: { key: string; value: number }[];
  byLocale: { key: string; value: number }[];
  byPage: { key: string; value: number }[];
  signups: number;
  signupsBySource: { key: string; value: number }[];
  projectsViewed: number;
  avgSessionDurationSec: number;
  sources: string[];
  campaigns: string[];
  mediums: string[];
  devices: string[];
  locales: string[];
};

export type SessionMergedPayload = {
  session: {
    id: string;
    visitorId: string;
    userId: string | null;
    startedAt: string;
    lastSeenAt: string;
    landingPath: string;
    landingReferrer: string | null;
    entryLink: string;
    deviceType: string | null;
    locale: string | null;
    ipHash: string | null;
    userAgentHash: string | null;
    merged: boolean;
  };
  events: {
    id: string;
    eventName: string;
    pagePath: string;
    properties: Record<string, unknown>;
    occurredAt: string;
    userState: 'anonymous' | 'authenticated';
  }[];
  attribution: {
    firstUtmSource: string | null;
    firstUtmMedium: string | null;
    firstUtmCampaign: string | null;
    firstReferrer: string | null;
    firstLandingPath: string | null;
    firstSeenAt: string | null;
    lastUtmSource: string | null;
    lastUtmMedium: string | null;
    lastUtmCampaign: string | null;
    lastReferrer: string | null;
    lastLandingPath: string | null;
    lastSeenAt: string | null;
    mergedFromVisitorId: string | null;
    mergedAt: string | null;
  } | null;
  profile: {
    displayName: string | null;
    avatarUrl: string | null;
    xpTotal: number;
    level: number;
  } | null;
};