import type { I18nOptionalText, ProjectBlockKind, ProjectBlockRow } from '../../content/schema';

export type BlockLimitCode =
  | 'cards_count'
  | 'cards_title'
  | 'stats_count'
  | 'stats_figure'
  | 'quote_sentence'
  | 'quote_body'
  | 'text_html';

const CARDS_MIN = 2;
const CARDS_MAX = 6;
const STATS_MIN = 1;
const STATS_MAX = 3;

const RAW_HTML = /<\s*\/?[a-z!/][^>]*>/i;

export function markdownHasRawHtml(text: string): boolean {
  return RAW_HTML.test(text);
}

export function isOneSentence(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const parts = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length === 1;
}

function cardItems(block: ProjectBlockRow): Array<{ title: { en: string }; text?: I18nOptionalText }> {
  return block.items as Array<{ title: { en: string }; text?: I18nOptionalText }>;
}

function statItems(block: ProjectBlockRow): Array<{ figure: string; caption?: I18nOptionalText }> {
  return block.items as Array<{ figure: string; caption?: I18nOptionalText }>;
}

function textBlockErrors(block: ProjectBlockRow): BlockLimitCode[] {
  const out: BlockLimitCode[] = [];
  const en = block.body?.en ?? '';
  const vi = block.body?.vi ?? '';
  if (markdownHasRawHtml(en) || markdownHasRawHtml(vi)) out.push('text_html');
  return out;
}

function cardsBlockErrors(block: ProjectBlockRow): BlockLimitCode[] {
  const out: BlockLimitCode[] = [];
  const count = block.items.length;
  if (count < CARDS_MIN || count > CARDS_MAX) out.push('cards_count');
  for (const row of cardItems(block)) {
    if (!row.title?.en?.trim()) out.push('cards_title');
  }
  return out;
}

function statsBlockErrors(block: ProjectBlockRow): BlockLimitCode[] {
  const out: BlockLimitCode[] = [];
  const count = block.items.length;
  if (count < STATS_MIN || count > STATS_MAX) out.push('stats_count');
  for (const row of statItems(block)) {
    if (!row.figure?.trim()) out.push('stats_figure');
  }
  return out;
}

function quoteBlockErrors(block: ProjectBlockRow): BlockLimitCode[] {
  const out: BlockLimitCode[] = [];
  const en = block.body?.en ?? '';
  if (!en.trim()) out.push('quote_body');
  if (en.trim() && !isOneSentence(en)) out.push('quote_sentence');
  return out;
}

const validators: Partial<Record<ProjectBlockKind, (b: ProjectBlockRow) => BlockLimitCode[]>> = {
  text: textBlockErrors,
  cards: cardsBlockErrors,
  stats: statsBlockErrors,
  quote: quoteBlockErrors,
};

export function validateBlockDraft(block: ProjectBlockRow): BlockLimitCode[] {
  const fn = validators[block.kind];
  if (!fn) return [];
  return [...new Set(fn(block))];
}