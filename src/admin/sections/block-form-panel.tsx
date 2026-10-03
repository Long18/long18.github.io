import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';

import { BlockFormCards } from './block-form-cards';
import { BlockFormEmbed } from './block-form-embed';
import { BlockFormGallery } from './block-form-gallery';
import { BlockFormMedia } from './block-form-media';
import { BlockFormQuote } from './block-form-quote';
import { BlockFormStats } from './block-form-stats';
import { BlockFormText } from './block-form-text';

type BlockFormPanelProps = {
  projectId: string;
  block: ProjectBlockRow;
  media: ProjectMediaRow[];
  onChange: (block: ProjectBlockRow) => void;
  onBlockMediaState: (states: SlotMediaState[]) => void;
  disabled?: boolean;
};

export function BlockFormPanel({
  projectId,
  block,
  media,
  onChange,
  onBlockMediaState,
  disabled,
}: BlockFormPanelProps) {
  switch (block.kind) {
    case 'text':
      return <BlockFormText block={block} onChange={onChange} />;
    case 'cards':
      return <BlockFormCards block={block} onChange={onChange} />;
    case 'stats':
      return <BlockFormStats block={block} onChange={onChange} />;
    case 'quote':
      return <BlockFormQuote block={block} onChange={onChange} />;
    case 'media':
      return (
        <BlockFormMedia
          projectId={projectId}
          block={block}
          media={media}
          onChange={onChange}
          onMediaStates={onBlockMediaState}
          disabled={disabled}
        />
      );
    case 'gallery':
      return (
        <BlockFormGallery
          projectId={projectId}
          block={block}
          media={media}
          onChange={onChange}
          onConvertToMedia={() =>
            onChange({
              ...block,
              kind: 'media',
              arrangement: null,
              width: 'full',
              motion: 'drift',
            })
          }
          onMediaStates={onBlockMediaState}
          disabled={disabled}
        />
      );
    case 'embed':
      return (
        <BlockFormEmbed
          projectId={projectId}
          block={block}
          media={media}
          onMediaStates={onBlockMediaState}
          disabled={disabled}
        />
      );
    default:
      return null;
  }
}