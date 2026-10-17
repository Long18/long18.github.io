import { useCreate, useInvalidate, useList, useUpdate } from '@refinedev/core';
import { useMemo, useState } from 'react';

import { defaultExploreMapRow } from '../../content/explore-map-defaults';
import {
  exploreMapPinRowSchema,
  exploreMapRowSchema,
  type ExploreMapPinRow,
  type ExploreMapRow,
  type ProjectRow,
} from '../../content/schema';
import { StoryToolbar } from '../story/story-toolbar';
import { supabaseClient } from '../supabase-client';
import { ExploreMapModelPanel } from './explore-map-model-panel';
import { ExploreMapPropsEditor } from './explore-map-props-editor';
import { ExploreMapSvgCanvas } from './explore-map-svg-canvas';
import { exploreMapText } from './explore-map-text';
import { ExploreMapZonesEditor } from './explore-map-zones-editor';

const PIN_META = { idColumnName: 'project_id' as const };

export function ExploreMapTab() {
  const { query: mapQuery } = useList<ExploreMapRow>({
    resource: 'explore_map',
    pagination: { mode: 'off' },
  });
  const { query: pinQuery } = useList<ExploreMapPinRow>({
    resource: 'explore_map_pins',
    pagination: { mode: 'off' },
    meta: PIN_META,
  });
  const { query: projectQuery } = useList<ProjectRow>({
    resource: 'project',
    pagination: { mode: 'off' },
  });

  const savedMap = mapQuery.data?.data?.[0] ?? null;
  const [draft, setDraft] = useState<ExploreMapRow | null>(null);
  const map = draft ?? savedMap;
  const [pinDraft, setPinDraft] = useState<Record<string, ExploreMapPinRow>>({});

  const pins = useMemo(() => {
    const pinRows = pinQuery.data?.data ?? [];
    const projects = projectQuery.data?.data ?? [];
    const byProject = new Map<string, ExploreMapPinRow>();
    for (const row of pinRows) {
      byProject.set(row.project_id, pinDraft[row.project_id] ?? row);
    }
    return projects.map((p) => {
      const pin = byProject.get(p.id) ?? { project_id: p.id, u: 0.5, v: 0.5, zone_id: null };
      const title = typeof p.title === 'string' ? p.title : (p.title as { en?: string }).en ?? p.slug;
      return { projectId: p.id, title, u: pin.u, v: pin.v };
    });
  }, [pinDraft, pinQuery.data, projectQuery.data]);

  const invalidate = useInvalidate();
  const { mutate: updateMap } = useUpdate();
  const { mutate: updatePin } = useUpdate();
  const { mutate: createMap } = useCreate();

  const refresh = () => {
    void invalidate({ resource: 'explore_map', invalidates: ['list'] });
    void invalidate({ resource: 'explore_map_pins', invalidates: ['list'] });
  };

  if (!map) {
    return (
      <section className="panel">
        <p className="note">{exploreMapText.intro}</p>
        <button
          type="button"
          className="btn"
          onClick={() =>
            createMap(
              { resource: 'explore_map', values: defaultExploreMapRow },
              { onSuccess: refresh },
            )
          }
        >
          {exploreMapText.loadDefaults}
        </button>
      </section>
    );
  }

  const patchMap = (patch: Partial<ExploreMapRow>) => {
    if (!savedMap) return;
    setDraft({ ...(draft ?? savedMap), ...patch });
  };

  const onSaveMap = () => {
    const parsed = exploreMapRowSchema.safeParse(map);
    if (!parsed.success) return;
    updateMap(
      { resource: 'explore_map', id: map.id, values: parsed.data },
      { onSuccess: () => { setDraft(null); refresh(); } },
    );
    for (const pin of Object.values(pinDraft)) {
      const pinParsed = exploreMapPinRowSchema.safeParse(pin);
      if (!pinParsed.success) continue;
      updatePin(
        {
          resource: 'explore_map_pins',
          id: pin.project_id,
          values: pinParsed.data,
          meta: PIN_META,
        },
        { onSuccess: refresh },
      );
    }
    setPinDraft({});
  };

  return (
    <>
      <StoryToolbar intro={<>{exploreMapText.intro} {exploreMapText.pinsHint}</>} />
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 'var(--space-4)' }}>
        <ExploreMapSvgCanvas
          zones={map.zones}
          roads={map.roads}
          props={map.props}
          pins={pins}
          onPinMove={(projectId, uv) => {
            const base = (pinQuery.data?.data ?? []).find((p) => p.project_id === projectId);
            if (!base) return;
            setPinDraft((prev) => ({
              ...prev,
              [projectId]: { ...base, ...uv },
            }));
          }}
        />
        <div className="form-stack">
          <label className="switch">
            <input
              type="checkbox"
              checked={map.published}
              onChange={(e) => patchMap({ published: e.target.checked })}
            />
            {exploreMapText.published}
          </label>
          <ExploreMapZonesEditor
            zones={map.zones}
            onChange={(zones) => patchMap({ zones })}
          />
          <ExploreMapPropsEditor
            props={map.props}
            onChange={(props) => patchMap({ props })}
          />
          {supabaseClient ? (
            <ExploreMapModelPanel
              client={supabaseClient}
              modelPath={map.model_path}
              onModelPath={(model_path) => patchMap({ model_path })}
            />
          ) : null}
          <button type="button" className="btn" onClick={onSaveMap}>
            {exploreMapText.saveMap}
          </button>
        </div>
      </div>
    </>
  );
}