import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { favoriteSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";

// GET /api/favorites — the current user's favorited listing ids.
export async function GET() {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const rows = await prisma.favorite.findMany({
      where: { userId: user.id },
      select: { listingId: true },
    });
    return NextResponse.json({ listingIds: rows.map((r) => r.listingId) });
  });
}

// POST /api/favorites — toggle a favorite. Returns the new state.
export async function POST(request: Request) {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("You must be signed in to save listings", 401);

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");
    const { listingId } = favoriteSchema.parse(body);

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return jsonError("Listing not found", 404);

    const existing = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: user.id, listingId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    }

    await prisma.favorite.create({ data: { userId: user.id, listingId } });
    return NextResponse.json({ favorited: true }, { status: 201 });
  });
}
