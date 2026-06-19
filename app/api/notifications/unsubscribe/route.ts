import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyUnsubscribe } from "@/lib/tokens";
import { appUrl } from "@/lib/email";

// GET /api/notifications/unsubscribe?u=<userId>&sig=<hmac>
// One-click unsubscribe from email notifications (linked from emails).
export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("u") ?? "";
  const sig = request.nextUrl.searchParams.get("sig") ?? "";

  const valid = userId && sig && verifyUnsubscribe(userId, sig);
  if (valid) {
    await prisma.user
      .update({ where: { id: userId }, data: { emailOnMessage: false } })
      .catch(() => {});
  }

  const base = appUrl();
  const body = valid
    ? `<h1 style="margin:0 0 8px;font-size:20px;">You're unsubscribed</h1>
       <p style="margin:0 0 20px;color:#475569;">You won't receive email notifications for new messages anymore. You can re-enable them anytime in your settings.</p>
       <a href="${base}/dashboard/settings" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">Notification settings</a>`
    : `<h1 style="margin:0 0 8px;font-size:20px;">Invalid link</h1>
       <p style="margin:0;color:#475569;">This unsubscribe link is invalid or has expired. You can manage notifications in your settings.</p>`;

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe — SubleaseHub</title></head>
  <body style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f6f7fb;margin:0;padding:48px 16px;">
    <div style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;color:#0f172a;">
      <div style="font-weight:800;color:#4f46e5;margin-bottom:16px;">SubleaseHub</div>
      ${body}
    </div>
  </body></html>`;

  return new Response(html, {
    status: valid ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
