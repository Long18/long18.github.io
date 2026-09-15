import type { AboutTab } from './about-tab';
import { ABOUT_TABS, parseAboutTab } from './about-tab';
import { aboutText } from './about-text';

type AboutSectionHeaderViewProps = {
  tab: AboutTab;
  onTabChange: (tab: AboutTab) => void;
};

export function AboutSectionHeaderView({
  tab,
  onTabChange,
}: AboutSectionHeaderViewProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-4">
      <h1 className="text-2xl font-semibold text-white">{aboutText.sectionTitle}</h1>
      <nav className="hidden flex-wrap gap-1 sm:flex" aria-label="About tabs">
        {ABOUT_TABS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={
              tab === id
                ? 'rounded bg-amber-500/20 px-3 py-1.5 text-sm text-amber-200'
                : 'rounded px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
            }
          >
            {aboutText.tabs[id]}
          </button>
        ))}
      </nav>
      <label className="flex w-full flex-col gap-1 sm:hidden">
        <span className="text-xs text-zinc-500">{aboutText.tabSelectLabel}</span>
        <select
          value={tab}
          onChange={(e) => onTabChange(parseAboutTab(e.target.value))}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
        >
          {ABOUT_TABS.map((id) => (
            <option key={id} value={id}>
              {aboutText.tabs[id]}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}