import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { StoreError, type Query, type Scalar, type Store } from "@/lib/store/store";
import { placeholderSeed } from "@/lib/store/seed";
import type { TableName, Tables } from "@/lib/store/types";

/**
 * Local development store: all tables in one JSON file under `.data/`.
 * Used only when Supabase is not configured. It is not meant for
 * production (serverless file systems are read-only and not shared).
 */

export const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

type Row = Record<string, unknown>;
type Db = Record<string, Row[]>;

const TABLE_META: Record<TableName, { id: boolean; created: boolean; updated: boolean; unique?: string[]; defaults?: Row }> = {
  public_wishes: { id: true, created: true, updated: true, defaults: { status: "pending", is_featured: false, hearts: 0, relationship: null, location: null, avatar_url: null } },
  public_gallery: { id: true, created: true, updated: true, unique: ["image_path"], defaults: { is_public: false, sort_order: 0, caption: null, width: null, height: null } },
  site_settings: { id: false, created: false, updated: true, unique: ["key"], defaults: { is_public: false } },
  private_memories: { id: true, created: true, updated: true, defaults: { description: null, image_path: null, memory_date: null, is_milestone: false, is_placeholder: false, sort_order: 0 } },
  private_letter: { id: true, created: false, updated: true, unique: ["section_key"], defaults: { heading: null, sort_order: 0, is_placeholder: true } },
  love_reasons: { id: true, created: false, updated: true, unique: ["number"], defaults: { is_placeholder: true, is_favorite: false } },
  music_tracks: { id: true, created: true, updated: true, defaults: { artist: null, audio_path: null, artwork_path: null, personal_message: null, duration_seconds: null, is_placeholder: false, sort_order: 0 } },
  treasure_stages: { id: true, created: false, updated: true, unique: ["stage_number"], defaults: { hint: null, answer_hash: null, reward_message: null, reward_memory_id: null, is_placeholder: true } },
  mystery_gifts: { id: true, created: false, updated: true, unique: ["gift_number"], defaults: { teaser: null, image_path: null, unlock_requirement: "none", is_placeholder: true } },
  private_progress: { id: false, created: false, updated: true, unique: ["key"] },
  admin_audit_logs: { id: true, created: true, updated: false, defaults: { admin_user_id: null, target_id: null, details: {}, user_agent: null } },
};

/**
 * Shared across every server bundle in this process (Next can load separate
 * copies of this module per route), and refreshed when the file changes on disk.
 */
type Shared = { cache: Db | null; mtimeMs: number; writeChain: Promise<void> };
const shared: Shared = ((globalThis as { __suduFileStore?: Shared }).__suduFileStore ??= {
  cache: null,
  mtimeMs: 0,
  writeChain: Promise.resolve(),
});

function withDefaults(table: TableName, row: Row): Row {
  const meta = TABLE_META[table];
  const now = new Date().toISOString();
  return {
    ...(meta.id ? { id: randomUUID() } : {}),
    ...(meta.created ? { created_at: now } : {}),
    ...(meta.updated ? { updated_at: now } : {}),
    ...meta.defaults,
    ...row,
  };
}

async function load(): Promise<Db> {
  await shared.writeChain.catch(() => undefined);
  const mtimeMs = await stat(DB_FILE).then((s) => s.mtimeMs, () => 0);
  if (shared.cache && mtimeMs === shared.mtimeMs) return shared.cache;
  try {
    shared.cache = JSON.parse(await readFile(DB_FILE, "utf8")) as Db;
    shared.mtimeMs = mtimeMs;
  } catch {
    // First run: create the store with clearly-marked placeholder content.
    const db: Db = {};
    const seed = placeholderSeed();
    for (const table of Object.keys(TABLE_META) as TableName[]) {
      db[table] = (seed[table] ?? []).map((row, i) => {
        const r = withDefaults(table, row as Row);
        // Distinct timestamps keep ordering stable.
        if (r.created_at) r.created_at = new Date(Date.now() + i).toISOString();
        return r;
      });
    }
    shared.cache = db;
    await persist();
  }
  const db = shared.cache!;
  for (const table of Object.keys(TABLE_META)) db[table] ??= [];
  return db;
}

async function persist(): Promise<void> {
  if (!shared.cache) return;
  const snapshot = JSON.stringify(shared.cache, null, 1);
  shared.writeChain = shared.writeChain.catch(() => undefined).then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    await writeFile(tmp, snapshot, "utf8");
    await rename(tmp, DB_FILE);
    shared.mtimeMs = await stat(DB_FILE).then((s) => s.mtimeMs, () => 0);
  });
  await shared.writeChain;
}

