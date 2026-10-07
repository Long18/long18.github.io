import { Link } from 'react-router';

import type { StageContent } from '../../content/stages';
import type { StageContentRow } from '../../content/schema';
import { StageContentRowView, type RefOption } from './stage-content-row-view';
import { StagePreview } from './stage-preview';
import { STAGE_SOURCES } from './stage-sources';
import { encodeStageContentId, STAGE4_REF_TABLES, type StageRefTable } from './story-helpers';
import { StoryToolbar } from './story-toolbar';
import { storyText } from './story-text';
import type { StagePreviewBundle } from './use-stage-ref-options';

type StageContentPanelViewProps = {
  stages: StageContent[];
  rowsByStage: Map<string, StageContentRow[]>;
  refOptionsByTable: Record<string, RefOption[]>;
  preview: StagePreviewBundle;
  onDeleteRow: (rowId: string) => void;
  onAdd: (stageId: string, ref: { table: StageRefTable; id: string }) => void;
};

export function StageContentPanelView({
  stages,
  rowsByStage,
  refOptionsByTable,
  preview,
  onDeleteRow,
  onAdd,
}: StageContentPanelViewProps) {
  const t = storyText.stageContent;
  const addOptions = STAGE4_REF_TABLES.flatMap((table) =>
    (refOptionsByTable[table] ?? []).map((o) => ({
      table,
      id: o.id,
      text: `${table === 'experience' ? 'Experience' : 'Education'} · ${o.label}`,
    })),
  );

  return (
    <>
      <StoryToolbar
        intro={
          <>
            {t.introBefore}
            <Link to="/admin/story?tab=site-text">{t.introSiteTextLink}</Link>
            {t.introAfter}
          </>
        }
      />
      <ol className="stages">
        {stages.map((stage, index) => {
          const source = STAGE_SOURCES[stage.id];
          const rows = rowsByStage.get(stage.id) ?? [];
          const chosen = source?.chosen === true;
          const listId = 'stage4-records';
          return (
            <li key={stage.id} className="card stage">
              <div className="stage__head">
                <span className="stage__num">{index}</span>
                <h2>{stage.title.en}</h2>
                {source ? (
                  <span className={chosen ? 'badge badge--live' : 'badge'}>{source.badge}</span>
                ) : null}
                {source?.edits.map((edit) => (
                  <Link
                    key={edit.to}
                    className="btn btn--sm"
                    to={edit.to}
                    aria-label={`${edit.label} ${stage.title.en}`}
                  >
                    {edit.label}
                  </Link>
                ))}
              </div>
              {chosen ? (
                <div className="stage__body stage__body--flush">
                  <table className="table cards">
                    <thead>
                      <tr>
                        <th></th>
                        <th>{t.entry}</th>
                        <th>{t.from}</th>
                        <th>{t.years}</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => {
                        const rowId = encodeStageContentId(row);
                        const refOptions = refOptionsByTable[row.ref_table] ?? [];
                        return (
                          <StageContentRowView
                            key={rowId}
                            row={row}
                            refOptions={refOptions}
                            onDelete={() => onDeleteRow(rowId)}
                          />
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="stage__add">
                    <input
                      className="input"
                      type="search"
                      list={listId}
                      placeholder={t.addPlaceholder}
                      aria-label={t.addAria()}
                      onChange={(e) => {
                        const hit = addOptions.find((o) => o.text === e.target.value);
                        if (!hit) return;
                        e.target.value = '';
                        onAdd(stage.id, { table: hit.table, id: hit.id });
                      }}
                    />
                    <datalist id={listId}>
                      {addOptions.map((o) => (
                        <option key={`${o.table}:${o.id}`} value={o.text} />
                      ))}
                    </datalist>
                  </div>
                </div>
              ) : (
                <div className="stage__body">
                  <StagePreview stageId={stage.id} preview={preview} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}