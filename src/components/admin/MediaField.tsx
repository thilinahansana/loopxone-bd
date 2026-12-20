"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FileAudio, FileVideo, ImageIcon, LoaderCircle, Upload, X } from "lucide-react";
import { requestUpload } from "@/app/admin/content-actions";
import { acceptFor, MEDIA_KINDS, UPLOAD_TARGETS, type UploadTarget } from "@/lib/storage/media-types";

async function uploadFile(target: UploadTarget, file: File): Promise<string> {
  const ticket = await requestUpload(target, file.type, file.size);
  if (!ticket.ok) throw new Error(ticket.message);

  if (ticket.mode === "local") {
    const res = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
    if (!res.ok) throw new Error("Upload failed.");
    return ticket.path;
  }

  // Straight to Supabase Storage with a one-time signed upload token.
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(ticket.supabaseUrl, ticket.anonKey, { auth: { persistSession: false } });
  const { error } = await client.storage.from(ticket.bucket).uploadToSignedUrl(ticket.path, ticket.token, file, {
    contentType: file.type,
  });
  if (error) throw new Error("Upload failed.");
  return ticket.path;
}

/**
 * Upload control for one file. The chosen file is uploaded immediately and its
 * storage path is submitted with the surrounding form in a hidden input.
 */
export function MediaField({
  label,
  name,
  target,
  initialPath,
  initialUrl,
  hint,
  dimensionNames,
  initialDimensions,
  durationName,
  initialDuration,
}: {
  label: string;
  name: string;
  target: UploadTarget;
  initialPath: string | null;
  initialUrl: string | null;
  hint?: string;
  /** Also submit the image's width/height under these names. */
  dimensionNames?: [string, string];
  initialDimensions?: [number | null, number | null];
  /** Also submit an audio file's duration (seconds) under this name. */
  durationName?: string;
  initialDuration?: number | null;
}) {
  const id = useId();
  const kind = UPLOAD_TARGETS[target].kind;
  const [path, setPath] = useState(initialPath ?? "");
  const [preview, setPreview] = useState<string | null>(initialUrl);
  const [dims, setDims] = useState<[number | null, number | null] | null>(initialDimensions ?? null);
  const [duration, setDuration] = useState<number | null>(initialDuration ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const limits = MEDIA_KINDS[kind];
    if (!(file.type in limits.types)) return setError(`Please choose a ${Object.values(limits.types).join(", ")} file.`);
    if (file.size > limits.maxBytes) return setError(`Files must be under ${Math.round(limits.maxBytes / 1024 / 1024)} MB.`);

    setBusy(true);
    try {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(file);
      if (kind === "image" && dimensionNames) {
        const bmp = await createImageBitmap(file);
        setDims([bmp.width, bmp.height]);
        bmp.close();
      }
      if (kind === "audio" && durationName) {
        const a = new Audio(objectUrl.current);
        await new Promise<void>((resolve) => {
          a.onloadedmetadata = () => resolve();
          a.onerror = () => resolve();
        });
        if (Number.isFinite(a.duration)) setDuration(Math.round(a.duration));
      }
      const uploaded = await uploadFile(target, file);
      setPath(uploaded);
      setPreview(objectUrl.current);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const Icon = kind === "audio" ? FileAudio : kind === "video" ? FileVideo : ImageIcon;

  return (
    <div>
      <span className="admin-label" id={`${id}-label`}>{label}</span>
      <input type="hidden" name={name} value={path} />
      {dimensionNames && (
        <>
          <input type="hidden" name={dimensionNames[0]} value={dims?.[0] ?? ""} />
          <input type="hidden" name={dimensionNames[1]} value={dims?.[1] ?? ""} />
        </>
      )}
      {durationName && <input type="hidden" name={durationName} value={duration ?? ""} />}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/5 text-ivory/30">
          {path && preview && kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of private media
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <Icon className="size-7" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1">
          {path && preview && kind === "audio" && <audio src={preview} controls preload="none" className="h-9 w-full max-w-xs" />}
          {path && preview && kind === "video" && (
            <video src={preview} controls preload="metadata" className="max-h-32 rounded-lg" />
          )}
          {!path && <p className="text-xs text-ivory/45">No file yet</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            <label className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-gold/30 px-3.5 text-xs font-semibold text-gold hover:bg-gold/10 focus-within:ring-2 focus-within:ring-gold ${busy ? "pointer-events-none opacity-50" : ""}`}>
              {busy ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden /> : <Upload className="size-3.5" aria-hidden />}
              {busy ? "Uploading…" : path ? "Replace" : "Upload"}
              <input
                type="file"
                accept={acceptFor(target)}
                className="sr-only"
                aria-labelledby={`${id}-label`}
                disabled={busy}
                onChange={(e) => {
                  void onFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {path && !busy && (
              <button type="button" onClick={() => { setPath(""); setPreview(null); setDims(null); setDuration(null); }} className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs text-ivory/50 hover:text-rose-200">
                <X className="size-3.5" aria-hidden /> Remove
              </button>
            )}
          </div>
        </div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-rose-300">{error}</p>}
      {hint && <p className="admin-hint">{hint}</p>}
      {path !== (initialPath ?? "") && !busy && <p className="admin-hint text-gold/80">Remember to save to keep this change.</p>}
    </div>
  );
}
