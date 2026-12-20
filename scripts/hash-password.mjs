#!/usr/bin/env node
/**
 * Generates a password hash for PRIVATE_PASSWORD_HASH or ADMIN_PASSWORD_HASH.
 *
 *   npm run hash-password -- "the secret password"
 *
 * Copy the printed value into .env.local (and into Vercel's environment
 * variables). Never commit the plain password.
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash-password -- "your password"');
  process.exit(1);
}

const N = 16384;
const r = 8;
const p = 1;
const salt = randomBytes(16);
const hash = scryptSync(password.normalize("NFKC").trim(), salt, 64, {
  N,
  r,
  p,
  maxmem: 256 * N * r,
});

console.log(`scrypt:${N}:${r}:${p}:${salt.toString("base64")}:${hash.toString("base64")}`);
