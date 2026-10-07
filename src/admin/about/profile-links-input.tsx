import { aboutText } from './about-text';
import { AboutListInput } from './about-list-input';

export type ProfileLinkRow = { label: string; url: string | null };

type ProfileLinksInputProps = {
  links: ProfileLinkRow[];
  onChange: (links: ProfileLinkRow[]) => void;
};

export function ProfileLinksInput({ links, onChange }: ProfileLinksInputProps) {
  return (
    <AboutListInput
      values={links}
      onChange={onChange}
      empty={{ label: '', url: null }}
      addLabel={aboutText.addLink}
      renderItem={(link, set) => (
        <>
          <input
            className="input"
            aria-label={aboutText.linkLabel}
            value={link.label}
            onChange={(e) => set({ ...link, label: e.target.value })}
          />
          <input
            className="input"
            aria-label={aboutText.linkUrl}
            placeholder="https://"
            value={link.url ?? ''}
            onChange={(e) => set({ ...link, url: e.target.value.trim() ? e.target.value : null })}
          />
        </>
      )}
    />
  );
}
