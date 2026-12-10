import { useEffect, useState } from 'react';

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../../components/ui/dialog';
import { healthText } from '../health/health-text';
import type { MediaIndex } from '../explorer/media-index';
import type { MediaPlace } from '../explorer/use-explorer';
import { mediaLibraryText } from '../media-library-text';
import { shareText } from '../share/share-text';
import { toolsText } from './tools-text';

const t = toolsText.command;
type Command = { id: string; group: keyof typeof t.groups; label: string; run: () => void };

type MediaCommandMenuProps = {
  index: MediaIndex;
  onOpenFolder: (id: string | null) => void;
  onOpenPlace: (place: Exclude<MediaPlace, null>) => void;
  onReveal: (asset: { id: string; folder_id: string | null }) => void;
  onSearch: (q: string) => void;
  onNewFolder: () => void;
};

const LIMIT = 8;

/** Ctrl/Cmd+K: jump to a place, folder or file, or run a command, from the keyboard. */
export function MediaCommandMenu(props: MediaCommandMenuProps) {
  const { index } = props;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((was) => !was);
        setQ('');
        setActive(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const needle = q.trim().toLowerCase();
  const fits = (name: string) => !needle || name.toLowerCase().includes(needle);
  const places: [Exclude<MediaPlace, null>, string][] = [
    ['starred', toolsText.places.starred],
    ['recent', toolsText.places.recent],
    ['health', healthText.place],
    ['shares', shareText.place],
    ['activity', toolsText.places.activity],
    ['trash', mediaLibraryText.trash.place],
  ];
  const fixed: Command[] = [
    { id: 'new', group: 'actions', label: t.newFolder, run: props.onNewFolder },
    { id: 'all', group: 'places', label: t.allFiles, run: () => props.onOpenFolder(null) },
    ...places.map(([place, label]): Command => ({ id: place, group: 'places', label, run: () => props.onOpenPlace(place) })),
  ];
  const folders = needle ? [...index.folders.values()].filter((f) => fits(f.name)).slice(0, LIMIT) : [];
  const files = needle ? [...index.childAssets.values()].flat().filter((a) => fits(a.name)).slice(0, LIMIT) : [];
  const commands: Command[] = [
    ...(needle ? [{ id: 'search', group: 'actions' as const, label: t.searchFor(q.trim()), run: () => props.onSearch(q.trim()) }] : []),
    ...fixed.filter((c) => fits(c.label)),
    ...folders.map((f): Command => ({ id: f.id, group: 'folders', label: f.name, run: () => props.onOpenFolder(f.id) })),
    ...files.map((a): Command => ({ id: a.id, group: 'files', label: a.name, run: () => props.onReveal(a) })),
  ];
  const at = Math.min(active, commands.length - 1);
  const run = (c: Command | undefined) => {
    if (!c) return;
    setOpen(false);
    c.run();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="mlib-command">
        <DialogTitle className="sr-only">{t.label}</DialogTitle>
        <DialogDescription className="sr-only">{t.placeholder}</DialogDescription>
        <div className="admin-root mlib-command__root">
          <input
            className="input"
            role="combobox"
            aria-expanded={commands.length > 0}
            aria-controls="mlib-command-list"
            aria-activedescendant={commands[at] ? `mlib-cmd-${commands[at].id}` : undefined}
            aria-label={t.label}
            placeholder={t.placeholder}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((at + (e.key === 'ArrowDown' ? 1 : -1) + commands.length) % Math.max(commands.length, 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                run(commands[at]);
              }
            }}
          />
          {commands.length === 0 ? <p className="muted">{t.empty}</p> : null}
          <ul id="mlib-command-list" role="listbox" aria-label={t.label} className="mlib-command__list">
            {commands.map((c, i) => (
              <li
                key={`${c.group}-${c.id}`}
                id={`mlib-cmd-${c.id}`}
                role="option"
                aria-selected={i === at}
                onMouseEnter={() => setActive(i)}
                onClick={() => run(c)}
              >
                <span>{c.label}</span>
                <span className="muted">{t.groups[c.group]}</span>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
