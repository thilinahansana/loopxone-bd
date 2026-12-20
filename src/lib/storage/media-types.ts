/**
 * Allowed upload kinds. Shared by the admin uploader (client) and the server
 * so both enforce the same types and limits.
 */
export const MEDIA_KINDS = {
  image: {
    label: "Image",
    maxBytes: 10 * 1024 * 1024,
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" },
  },
  audio: {
    label: "Audio",
    maxBytes: 30 * 1024 * 1024,
    types: { "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/ogg": "ogg" },
  },
  video: {
    label: "Video",
    maxBytes: 100 * 1024 * 1024,
    types: { "video/mp4": "mp4", "video/webm": "webm" },
  },
} as const;

export type MediaKind = keyof typeof MEDIA_KINDS;

/** Where each kind of upload lives. Everything is private media. */
export const UPLOAD_TARGETS = {
  memory: { bucket: "private-media", folder: "memories", kind: "image" },
  "track-audio": { bucket: "private-media", folder: "music", kind: "audio" },
  "track-artwork": { bucket: "private-media", folder: "artwork", kind: "image" },
  gift: { bucket: "private-media", folder: "gifts", kind: "image" },
  "finale-photo": { bucket: "private-media", folder: "finale", kind: "image" },
  "finale-video": { bucket: "private-media", folder: "finale", kind: "video" },
} as const;

export type UploadTarget = keyof typeof UPLOAD_TARGETS;
export type Bucket = "private-media" | "public-gallery";

/** Accept attribute value for an <input type="file">. */
export function acceptFor(target: UploadTarget): string {
  return Object.keys(MEDIA_KINDS[UPLOAD_TARGETS[target].kind].types).join(",");
}

/** Storage paths are always "<folder>/<uuid>.<ext>". */
export const STORAGE_PATH = /^[a-z-]+\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

export const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  ogg: "audio/ogg",
  mp4: "video/mp4",
  webm: "video/webm",
};

/** URL under which a private file is served (authenticated route). */
export function privateMediaUrl(path: string | null | undefined): string | null {
  return path ? `/api/private/media/${path}` : null;
}
