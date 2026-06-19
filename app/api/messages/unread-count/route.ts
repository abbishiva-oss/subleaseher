import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { jsonError, withErrorHandling } from "@/lib/api";

// GET /api/messages/unread-count — number of unread messages for the navbar.
export async function GET() {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const count = await prisma.message.count({
      where: { recipientId: user.id, isRead: false },
    });
    return NextResponse.json({ count });
  });
}
