/** The API returns at most this many rows per request (`supabase/config.toml` `max_rows`). */
const PAGE = 1000;
/** Stop after this many pages so a runaway query cannot loop forever. */
const MAX_PAGES = 50;

type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>;

/** Reads every page of an ordered query; `page(from, to)` must apply `.range(from, to)`. */
export async function fetchAllRows<T>(page: (from: number, to: number) => Page<T>): Promise<{ data: T[]; error: unknown }> {
  const rows: T[] = [];
  for (let i = 0; i < MAX_PAGES; i += 1) {
    const { data, error } = await page(i * PAGE, (i + 1) * PAGE - 1);
    if (error) return { data: rows, error };
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return { data: rows, error: null };
  }
  return { data: rows, error: new Error(`More than ${PAGE * MAX_PAGES} rows`) };
}
