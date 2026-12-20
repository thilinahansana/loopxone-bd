import "server-only";
import { createHash } from "node:crypto";

/**
 * Normalises a treasure-hunt answer so small differences don't matter:
 * case, accents, punctuation and extra spaces are ignored.
 * "5th of January!" and "5th of january" match; answers are compared only
 * on the server, as SHA-256 hashes.
 */
export function normalizeAnswer(answer: string): string {
  return answer
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function hashAnswer(answer: string): string {
  return createHash("sha256").update(normalizeAnswer(answer)).digest("hex");
}
