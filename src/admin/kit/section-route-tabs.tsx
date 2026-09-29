import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useIsMobileAdmin } from '../hooks/use-is-mobile-admin';

type SectionRouteTab = {
  id: string;
  label: string;
};

type SectionRouteTabsProps = {
  title: string;
  activeTab: string;
  tabs: SectionRouteTab[];
  onTabChange: (id: string) => void;
};

export function SectionRouteTabs({
  title,
  activeTab,
  tabs,
  onTabChange,
}: SectionRouteTabsProps) {
  const isMobile = useIsMobileAdmin();

  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {isMobile ? (
          <Select value={activeTab} onValueChange={onTabChange}>
            <SelectTrigger aria-label={title} className="w-[min(100%,14rem)]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tabs.map((tab) => (
                <SelectItem key={tab.id} value={tab.id}>
                  {tab.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Tabs value={activeTab} onValueChange={onTabChange}>
            <TabsList>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}
      </div>
    </header>
  );
}