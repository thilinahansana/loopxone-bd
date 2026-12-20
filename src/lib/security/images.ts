import "server-only";
import sharp from "sharp";

/** Detects real image types from the file's first bytes (never trusts the name or MIME header). */
export function sniffImage(bytes: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return "png";
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

/**
 * Re-encodes an untrusted image: decodes it, resizes it to a square avatar and
 * writes a brand-new WebP. This strips EXIF/GPS metadata and anything hidden
 * inside the original file.
 */
export async function toSafeAvatar(bytes: Uint8Array, size = 320): Promise<Uint8Array> {
  const out = await sharp(bytes, { limitInputPixels: 40_000_000, failOn: "error" })
    .rotate()
    .resize(size, size, { fit: "cover", position: "attention" })
    .webp({ quality: 82 })
    .toBuffer();
  return new Uint8Array(out);
}
