import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { env } from "@/lib/env";
import { getServiceClient } from "@/lib/supabase/server";
import { fileStoreAllowed } from "@/lib/store";
import { DATA_DIR } from "@/lib/store/file-store";
import { CONTENT_TYPE_BY_EXT, STORAGE_PATH, type Bucket } from "@/lib/storage/media-types";

/**
 * Media storage. Supabase Storage when configured; otherwise a local folder
 * under `.data/storage` for development. Paths are validated everywhere so a
 * request can never escape its bucket.
 */

const LOCAL_ROOT = path.join(DATA_DIR, "storage");

function bucketName(bucket: Bucket): string {
  return bucket === "private-media" ? env.privateBucket : "public-gallery";
}

export function isValidStoragePath(p: string): boolean {
  return STORAGE_PATH.test(p);
}

function localFile(bucket: Bucket, p: string): string {
  if (!isValidStoragePath(p)) throw new Error("Invalid storage path");
  return path.join(LOCAL_ROOT, bucket, ...p.split("/"));
}

export type StorageMode = "supabase" | "local" | "none";

export function storageMode(): StorageMode {
  if (getServiceClient()) return "supabase";
  if (!env.supabaseUrl && fileStoreAllowed()) return "local";
  return "none";
}

/** Signed direct-upload target (Supabase), so big files skip the server body limit. */
export async function createSignedUpload(bucket: Bucket, p: string): Promise<{ path: string; token: string } | null> {
  const client = getServiceClient();
  if (!client) return null;
  const { data, error } = await client.storage.from(bucketName(bucket)).createSignedUploadUrl(p);
  if (error || !data) {
    console.error("[storage] signed upload failed", error?.message);
    return null;
  }
  return { path: data.path, token: data.token };
}

/** Server-side write (small files, e.g. re-encoded wish photos, or local uploads). */
export async function putObject(bucket: Bucket, p: string, bytes: Uint8Array, contentType: string): Promise<void> {
  if (!isValidStoragePath(p)) throw new Error("Invalid storage path");
  const mode = storageMode();
  if (mode === "supabase") {
    const { error } = await getServiceClient()!.storage.from(bucketName(bucket)).upload(p, bytes, {
      contentType,
      upsert: false,
      cacheControl: "3600",
    });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return;
  }
  if (mode === "local") {
    const file = localFile(bucket, p);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
    return;
  }
  throw new Error("Storage is not configured.");
}

export async function removeObjects(bucket: Bucket, paths: (string | null | undefined)[]): Promise<void> {
  const valid = paths.filter((p): p is string => typeof p === "string" && isValidStoragePath(p));
  if (!valid.length) return;
  const mode = storageMode();
  try {
    if (mode === "supabase") {
      await getServiceClient()!.storage.from(bucketName(bucket)).remove(valid);
    } else if (mode === "local") {
      await Promise.all(valid.map((p) => rm(localFile(bucket, p), { force: true })));
    }
  } catch (error) {
    console.error("[storage] remove failed", error);
  }
}

/**
 * Builds the HTTP response for a stored file. Supabase: a redirect to a
 * short-lived signed URL. Local: streams the file with Range support so
 * audio and video can seek.
 */
export async function serveObject(
  bucket: Bucket,
  p: string,
  request: Request,
  cacheControl = "private, no-store",
): Promise<Response> {
  const notFound = () => new Response("Not found", { status: 404 });
  if (!isValidStoragePath(p)) return notFound();
  const mode = storageMode();

  if (mode === "supabase") {
    const { data, error } = await getServiceClient()!
      .storage.from(bucketName(bucket))
      .createSignedUrl(p, 60 * 10);
    if (error || !data?.signedUrl) return notFound();
    return new Response(null, {
      status: 302,
      headers: { Location: data.signedUrl, "Cache-Control": cacheControl, "X-Robots-Tag": "noindex" },
    });
  }

  if (mode !== "local") return notFound();
  const file = localFile(bucket, p);
  let size: number;
  try {
    size = (await stat(file)).size;
  } catch {
    return notFound();
  }
  const ext = p.split(".").pop() ?? "";
  const headers = new Headers({
    "Content-Type": CONTENT_TYPE_BY_EXT[ext] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  });

  const range = request.headers.get("range");
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  if (match && (match[1] || match[2])) {
    let start = match[1] ? Number(match[1]) : size - Number(match[2]);
    let end = match[1] && match[2] ? Number(match[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
    return new Response(stream, { status: 206, headers });
  }

  headers.set("Content-Length", String(size));
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, { status: 200, headers });
}
