import type { VisitorDbClient } from './visitor-supabase';
import type { VisitorAwardRpcResult } from './visitor-types';

export type AwardXpParams = {
  ruleKey: string;
  subjectKey: string;
};

export async function awardXp(
  client: VisitorDbClient,
  params: AwardXpParams,
): Promise<VisitorAwardRpcResult | null> {
  const { data, error } = await client.rpc('award_xp', {
    p_rule_key: params.ruleKey,
    p_subject_key: params.subjectKey,
  });
  if (error) {
    return { awarded: false, reason: error.message };
  }
  return (data ?? null) as VisitorAwardRpcResult | null;
}