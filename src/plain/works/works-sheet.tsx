import { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'runeicons-react';

import { PillIcon } from './pill-icon';
import { MediaFrame } from '../project/media-frame';
import type { WorksItem, WorksText } from './works-item';

/** Grid quick look (Port works.js): a modal dialog with the still, facts, highlights, role and the link. Closing returns focus to the opener. */
export function WorksSheet({
  item,
  text,
  closeLabel,
  onClose,
}: {
  item: WorksItem | null;
  text: WorksText;
  closeLabel: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !item) return;
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => opener?.focus();
  }, [item]);
  const close = () => ref.current?.close();
  const project = item?.project;
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="look-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <button className="pill ink-pill sheet__close" type="button" aria-label={closeLabel} onClick={close}>
        <PillIcon icon={X} />
      </button>
      {item && project ? (
        <div>
          <MediaFrame media={project.cover ?? project.hero} soon={text.soon} still />
          <div className="sheet__body">
            <p className="label muted">{[item.category, project.engine, item.year].filter(Boolean).join(' · ')}</p>
            <h2 id="look-title">{project.title}</h2>
            <p className="headline headline--flush">{project.headline}</p>
            {project.summary && project.summary !== project.headline ? <p>{project.summary}</p> : null}
            {project.highlights.length ? (
              <ul className="cards">
                {project.highlights.map((highlight, index) => (
                  <li key={index}>
                    <strong>{highlight.title}</strong>
                    {highlight.text}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="label muted sheet__role">
              {text.roleLabel}: {item.role}
            </p>
            <a className="pill pill--solid" href={item.href} data-track-id="works-sheet-view" data-track-event="project_opened" data-track-project-id={item.project.slug}>
              {text.action} <PillIcon icon={ArrowRight} />
            </a>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
