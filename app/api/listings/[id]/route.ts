import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { listingUpdateSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";
import { listerSelect } from "@/lib/queries";

type Params = { params: Promise<{ id: string }> };

// GET /api/listings/[id] — full listing detail including the lister's profile.
export async function GET(_request: Request, { params }: Params) {
  return withErrorHandling(async () => {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { user: { select: { ...listerSelect, bio: true, phone: true } } },
    });
    if (!listing) return jsonError("Listing not found", 404);
    return NextResponse.json({ listing });
  });
}

// PATCH /api/listings/[id] — owner-only update.
export async function PATCH(request: Request, { params }: Params) {
  return withErrorHandling(async () => {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const existing = await prisma.listing.findUnique({ where: { id } });
    if (!existing) return jsonError("Listing not found", 404);
    if (existing.userId !== user.id) {
      return jsonError("You can only edit your own listings", 403);
    }

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");
    const data = listingUpdateSchema.parse(body);

    const start = data.startDate ? new Date(data.startDate) : existing.startDate;
    const end = data.endDate ? new Date(data.endDate) : existing.endDate;
    if (end < start) {
      return jsonError("End date must be after the start date", 422);
    }

    const listing = await prisma.listing.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.priceDollars !== undefined
          ? { price: Math.round(data.priceDollars * 100) }
          : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.beds !== undefined ? { beds: data.beds } : {}),
        ...(data.baths !== undefined ? { baths: data.baths } : {}),
        ...(data.rooms !== undefined ? { rooms: data.rooms } : {}),
        ...(data.startDate !== undefined ? { startDate: start } : {}),
        ...(data.endDate !== undefined ? { endDate: end } : {}),
        ...(data.photos !== undefined ? { photos: data.photos } : {}),
        ...(data.amenities !== undefined ? { amenities: data.amenities } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: { user: { select: listerSelect } },
    });

    return NextResponse.json({ listing });
  });
}

// DELETE /api/listings/[id] — owner-only delete.
export async function DELETE(_request: Request, { params }: Params) {
  return withErrorHandling(async () => {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const existing = await prisma.listing.findUnique({ where: { id } });
    if (!existing) return jsonError("Listing not found", 404);
    if (existing.userId !== user.id) {
      return jsonError("You can only delete your own listings", 403);
    }

    await prisma.listing.delete({ where: { id } });
    return NextResponse.json({ success: true });
  });
}
