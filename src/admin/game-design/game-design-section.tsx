import { useSearchParams } from 'react-router';

import '../admin-game-design.css';
import { SectionRouteTabs } from '../kit/section-route-tabs';
import { gameDesignText } from './game-design-text';
import { LevelsTab } from './levels-tab';
import { PlayersTab } from './players-tab';
import { XpRulesTab } from './xp-rules-tab';

const TABS = ['rules', 'levels', 'players'] as const;
type GameDesignTab = (typeof TABS)[number];

function parseTab(raw: string | null): GameDesignTab {
  return (TABS as readonly string[]).includes(raw ?? '') ? (raw as GameDesignTab) : 'rules';
}

export function GameDesignSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = parseTab(searchParams.get('tab'));

  const onTabChange = (next: string) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'rules') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  return (
    <div>
      <SectionRouteTabs
        title={gameDesignText.title}
        intro={gameDesignText.intro}
        activeTab={tab}
        tabs={TABS.map((id) => ({ id, label: gameDesignText.tabs[id] }))}
        onTabChange={onTabChange}
      />
      {tab === 'rules' ? <XpRulesTab /> : null}
      {tab === 'levels' ? <LevelsTab /> : null}
      {tab === 'players' ? <PlayersTab /> : null}
    </div>
  );
}
