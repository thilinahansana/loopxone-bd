import type { TableName, Tables } from "@/lib/store/types";

export type Scalar = string | number | boolean | null;

export type Query = {
  /** Exact-match filters (column = value). */
  eq?: Record<string, Scalar>;
  /** Case-insensitive substring match on one column. */
  contains?: { column: string; value: string };
  order?: { column: string; ascending?: boolean }[];
  limit?: number;
  offset?: number;
  /** Comma-separated column list; defaults to all columns. */
  columns?: string;
};

export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreError";
  }
}

/**
 * Minimal data-access contract used by every feature. Implemented by
 * Supabase (production) and by a local JSON file (development fallback).
 */
export interface Store {
  readonly kind: "supabase" | "file";
  select<T extends TableName>(table: T, query?: Query): Promise<Tables[T][]>;
  selectPage<T extends TableName>(table: T, query: Query): Promise<{ rows: Tables[T][]; total: number }>;
  count(table: TableName, eq?: Record<string, Scalar>): Promise<number>;
  insert<T extends TableName>(table: T, row: Partial<Tables[T]>): Promise<Tables[T]>;
  insertMany<T extends TableName>(table: T, rows: Partial<Tables[T]>[]): Promise<void>;
  update<T extends TableName>(table: T, eq: Record<string, Scalar>, patch: Partial<Tables[T]>): Promise<Tables[T][]>;
  upsert<T extends TableName>(table: T, row: Partial<Tables[T]>, conflictColumn: string): Promise<Tables[T]>;
  remove(table: TableName, eq: Record<string, Scalar>): Promise<void>;
  /** Atomically adds one heart to an approved wish; returns the new count. */
  addHeart(wishId: string): Promise<number | null>;
}
