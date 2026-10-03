import type { VisitorProfileRow } from '../content/schema/progression-visitor-profile';
import type { XpAwardRow } from '../content/schema/progression-xp-award';
import type { XpLevelRow } from '../content/schema/progression-xp-level';
import type { XpRuleRow } from '../content/schema/progression-xp-rule';

export type VisitorProgress = {
  xpToNext: number | null;
  progressPercent: number;
  levelTitle: string;
};

export type VisitorSnapshot = {
  signedIn: boolean;
  userId?: string;
  email?: string;
  profile: VisitorProfileRow | null;
  levels: XpLevelRow[];
  rules: XpRuleRow[];
  awards: XpAwardRow[];
  progress: VisitorProgress;
};

export type VisitorAwardRpcResult = {
  awarded?: boolean;
  xp?: number;
  rule_key?: string;
  subject_key?: string;
  xp_total?: number;
  level?: number;
  level_up?: boolean;
  reason?: string;
};

export type PortfolioVisitorDetail = {
  level: number;
  xp: number;
  nextLevelXp: number | null;
  progressPercent: number;
  awarded?: VisitorAwardRpcResult;
};