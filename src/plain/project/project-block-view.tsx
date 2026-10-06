import type { ResolvedProjectBlock } from '../../content/snapshot/group-project-page';
import { resolveI18n, type SnapshotLocale } from '../../content/snapshot/resolve-i18n';
import { galleryFigureSpeed, galleryMoments } from './media-steps';
import { ProjectFigure } from './project-figure';

export function ProjectBlockView({
  block,
  locale,
}: {
  block: ResolvedProjectBlock;
  locale: SnapshotLocale;
}) {
  const media = block.media.filter((row) => row.asset_path);
  const heading = block.heading ? <h3 className="block__heading">{block.heading}</h3> : null;
  switch (block.kind) {
    case 'quote':
      return block.body ? (
        <figure className="block quote">
          <blockquote>{block.body}</blockquote>
          {block.heading ? <figcaption className="label">{block.heading}</figcaption> : null}
        </figure>
      ) : null;
    case 'stats':
      return (
        <div className="block">
          {heading}
          <div className="stats">
            {block.items.map((item, index) =>
              'figure' in item ? (
                <div key={index}>
                  <span className="stat__value">{item.figure}</span>
                  {item.caption ? <span className="stat__label">{resolveI18n(item.caption, locale)}</span> : null}
                </div>
              ) : null,
            )}
          </div>
        </div>
      );
    case 'cards':
      return (
        <div className="block" data-arrive="">
          {heading}
          <ul className="cards">
            {block.items.map((item, index) =>
              'title' in item ? (
                <li key={index}>
                  <strong>{resolveI18n(item.title, locale)}</strong>
                  {item.text ? resolveI18n(item.text, locale) : null}
                </li>
              ) : null,
            )}
          </ul>
        </div>
      );
    case 'media':
    case 'embed':
      return media.length === 1 && !heading && !block.body ? (
        <ProjectFigure media={media[0]} locale={locale} block />
      ) : (
        <div className={block.width === 'narrow' ? 'block narrow' : 'block'}>
          {heading}
          {block.body ? <div className="prose"><p>{block.body}</p></div> : null}
          {media.map((row) => (
            <ProjectFigure key={row.id} media={row} locale={locale} />
          ))}
        </div>
      );
    case 'gallery': {
      if (media.length === 0) return null;
      const moments = galleryMoments(media.length, block.arrangement);
      const slices: Array<{
        moment: (typeof moments)[number];
        framed: Array<(typeof media)[number] & { speed: ReturnType<typeof galleryFigureSpeed> }>;
      }> = [];
      let start = 0;
      for (const moment of moments) {
        slices.push({
          moment,
          framed: media.slice(start, start + moment.count).map((row, index) => ({
            ...row,
            speed: galleryFigureSpeed(moment.arrangement, index, row.speed, block.motion),
          })),
        });
        start += moment.count;
      }
      return (
        <>
          {heading}
          {slices.map(({ moment, framed }, momentIndex) => {
            if (moment.count === 1) {
              return <ProjectFigure key={framed[0].id} media={framed[0]} locale={locale} block />;
            }
            return (
              <div key={momentIndex} className={`block gallery gallery--${moment.arrangement}`}>
                {framed.map((row) => (
                  <ProjectFigure key={row.id} media={row} locale={locale} />
                ))}
              </div>
            );
          })}
        </>
      );
    }
    default:
      return block.body || heading ? (
        <div className="block prose" data-arrive="">
          {heading}
          {block.body ? <p>{block.body}</p> : null}
        </div>
      ) : null;
  }
}
