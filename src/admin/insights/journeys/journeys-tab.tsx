import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { ListDetailLayout } from '../../kit/list-detail-layout';

import { JourneysBulkBar } from './journeys-bulk-bar';
import { JourneysDetailView } from './journeys-detail-view';
import { filterSessions, NO_FILTERS, optionValues, type JourneyFilters } from './journeys-filter-logic';
import { JourneysFilters } from './journeys-filters';
import { JourneysListView } from './journeys-list-view';
import { filterByVisitor } from './journeys-logic';
import { SkeletonTable } from '../../kit/skeleton-table';
import { journeysText as t } from './journeys-text';
import { useJourneySessions } from './use-journey-sessions';
import { groupSessionsByVisitor } from './visitor-group-logic';

/** Visitors, latest first, each folding their sessions; narrowed by who, source, device, country or a page; Traffic links in with `?page=` or `?country=`. */
export function JourneysTab() {
  const [searchParams] = useSearchParams();
  const visitorFilter = searchParams.get('visitor');
  const pageParam = searchParams.get('page') ?? '';
  const countryParam = searchParams.get('country') ?? '';

  const { rows, error, refresh, setRows } = useJourneySessions();
  /** Undefined until the owner picks or closes a row; a visitor link with one session opens it. */
  const [picked, setSelectedId] = useState<string | null | undefined>(undefined);
  /** The visitor row opened; undefined follows a visitor link that matches one visitor. */
  const [opened, setOpened] = useState<string | null | undefined>(undefined);
  const [filters, setFilters] = useState<JourneyFilters>({ ...NO_FILTERS, page: pageParam, country: countryParam });
  // Fixed per mount: the visit strip measures "30 days" from when the list was opened.
  const [now] = useState(() => Date.now());
  const [linked, setLinked] = useState(`${pageParam}|${countryParam}`);
  const [chosen, setChosen] = useState<Set<string>>(() => new Set());

  // A new link from Traffic replaces what was picked here (state adjusted while rendering, not in an effect).
  if (linked !== `${pageParam}|${countryParam}`) {
    setLinked(`${pageParam}|${countryParam}`);
    setFilters({ ...NO_FILTERS, page: pageParam, country: countryParam });
  }

  const byVisitor = useMemo(() => filterByVisitor(rows ?? [], visitorFilter), [rows, visitorFilter]);
  const displayRows = useMemo(() => filterSessions(byVisitor, filters), [byVisitor, filters]);
  const groups = useMemo(() => groupSessionsByVisitor(displayRows), [displayRows]);

  const selectedId = picked !== undefined ? picked : visitorFilter && byVisitor.length === 1 ? byVisitor[0].id : null;
  const selected = displayRows.find((row) => row.id === selectedId) ?? null;
  const openId = opened !== undefined ? opened : visitorFilter && groups.length === 1 ? groups[0].id : null;

  if (rows === null && !error) {
    return (
      <section role="tabpanel">
        <SkeletonTable label={t.loading} columns={5} rows={6} />
      </section>
    );
  }

  return (
    <section role="tabpanel">
      {error ? (
        <p className="muted" role="alert">
          {t.error}
        </p>
      ) : (
        <ListDetailLayout
          detailTitle={selected ? selected.visitorName : t.detailTitle}
          list={
            <JourneysListView
              groups={groups}
              now={now}
              openId={openId}
              onToggle={(id) => {
                setOpened(id === openId ? null : id);
                setSelectedId(null);
              }}
              selectedSessionId={selectedId}
              onSelectSession={setSelectedId}
              narrowedByFilter={Boolean(visitorFilter) || displayRows.length < byVisitor.length}
              chosen={chosen}
              onChoose={setChosen}
              toolbar={
                <>
                <JourneysBulkBar
                  groups={groups}
                  chosen={chosen}
                  onChoose={setChosen}
                  onDeleted={() => {
                    setSelectedId(null);
                    setOpened(null);
                    refresh();
                  }}
                />
                <JourneysFilters
                  filters={filters}
                  sources={optionValues(byVisitor, (r) => r.source)}
                  devices={optionValues(byVisitor, (r) => r.device_type)}
                  countries={optionValues(byVisitor, (r) => r.country)}
                  shown={displayRows.length}
                  total={byVisitor.length}
                  onChange={setFilters}
                />
                </>
              }
            />
          }
          detail={
            selected ? (
              <JourneysDetailView
                key={selected.id}
                session={selected}
                onIgnoredChange={(ignored) => {
                  setRows((prev) => (prev ?? []).map((row) => (row.id === selected.id ? { ...row, ignored } : row)));
                }}
                onDeleted={() => {
                  setSelectedId(null);
                  refresh();
                }}
              />
            ) : null
          }
          onCloseDetail={() => setSelectedId(null)}
        />
      )}
    </section>
  );
}
