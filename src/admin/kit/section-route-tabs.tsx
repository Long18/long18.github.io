type SectionRouteTab = {
  id: string;
  label: string;
};

type SectionRouteTabsProps = {
  title: string;
  /** One line under the title, as in Port's page heads. */
  intro?: string;
  activeTab: string;
  tabs: SectionRouteTab[];
  onTabChange: (id: string) => void;
};

/** Port's tabs-head: title and intro on the left, a segmented tab list on the right; a select on a narrow screen. */
export function SectionRouteTabs({
  title,
  intro,
  activeTab,
  tabs,
  onTabChange,
}: SectionRouteTabsProps) {
  return (
    <div className="tabs-head">
      <header className="adm-top">
        <div>
          <h1>{title}</h1>
          {intro ? <p>{intro}</p> : null}
        </div>
      </header>
      <div className="seg" role="tablist" aria-label={title}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeTab}
            tabIndex={tab.id === activeTab ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <select
        className="select tabs-select"
        aria-label={title}
        value={activeTab}
        onChange={(e) => onTabChange(e.target.value)}
      >
        {tabs.map((tab) => (
          <option key={tab.id} value={tab.id}>
            {tab.label}
          </option>
        ))}
      </select>
    </div>
  );
}
