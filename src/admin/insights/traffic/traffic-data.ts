import {
  parseRankRows,
  parseStringList,
  topCampaignKey,
  type RankRow,
} from '../insights-helpers';

export type TrafficInsightsPayload = {
  sessions: number;
  events: number;
  shares: number;
  signups: number;
  topCampaign: string | null;
  bySource: RankRow[];
  byCampaign: RankRow[];
  byPage: RankRow[];
  signupsBySource: RankRow[];
  firstTouch: RankRow[];
  lastTouch: RankRow[];
  sources: string[];
  campaigns: string[];
};

export function mapTrafficPayload(raw: Record<string, unknown> | null): TrafficInsightsPayload | null {
  if (!raw) return null;
  const byCampaign = parseRankRows(raw.by_campaign);
  return {
    sessions: Number(raw.sessions) || 0,
    events: Number(raw.events) || 0,
    shares: Number(raw.shares) || 0,
    signups: Number(raw.signups) || 0,
    topCampaign: topCampaignKey(byCampaign),
    bySource: parseRankRows(raw.by_source),
    byCampaign,
    byPage: parseRankRows(raw.by_page),
    signupsBySource: parseRankRows(raw.signups_by_source),
    firstTouch: parseRankRows(raw.first_touch),
    lastTouch: parseRankRows(raw.last_touch),
    sources: parseStringList(raw.sources),
    campaigns: parseStringList(raw.campaigns),
  };
}