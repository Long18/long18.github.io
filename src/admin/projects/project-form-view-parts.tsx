import { Link } from 'react-router';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ProjectMediaRow, ProjectRow } from '../../content/schema';

import { projectDirs } from '../media-library/data/library-upload';
import { AssetPickerButton } from '../media-library/picker/asset-picker-button';
import { supabaseClient } from '../supabase-client';
import { PublishSiteButton } from './publish-site-button';
import { Field } from './project-form-field';
import { I18nTextInput } from './project-form-i18n-input';
import { coverByProject } from './project-columns';
import { projectsText } from './projects-text';

export const inputClass = 'input';

export function I18nOptionalField({
  label,
  value,
  onChange,
  error,
  multiline,
  enId,
  viId,
}: {
  label: string;
  value: ProjectRow['role'];
  onChange: (v: ProjectRow['role']) => void;
  error?: string;
  multiline?: boolean;
  enId: string;
  viId: string;
}) {
  return (
    <Field label={label} error={error}>
      <I18nTextInput value={value} onChange={onChange} multiline={multiline} enId={enId} viId={viId} />
    </Field>
  );
}

export function LinksFields({
  draft,
  onField,
  projectId,
  disabled,
}: {
  draft: ProjectRow;
  onField: (path: string, value: unknown) => void;
  projectId: string;
  disabled?: boolean;
}) {
  const client = supabaseClient;
  const setLink = (key: keyof ProjectRow['links'], raw: string) => {
    onField('links', { ...draft.links, [key]: raw.trim() ? raw.trim() : null });
  };
  const urlRows = [
    [
      ['linksStore', 'store'],
      ['linksAppStore', 'appStore'],
      ['linksSite', 'site'],
    ],
    [
      ['linksSource', 'source'],
      ['linksPlay', 'play'],
    ],
  ] as const;

  return (
    <div className="links">
      {urlRows.map((row) => (
        <div key={row.map(([, k]) => k).join('-')} className="row">
          {row.map(([labelKey, linkKey]) => (
            <Field key={linkKey} label={projectsText.fields[labelKey]}>
              <input
                className="input"
                value={draft.links[linkKey] ?? ''}
                disabled={disabled}
                onChange={(e) => setLink(linkKey, e.target.value)}
              />
            </Field>
          ))}
        </div>
      ))}
      <Field label={projectsText.fields.linksVideo}>
        <div className="links-video">
          <input
            className="input"
            value={draft.links.video ?? ''}
            disabled={disabled}
            onChange={(e) => setLink('video', e.target.value)}
          />
          {client ? (
            <AssetPickerButton
              accept="media"
              initialType="video"
              disabled={disabled}
              uploadDirs={() => projectDirs(client, projectId)}
              onPick={([file]) => {
                if (file) setLink('video', file.url);
              }}
            />
          ) : null}
        </div>
        {client ? <p className="field__hint">{projectsText.fields.linksVideoHint}</p> : null}
      </Field>
    </div>
  );
}

export function ToggleField({
  label,
  checked,
  disabled,
  title,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  title?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        title={title}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export function EditorHeaderActions({
  draft,
  dirty,
  saving,
  saveDisabled,
  publishedToggleDisabled,
  publishHint,
  onPublishedChange,
}: {
  draft: ProjectRow;
  dirty: boolean;
  saving: boolean;
  saveDisabled: boolean;
  publishedToggleDisabled: boolean;
  publishHint: string | null;
  onPublishedChange: (value: boolean) => void;
}) {
  return (
    <div className="adm-actions">
      <ToggleField
        label={projectsText.fields.published}
        checked={draft.published}
        disabled={publishedToggleDisabled}
        title={publishHint ?? undefined}
        onChange={onPublishedChange}
      />
      <button type="submit" disabled={saving || saveDisabled || !dirty} className="btn">
        {projectsText.save}
      </button>
      <PublishSiteButton />
    </div>
  );
}

export function EditorTitle({
  draft,
  media,
  backHref,
  metaLine,
}: {
  draft: ProjectRow;
  media: ProjectMediaRow[];
  backHref: string;
  metaLine?: string;
}) {
  const coverMap = coverByProject(media);
  const cover = coverMap.get(draft.id);
  return (
    <div className="editor-title">
      {cover ? (
        <MediaLoadReveal seed={draft.id} className="editor-title__cover"><img src={cover} alt="" /></MediaLoadReveal>
      ) : null}
      <div>
        <Link className="adm-crumb" to={backHref}>
          {projectsText.crumbProjects}
        </Link>
        <h1>{draft.title || projectsText.newProject}</h1>
        {metaLine ? <p>{metaLine}</p> : null}
      </div>
    </div>
  );
}
