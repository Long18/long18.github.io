import { stageCopy } from '@long18/content/stage-copy';
import type { ContentSnapshot } from '@long18/content/snapshot/build-snapshot';
import { translate } from '@long18/i18n/messages';
import type { TextLine } from '@long18/engine-world/zero/zero-text-specs';

/** The owner's copy for each slot, in the snapshot's locale; a slot with no copy yet reads the content fallback ("Coming soon"). */
export function stageLines(snapshot: ContentSnapshot, stageId: string, specs: readonly TextLine[]): string[] {
  const copy = stageCopy(snapshot, snapshot.locale, stageId, true);
  const soon = translate(snapshot.locale, 'hud.dock.comingSoon');
  return specs.map((s) => copy[s.key]?.trim() || soon);
}

/** Breaks a line on spaces into rows of at most `max` characters; a longer word keeps a row to itself. */
export function wrapWords(text: string, max: number): string[] {
  const rows: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = rows.length - 1;
    if (last >= 0 && rows[last]!.length + 1 + word.length <= max) rows[last] += ` ${word}`;
    else rows.push(word);
  }
  return rows.length ? rows : [''];
}
