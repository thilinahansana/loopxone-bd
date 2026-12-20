import { NextResponse, type NextRequest } from "next/server";
import { hasSession } from "@/lib/auth/guards";
import { isValidStoragePath, putObject, storageMode } from "@/lib/storage";
import { MEDIA_KINDS, UPLOAD_TARGETS, type Bucket } from "@/lib/storage/media-types";

/**
 * Local-development upload endpoint (used only when Supabase Storage is not
 * configured). With Supabase, the browser uploads straight to a signed URL.
 */
export const dynamic = "force-dynamic";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function PUT(request: NextRequest) {
  if (!(await hasSession("admin"))) return notFound();
  if (storageMode() !== "local") return notFound();

  const bucket = request.nextUrl.searchParams.get("bucket") as Bucket | null;
  const path = request.nextUrl.searchParams.get("path") ?? "";
  if ((bucket !== "private-media" && bucket !== "public-gallery") || !isValidStoragePath(path)) {
    return NextResponse.json({ error: "Invalid upload target." }, { status: 400 });
  }

  // The folder decides which kind of file is allowed (e.g. music/ → audio).
  const folder = path.split("/")[0];
  const ext = path.split(".").pop() ?? "";
  const target = Object.values(UPLOAD_TARGETS).find((t) => t.bucket === bucket && t.folder === folder);
  if (!target) return NextResponse.json({ error: "Invalid upload target." }, { status: 400 });
  const kind = MEDIA_KINDS[target.kind];
  const contentType = request.headers.get("content-type") ?? "";
  const expectedExt = (kind.types as Record<string, string>)[contentType];
  if (!expectedExt || expectedExt !== ext) return NextResponse.json({ error: "File type mismatch." }, { status: 415 });

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > kind.maxBytes) return NextResponse.json({ error: "File too large." }, { status: 413 });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > kind.maxBytes) {
    return NextResponse.json({ error: "File too large or empty." }, { status: 413 });
  }

  await putObject(bucket, path, bytes, contentType);
  return NextResponse.json({ ok: true, path });
}
