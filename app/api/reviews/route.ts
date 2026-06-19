import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { reviewSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";

const reviewerSelect = {
  id: true,
  name: true,
  profileImageUrl: true,
  university: true,
} as const;

// GET /api/reviews?userId=... — reviews written about a user, newest first.
export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) return jsonError("userId is required", 400);

    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      orderBy: { createdAt: "desc" },
      include: { reviewer: { select: reviewerSelect } },
    });
    return NextResponse.json({ reviews });
  });
}

// POST /api/reviews — leave/update a review for another user. Only allowed once
// the two users have exchanged at least one message.
export async function POST(request: Request) {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("You must be signed in to leave a review", 401);

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");
    const data = reviewSchema.parse(body);

    if (data.revieweeId === user.id) {
      return jsonError("You can't review yourself", 422);
    }

    const reviewee = await prisma.user.findUnique({ where: { id: data.revieweeId } });
    if (!reviewee) return jsonError("User not found", 404);

    // Must have messaged each other (either direction) to review.
    const hasMessaged = await prisma.message.findFirst({
      where: {
        OR: [
          { senderId: user.id, recipientId: data.revieweeId },
          { senderId: data.revieweeId, recipientId: user.id },
        ],
      },
      select: { id: true },
    });
    if (!hasMessaged) {
      return jsonError("You can only review someone you've messaged", 403);
    }

    const comment = data.comment?.trim() ? data.comment.trim() : null;

    const review = await prisma.review.upsert({
      where: {
        reviewerId_revieweeId: { reviewerId: user.id, revieweeId: data.revieweeId },
      },
      update: { rating: data.rating, comment },
      create: {
        reviewerId: user.id,
        revieweeId: data.revieweeId,
        rating: data.rating,
        comment,
      },
      include: { reviewer: { select: reviewerSelect } },
    });

    return NextResponse.json({ review }, { status: 201 });
  });
}
