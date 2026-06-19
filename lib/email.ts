import { signUnsubscribe } from "@/lib/tokens";

// Email delivery via Resend (https://resend.com). Gracefully no-ops when no API
// key is configured so local/dev environments work without email set up.

const API_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.EMAIL_FROM ?? "SubleaseHub <onboarding@resend.dev>";

export function isEmailConfigured(): boolean {
  return Boolean(API_KEY);
}

export function appUrl(): string {
  return (
    process.env.AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!API_KEY) return { ok: false, skipped: true };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });
    if (!res.ok) {
      console.error("Resend send failed:", res.status, await res.text());
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error("Email send error:", err);
    return { ok: false };
  }
}

function shell(body: string, unsubscribeUrl: string): string {
  return `
  <div style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f6f7fb;padding:32px 0;">
    <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:20px 28px;">
        <span style="color:#fff;font-size:18px;font-weight:800;letter-spacing:-0.02em;">SubleaseHub</span>
      </div>
      <div style="padding:28px;color:#0f172a;line-height:1.6;">${body}</div>
      <div style="padding:16px 28px;border-top:1px solid #f1f5f9;color:#94a3b8;font-size:12px;">
        You're receiving this because you have message notifications on.
        <a href="${unsubscribeUrl}" style="color:#6366f1;">Unsubscribe</a>.
      </div>
    </div>
  </div>`;
}

/** Notify a lister that they received a new message. */
export async function sendNewMessageEmail(opts: {
  to: string;
  recipientId: string;
  senderName: string;
  listingTitle: string;
  preview: string;
}) {
  const base = appUrl();
  const unsubscribeUrl = `${base}/api/notifications/unsubscribe?u=${encodeURIComponent(
    opts.recipientId
  )}&sig=${signUnsubscribe(opts.recipientId)}`;
  const messagesUrl = `${base}/dashboard/messages`;

  const body = `
    <p style="margin:0 0 12px;font-size:16px;"><strong>${escapeHtml(
      opts.senderName
    )}</strong> sent you a message about <strong>${escapeHtml(
      opts.listingTitle
    )}</strong>.</p>
    <blockquote style="margin:0 0 20px;padding:12px 16px;background:#f8fafc;border-left:3px solid #6366f1;border-radius:8px;color:#334155;">
      ${escapeHtml(opts.preview)}
    </blockquote>
    <a href="${messagesUrl}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">Reply on SubleaseHub</a>
  `;

  return sendEmail({
    to: opts.to,
    subject: `New message from ${opts.senderName} on SubleaseHub`,
    html: shell(body, unsubscribeUrl),
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
