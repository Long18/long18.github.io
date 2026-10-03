import type { VisitorDbClient } from '../../src/visitor/visitor-supabase';

type FakeAuthState = {
  session: {
    user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    };
  } | null;
};

function tableData(
  tables: Record<string, unknown[]>,
  table: string,
  filters: { column?: string; value?: unknown } = {},
): unknown[] {
  const rows = tables[table] ?? [];
  if (!filters.column) {
    return rows;
  }
  return rows.filter(
    (row) =>
      typeof row === 'object' &&
      row !== null &&
      (row as Record<string, unknown>)[filters.column!] === filters.value,
  );
}

export function createFakeVisitorDb(
  state: FakeAuthState,
  tables: Record<string, unknown[]>,
  rpcResults: Record<string, unknown> = {},
): VisitorDbClient & { calls: { rpc: [string, unknown][]; otp: unknown[] } } {
  const calls = { rpc: [] as [string, unknown][], otp: [] as unknown[] };
  return {
    auth: {
      getSession: async () => ({ data: state, error: null }),
      getUser: async () => ({
        data: { user: state.session?.user ?? null },
        error: null,
      }),
      signInWithOtp: async (payload: unknown) => {
        calls.otp.push(payload);
        return { data: {}, error: null };
      },
      signInWithOAuth: async () => ({ data: {}, error: null }),
      signOut: async () => {
        state.session = null;
        return { error: null };
      },
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
    from: (table: string) => {
      let filter: { column?: string; value?: unknown } = {};
      const rows = () => tableData(tables, table, filter);
      const chain = {
        select: () => chain,
        eq: (column: string, value: unknown) => {
          filter = { column, value };
          return chain;
        },
        order: async () => ({ data: rows(), error: null }),
        maybeSingle: async () => ({
          data: rows()[0] ?? null,
          error: null,
        }),
        then: (
          onFulfilled: (value: { data: unknown[]; error: null }) => unknown,
          onRejected?: (reason: unknown) => unknown,
        ) =>
          Promise.resolve({ data: rows(), error: null }).then(onFulfilled, onRejected),
      };
      return chain;
    },
    rpc: async (fn: string, args?: unknown) => {
      calls.rpc.push([fn, args ?? null]);
      const result = rpcResults[fn];
      return { data: result ?? null, error: null };
    },
    calls,
  } as unknown as VisitorDbClient & { calls: { rpc: [string, unknown][]; otp: unknown[] } };
}