import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { StoreError, type Query, type Scalar, type Store } from "@/lib/store/store";
import type { TableName, Tables } from "@/lib/store/types";

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function createSupabaseStore(client: SupabaseClient): Store {
  // Row types are enforced by the Store interface; the untyped builder keeps generics simple.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const from = (table: string): any => client.from(table);

  // The builder types are very generic; this keeps the call sites readable.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function applyQuery(builder: any, query: Query = {}) {
    let b = builder;
    for (const [column, value] of Object.entries(query.eq ?? {})) {
      b = value === null ? b.is(column, null) : b.eq(column, value);
    }
    if (query.contains?.value) b = b.ilike(query.contains.column, `%${escapeLike(query.contains.value)}%`);
    for (const o of query.order ?? []) b = b.order(o.column, { ascending: o.ascending ?? true });
    if (query.limit !== undefined) {
      const from = query.offset ?? 0;
      b = b.range(from, from + query.limit - 1);
    }
    return b;
  }

  function fail(op: string, table: string, message: string): never {
    console.error(`[store] ${op} ${table} failed: ${message}`);
    throw new StoreError(`Database ${op} failed.`);
  }

  return {
    kind: "supabase",

    async select<T extends TableName>(table: T, query?: Query) {
      const { data, error } = await applyQuery(from(table).select(query?.columns ?? "*"), query);
      if (error) fail("select", table, error.message);
      return (data ?? []) as Tables[T][];
    },

    async selectPage<T extends TableName>(table: T, query: Query) {
      const { data, error, count } = await applyQuery(
        from(table).select(query.columns ?? "*", { count: "exact" }),
        query,
      );
      if (error) fail("select", table, error.message);
      return { rows: (data ?? []) as Tables[T][], total: count ?? 0 };
    },

    async count(table, eq) {
      const { count, error } = await applyQuery(from(table).select("*", { count: "exact", head: true }), { eq });
      if (error) fail("count", table, error.message);
      return count ?? 0;
    },

    async insert<T extends TableName>(table: T, row: Partial<Tables[T]>) {
      const { data, error } = await from(table).insert(row).select().single();
      if (error) fail("insert", table, error.message);
      return data as Tables[T];
    },

    async insertMany(table, rows) {
      if (rows.length === 0) return;
      const { error } = await from(table).insert(rows);
      if (error) fail("insert", table, error.message);
    },

    async update<T extends TableName>(table: T, eq: Record<string, Scalar>, patch: Partial<Tables[T]>) {
      const { data, error } = await applyQuery(from(table).update(patch), { eq }).select();
      if (error) fail("update", table, error.message);
      return (data ?? []) as Tables[T][];
    },

    async upsert<T extends TableName>(table: T, row: Partial<Tables[T]>, conflictColumn: string) {
      const { data, error } = await from(table).upsert(row, { onConflict: conflictColumn }).select().single();
      if (error) fail("upsert", table, error.message);
      return data as Tables[T];
    },

    async remove(table, eq) {
      const { error } = await applyQuery(from(table).delete(), { eq });
      if (error) fail("delete", table, error.message);
    },

    async addHeart(wishId) {
      const { data, error } = await client.rpc("add_wish_heart", { p_wish_id: wishId });
      if (error) fail("rpc", "add_wish_heart", error.message);
      return typeof data === "number" ? data : null;
    },
  };
}
