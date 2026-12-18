/**
 * LinguaPro - SMS recovery code store.
 *
 * Codes are stored server-side, hashed with SHA-256, with strict rate
 * limiting and TTL. In the static export (GitHub Pages) this module is NOT
 * compiled - it is only used by the Node/Render build where real API routes
 * exist. That means the SMS flow only works on the Render server, which is
 * the correct architecture (no secrets or DB on GitHub Pages).
 */

import { createHash, randomInt } from "crypto";

export type StoredSmsCode = {
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  phone: string; // stored for audit only, not exposed to client
};

type CodeStore = Record<string, StoredSmsCode>; // key = phone

// In-memory for a single server process. For multi-instance Render, this
// should be swapped for a KV store (e.g. Redis). Kept simple + documented.
const store: CodeStore = {};

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 min
const RATE_LIMIT_MAX = 3; // 3 sends per phone per minute
const sendTimes: Record<string, number[]> = {};

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function generateNumericCode(digits = 6): string {
  let out = "";
  for (let i = 0; i < digits; i++) out += String(randomInt(0, 10));
  return out;
}

export function issueSmsCode(phone: string): { code: string; stored: boolean; error?: string } {
  const now = Date.now();

  const times = sendTimes[phone] ?? [];
  const recent = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    return { code: "", stored: false, error: "rate-limited" };
  }
  recent.push(now);
  sendTimes[phone] = recent;

  const code = generateNumericCode();
  store[phone] = {
    codeHash: sha256(code + phone),
    createdAt: now,
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
    phone,
  };
  return { code, stored: true };
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "expired" | "locked" | "unknown" };

export function verifySmsCode(phone: string, code: string): VerifyResult {
  const entry = store[phone];
  if (!entry) return { ok: false, reason: "unknown" };
  if (Date.now() > entry.expiresAt) {
    delete store[phone];
    return { ok: false, reason: "expired" };
  }
  if (entry.attempts >= entry.maxAttempts) {
    return { ok: false, reason: "locked" };
  }
  entry.attempts += 1;
  if (sha256(code + phone) !== entry.codeHash) {
    return { ok: false, reason: "invalid" };
  }
  // Success: mark as consumed so it cannot be reused.
  delete store[phone];
  return { ok: true };
}

/**
 * A pending password-reset token is issued only after a code is verified.
 * It is a random opaque string, hashed, with a short TTL. The client stores
 * it and later submits it to /api/account/reset-password with a new password.
 */
type ResetToken = {
  tokenHash: string;
  phone: string;
  expiresAt: number;
  used: boolean;
};
const resetTokens: Record<string, ResetToken> = {};
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

export function issueResetToken(phone: string): string {
  const raw = randomInt(0, 2 ** 32).toString(16) + randomInt(0, 2 ** 32).toString(16);
  resetTokens[sha256(raw)] = {
    tokenHash: sha256(raw),
    phone,
    expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
    used: false,
  };
  return raw;
}

export function consumeResetToken(token: string): string | null {
  const key = sha256(token);
  const entry = resetTokens[key];
  if (!entry || entry.used || Date.now() > entry.expiresAt) return null;
  entry.used = true;
  delete resetTokens[key];
  return entry.phone;
}