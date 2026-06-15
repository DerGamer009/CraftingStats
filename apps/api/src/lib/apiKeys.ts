import { randomBytes } from "node:crypto";
import argon2 from "argon2";

/**
 * API keys are formatted `cs_live_<22-char base32 prefix>_<32-char body>`.
 * The prefix is shown in the UI for identification and is also used as an
 * index when looking the key up server-side.
 */
const KEY_NAMESPACE = "cs_live";
const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567"; // RFC4648-ish, no 0/1/i/o
const PREFIX_LEN = 12;
const BODY_LEN = 32;

function randomBase32(len: number): string {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += ALPHABET[bytes[i]! % ALPHABET.length];
  }
  return out;
}

export interface GeneratedApiKey {
  plaintext: string;
  prefix: string;
  hash: string;
}

export async function generateApiKey(): Promise<GeneratedApiKey> {
  const prefix = randomBase32(PREFIX_LEN);
  const body = randomBase32(BODY_LEN);
  const plaintext = `${KEY_NAMESPACE}_${prefix}_${body}`;
  const hash = await argon2.hash(plaintext, { type: argon2.argon2id });
  return { plaintext, prefix, hash };
}

export function parseAuthorizationHeader(value: string | undefined): string | null {
  if (!value) return null;
  const m = /^Bearer\s+(.+)$/i.exec(value.trim());
  if (!m) return null;
  return m[1]!.trim();
}

export function extractPrefix(key: string): string | null {
  const parts = key.split("_");
  // cs_live_<prefix>_<body>
  if (parts.length !== 4) return null;
  if (parts[0] !== "cs" || parts[1] !== "live") return null;
  return parts[2] ?? null;
}

export async function verifyApiKey(plaintext: string, hash: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plaintext);
  } catch {
    return false;
  }
}
