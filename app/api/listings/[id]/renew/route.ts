import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { jsonError, withErrorHandling } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

// POST /api/listings/[id]/renew — owner-only; extends the listing 30 more days
// from now and reactivates it.
export async function POST(_request: Request, { params }: Params) {
  return withErrorHandling(async () => {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const existing = await prisma.listing.findUnique({ where: { id } });
    if (!existing) return jsonError("Listing not found", 404);
    if (existing.userId !== user.id) {
      return jsonError("You can only renew your own listings", 403);
    }

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const listing = await prisma.listing.update({
      where: { id },
      data: { expiresAt, isActive: true },
    });

    return NextResponse.json({ listing });
  });
}
