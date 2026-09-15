import { adminText } from '../admin-text';

import { aboutText } from './about-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

export type ProfileLinkRow = { label: string; url: string | null };

type ProfileLinksInputProps = {
  links: ProfileLinkRow[];
  onChange: (links: ProfileLinkRow[]) => void;
};

export function ProfileLinksInput({ links, onChange }: ProfileLinksInputProps) {
  const iconBtn =
    'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800';

  return (
    <div className="space-y-3">
      {links.map((link, index) => (
        <div key={index} className="flex flex-wrap items-end gap-2">
          <label className="min-w-[8rem] flex-1">
            <span className="mb-1 block text-xs text-zinc-400">{aboutText.linkLabel}</span>
            <input
              className={inputClass}
              value={link.label}
              onChange={(e) => {
                const next = [...links];
                next[index] = { ...link, label: e.target.value };
                onChange(next);
              }}
            />
          </label>
          <label className="min-w-[12rem] flex-[2]">
            <span className="mb-1 block text-xs text-zinc-400">{aboutText.linkUrl}</span>
            <input
              className={inputClass}
              value={link.url ?? ''}
              onChange={(e) => {
                const next = [...links];
                next[index] = {
                  ...link,
                  url: e.target.value.trim() ? e.target.value : null,
                };
                onChange(next);
              }}
            />
          </label>
          <button
            type="button"
            className={iconBtn}
            aria-label={adminText.kit.removeRow}
            onClick={() => onChange(links.filter((_, i) => i !== index))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...links, { label: '', url: null }])}
        className="rounded border border-dashed border-zinc-600 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500"
      >
        {aboutText.addLink}
      </button>
    </div>
  );
}