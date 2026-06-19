// Admin access is gated by an allowlist of emails configured via the
// ADMIN_EMAILS env var (comma-separated). This keeps things simple for the
// MVP without requiring a role column / migration. Pure helpers only — no
// session import here so it can be safely used inside the NextAuth config.

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}
