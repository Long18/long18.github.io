import { describe, expect, it, vi } from 'vitest';

import { subjectFor } from '../../src/progression/guest-xp';
import {
  awardXpForEvents,
  xpClaims,
  xpSubject,
  type XpAwardDeps,
  type XpRule,
} from '../../supabase/functions/track-client-event/xp-awards';

const RULES: XpRule[] = [
  { key: 'gate_passed', event_names: ['gate_passed'], counted: 'once' },
  { key: 'stage_completed', event_names: ['stage_completed'], counted: 'per_stage' },
  { key: 'project_try', event_names: ['project_link_clicked', 'project_embed_played'], counted: 'per_project' },
  { key: 'project_media_opened', event_names: ['project_media_opened'], counted: 'per_item' },
];

const CASES: Record<string, unknown>[] = [
  {},
  { stage: 'player' },
  { stage: '' },
  { stage: 3 },
  { project_id: 'jewel-sort' },
  { project_id: 'jewel-sort', media_id: 'm1' },
  { media_id: 'm1' },
];

describe('xp subjects', () => {
  it('match the guest XP subjects for every rule shape', () => {
    for (const counted of ['once', 'per_stage', 'per_project', 'per_item'] as const) {
      for (const properties of CASES) {
        expect(xpSubject(counted, properties), `${counted} ${JSON.stringify(properties)}`).toBe(
          subjectFor(counted, properties),
        );
      }
    }
  });
});

describe('xpClaims', () => {
  it('lists each rule and subject once, in event order, and skips events with no subject', () => {
    const claims = xpClaims(RULES, [
      { event_name: 'gate_passed', properties: {} },
      { event_name: 'stage_completed', properties: { stage: 'player' } },
      { event_name: 'gate_passed', properties: {} },
      { event_name: 'project_link_clicked', properties: { project_id: 'a' } },
      { event_name: 'project_embed_played', properties: { project_id: 'a' } },
      { event_name: 'stage_completed', properties: {} },
      { event_name: 'page_view', properties: {} },
    ]);
    expect(claims).toEqual([
      { rule: 'gate_passed', subject: 'once' },
      { rule: 'stage_completed', subject: 'player' },
      { rule: 'project_try', subject: 'a' },
    ]);
  });
});

function deps(over: Partial<XpAwardDeps> = {}): XpAwardDeps {
  return {
    loadXpRules: vi.fn(async () => RULES),
    loadVisitorXpEvents: vi.fn(async () => []),
    awardXp: vi.fn(async (rule: string, subject: string) => ({ awarded: true, rule_key: rule, subject_key: subject, xp: 10 })),
    ...over,
  };
}

describe('awardXpForEvents', () => {
  it('awards the batch and returns what the database granted', async () => {
    const d = deps({
      awardXp: vi.fn(async (rule: string) =>
        rule === 'gate_passed' ? { awarded: true, rule_key: rule, xp: 10 } : { awarded: false, reason: 'duplicate' },
      ),
    });
    const awards = await awardXpForEvents(d, 'user-1', 'visitor-1', [
      { event_name: 'gate_passed', properties: {} },
      { event_name: 'stage_completed', properties: { stage: 'player' } },
    ]);
    expect(d.awardXp).toHaveBeenCalledWith('gate_passed', 'once', 'user-1');
    expect(d.awardXp).toHaveBeenCalledWith('stage_completed', 'player', 'user-1');
    expect(awards).toEqual([{ awarded: true, rule_key: 'gate_passed', xp: 10 }]);
    expect(d.loadVisitorXpEvents).not.toHaveBeenCalled();
  });

  it('replays the visitor history on sign-in, oldest first', async () => {
    const d = deps({
      loadVisitorXpEvents: vi.fn(async () => [
        { event_name: 'gate_passed', properties: {} },
        { event_name: 'auth_signin_success', properties: {} },
      ]),
    });
    await awardXpForEvents(d, 'user-1', 'visitor-1', [{ event_name: 'auth_signin_success', properties: {} }]);
    expect(d.loadVisitorXpEvents).toHaveBeenCalledWith('visitor-1', expect.arrayContaining(['gate_passed', 'project_link_clicked']));
    expect(d.awardXp).toHaveBeenCalledWith('gate_passed', 'once', 'user-1');
  });

  it('calls nothing when no event matches a rule', async () => {
    const d = deps();
    expect(await awardXpForEvents(d, 'user-1', 'visitor-1', [{ event_name: 'page_view', properties: {} }])).toEqual([]);
    expect(d.awardXp).not.toHaveBeenCalled();
  });
});
