import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { listingFiltersSchema } from "@/lib/validations";

export type ListingFilters = z.infer<typeof listingFiltersSchema>;

export const listerSelect = {
  id: true,
  name: true,
  university: true,
  profileImageUrl: true,
  pronouns: true,
} as const;

// Builds a Prisma `where` clause from validated browse filters.
export function buildListingWhere(filters: ListingFilters) {
  // Only active, non-expired listings appear in browse/search.
  const where: Prisma.ListingWhereInput = {
    isActive: true,
    expiresAt: { gt: new Date() },
  };

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { location: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.location) {
    where.location = { contains: filters.location, mode: "insensitive" };
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};
    if (filters.minPrice !== undefined) where.price.gte = filters.minPrice * 100;
    if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice * 100;
  }
  if (filters.beds !== undefined) {
    where.beds = { gte: filters.beds };
  }
  if (filters.amenities?.length) {
    where.amenities = { hasEvery: filters.amenities };
  }
  // Availability overlap with the requested window.
  if (filters.startDate && !Number.isNaN(Date.parse(filters.startDate))) {
    where.endDate = { gte: new Date(filters.startDate) };
  }
  if (filters.endDate && !Number.isNaN(Date.parse(filters.endDate))) {
    where.startDate = { lte: new Date(filters.endDate) };
  }

  return where;
}

export async function getListings(filters: ListingFilters) {
  const where = buildListingWhere(filters);

  const [total, listings] = await Promise.all([
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      include: { user: { select: listerSelect } },
    }),
  ]);

  return {
    listings,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

export async function getListingById(id: string) {
  return prisma.listing.findUnique({
    where: { id },
    include: {
      user: { select: { ...listerSelect, bio: true, phone: true } },
    },
  });
}

export type ListingWithUser = Awaited<
  ReturnType<typeof getListings>
>["listings"][number];

/** Average rating + review count for a user (the reviewee). */
export async function getUserRating(userId: string) {
  const agg = await prisma.review.aggregate({
    where: { revieweeId: userId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  return {
    average: agg._avg.rating ?? 0,
    count: agg._count.rating,
  };
}

/** Set of listing ids the user has favorited (for hydrating heart buttons). */
export async function getFavoriteListingIds(
  userId: string | undefined
): Promise<Set<string>> {
  if (!userId) return new Set();
  const rows = await prisma.favorite.findMany({
    where: { userId },
    select: { listingId: true },
  });
  return new Set(rows.map((r) => r.listingId));
}