function matches(row: Row, eq: Record<string, Scalar> = {}): boolean {
  return Object.entries(eq).every(([k, v]) => (row[k] ?? null) === v);
}

function compare(a: unknown, b: unknown): number {
  // Postgres default: NULLS LAST for ascending order.
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? 1 : -1;
  return a < b ? -1 : 1;
}

function run(rows: Row[], query: Query = {}): { rows: Row[]; total: number } {
  let out = rows.filter((r) => matches(r, query.eq));
  if (query.contains?.value) {
    const needle = query.contains.value.toLowerCase();
    const col = query.contains.column;
    out = out.filter((r) => String(r[col] ?? "").toLowerCase().includes(needle));
  }
  const order = query.order ?? [];
  if (order.length) {
    out = [...out].sort((a, b) => {
      for (const o of order) {
        const c = compare(a[o.column], b[o.column]);
        if (c !== 0) return o.ascending === false ? -c : c;
      }
      return 0;
    });
  }
  const total = out.length;
  if (query.limit !== undefined) {
    const from = query.offset ?? 0;
    out = out.slice(from, from + query.limit);
  }
  if (query.columns && query.columns !== "*") {
    const cols = query.columns.split(",").map((c) => c.trim());
    out = out.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null])));
  }
  return { rows: out.map((r) => structuredClone(r)), total };
}

function assertUnique(table: TableName, rows: Row[], candidate: Row, ignore?: Row) {
  for (const col of TABLE_META[table].unique ?? []) {
    if (rows.some((r) => r !== ignore && r[col] === candidate[col])) {
      throw new StoreError(`A ${table} row with this ${col} already exists.`);
    }
  }
}

export function createFileStore(): Store {
  return {
    kind: "file",

    async select<T extends TableName>(table: T, query?: Query) {
      const db = await load();
      return run(db[table], query).rows as Tables[T][];
    },

    async selectPage<T extends TableName>(table: T, query: Query) {
      const db = await load();
      const { rows, total } = run(db[table], query);
      return { rows: rows as Tables[T][], total };
    },

    async count(table, eq) {
      const db = await load();
      return db[table].filter((r) => matches(r, eq)).length;
    },

    async insert<T extends TableName>(table: T, row: Partial<Tables[T]>) {
      const db = await load();
      const full = withDefaults(table, row as Row);
      assertUnique(table, db[table], full);
      db[table].push(full);
      await persist();
      return structuredClone(full) as Tables[T];
    },

    async insertMany(table, rows) {
      const db = await load();
      for (const row of rows) {
        const full = withDefaults(table, row as Row);
        assertUnique(table, db[table], full);
        db[table].push(full);
      }
      await persist();
    },

    async update<T extends TableName>(table: T, eq: Record<string, Scalar>, patch: Partial<Tables[T]>) {
      const db = await load();
      const updated: Row[] = [];
      for (const row of db[table]) {
        if (!matches(row, eq)) continue;
        const next = { ...row, ...(patch as Row) };
        assertUnique(table, db[table], next, row);
        if (TABLE_META[table].updated) next.updated_at = new Date().toISOString();
        Object.assign(row, next);
        updated.push(structuredClone(row));
      }
      if (updated.length) await persist();
      return updated as Tables[T][];
    },

    async upsert<T extends TableName>(table: T, row: Partial<Tables[T]>, conflictColumn: string) {
      const db = await load();
      const value = (row as Row)[conflictColumn];
      const existing = db[table].find((r) => r[conflictColumn] === value);
      if (existing) {
        Object.assign(existing, row, TABLE_META[table].updated ? { updated_at: new Date().toISOString() } : {});
        await persist();
        return structuredClone(existing) as Tables[T];
      }
      const full = withDefaults(table, row as Row);
      db[table].push(full);
      await persist();
      return structuredClone(full) as Tables[T];
    },

    async remove(table, eq) {
      const db = await load();
      const before = db[table].length;
      db[table] = db[table].filter((r) => !matches(r, eq));
      if (db[table].length !== before) await persist();
    },

    async addHeart(wishId) {
      const db = await load();
      const wish = db.public_wishes.find((w) => w.id === wishId && w.status === "approved");
      if (!wish) return null;
      wish.hearts = Number(wish.hearts ?? 0) + 1;
      await persist();
      return wish.hearts as number;
    },
  };
}
