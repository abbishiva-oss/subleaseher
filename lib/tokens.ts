import crypto from "crypto";

// Lightweight HMAC tokens for one-click email unsubscribe links. Signed with
// AUTH_SECRET so links can't be forged for arbitrary users.

function secret(): string {
  return process.env.AUTH_SECRET ?? "dev-only-secret";
}

export function signUnsubscribe(userId: string): string {
  return crypto
    .createHmac("sha256", secret())
    .update(`unsubscribe:${userId}`)
    .digest("hex");
}

export function verifyUnsubscribe(userId: string, sig: string): boolean {
  const expected = signUnsubscribe(userId);
  if (sig.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}
