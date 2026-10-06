import type { ResolvedProject } from '../../content/snapshot/snapshot-types';
import { MediaFrame } from './media-frame';

/** Link to the next published project, wrapping to the first. */
export function ProjectNext({
  project,
  number,
  href,
  label,
  soon,
}: {
  project: ResolvedProject;
  number: string;
  href: string;
  label: string;
  soon: string;
}) {
  return (
    <a className="next" href={href} data-next="">
      <span>
        <span className="label">
          {label} · {number}
        </span>
        <span className="next__name">{project.title}</span>
      </span>
      <MediaFrame media={project.cover ?? project.hero} soon={soon} still />
    </a>
  );
}
