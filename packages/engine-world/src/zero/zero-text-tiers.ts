/** A stage line split the way Zero sets its words: small words before, one large key word, small words after. */
export type StageTiers = { before: string; key: string; after: string };

const letters = (word: string) => word.replace(/[^\p{L}\p{N}]/gu, '').length;
// a capital starts a sentence or a name; one or two letters (`I`, `A`) are too short to carry Zero's swash
const capitalised = (word: string) => letters(word) >= 3 && /^\p{Lu}/u.test(word.replace(/^[^\p{L}]+/u, ''));

/**
 * The owner marks the key word with stars (`I build *games*`); unmarked lines take the longest capitalised word, or the
 * longest word when none is (the later of equals, as Zero's large word tends to close the line), as Zero's large words are its capitalised ones.
 */
export function stageTiers(text: string): StageTiers {
  const marked = /^(.*?)\*([^*]+)\*(.*)$/s.exec(text);
  if (marked) return { before: marked[1]!.trim(), key: marked[2]!.trim(), after: marked[3]!.trim() };
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return { before: '', key: '', after: '' };
  const pool = words.some(capitalised) ? words.filter(capitalised) : words;
  const key = pool.reduce((best, w) => (letters(w) >= letters(best) ? w : best));
  const at = words.indexOf(key);
  return { before: words.slice(0, at).join(' '), key, after: words.slice(at + 1).join(' ') };
}
