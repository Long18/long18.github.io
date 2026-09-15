import type { StoryTab } from './story-helpers';
import { storyText } from './story-text';

const TAB_LABELS: Record<StoryTab, string> = {
  'site-text': storyText.tabs.siteText,
  'stage-content': storyText.tabs.stageContent,
};

type StoryTabsViewProps = {
  activeTab: StoryTab;
  onTab: (tab: StoryTab) => void;
};

export function StoryTabsView({ activeTab, onTab }: StoryTabsViewProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="text-xl font-medium text-white">{storyText.sectionTitle}</h1>
      <div className="hidden sm:flex gap-1 rounded border border-zinc-800 p-0.5">
        {(Object.keys(TAB_LABELS) as StoryTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTab(tab)}
            className={
              tab === activeTab
                ? 'rounded px-3 py-1.5 text-sm bg-zinc-800 text-white'
                : 'rounded px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200'
            }
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>
      <select
        className="sm:hidden rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200"
        value={activeTab}
        onChange={(e) => onTab(e.target.value as StoryTab)}
        aria-label="Section tab"
      >
        {(Object.keys(TAB_LABELS) as StoryTab[]).map((tab) => (
          <option key={tab} value={tab}>
            {TAB_LABELS[tab]}
          </option>
        ))}
      </select>
    </div>
  );
}