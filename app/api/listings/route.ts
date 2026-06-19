import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { listingSchema, listingFiltersSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";
import { getListings, listerSelect } from "@/lib/queries";

// GET /api/listings — browse with search + filters and pagination.
export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const filters = listingFiltersSchema.parse(params);
    const result = await getListings(filters);
    return NextResponse.json(result);
  });
}

// POST /api/listings — create a listing (must be signed in).
export async function POST(request: Request) {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("You must be signed in to create a listing", 401);

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");

    const data = listingSchema.parse(body);

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (end < start) {
      return jsonError("End date must be after the start date", 422);
    }

    // New listings stay live for 30 days (extendable via renewal).
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const listing = await prisma.listing.create({
      data: {
        userId: user.id,
        title: data.title,
        description: data.description,
        price: Math.round(data.priceDollars * 100),
        location: data.location,
        beds: data.beds,
        baths: data.baths,
        rooms: data.rooms,
        startDate: start,
        endDate: end,
        photos: data.photos,
        amenities: data.amenities,
        isActive: data.isActive,
        expiresAt,
      },
      include: { user: { select: listerSelect } },
    });

    return NextResponse.json({ listing }, { status: 201 });
  });
}
