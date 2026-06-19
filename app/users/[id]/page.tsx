import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { getUserRating, getFavoriteListingIds, listerSelect } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { StarRatingDisplay } from "@/components/StarRating";
import ReviewForm from "@/components/ReviewForm";
import ListingCard from "@/components/ListingCard";

type Params = { params: Promise<{ id: string }> };

export default async function UserProfilePage({ params }: Params) {
  const { id } = await params;
  const viewer = await getSessionUser();

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      pronouns: true,
      university: true,
      bio: true,
      profileImageUrl: true,
      createdAt: true,
    },
  });
  if (!user) notFound();

  const isSelf = viewer?.id === user.id;

  const [rating, reviews, listings, hasMessaged, favoritesCount, favorites] =
    await Promise.all([
      getUserRating(user.id),
      prisma.review.findMany({
        where: { revieweeId: user.id },
        orderBy: { createdAt: "desc" },
        include: {
          reviewer: {
            select: { id: true, name: true, profileImageUrl: true, university: true },
          },
        },
      }),
      prisma.listing.findMany({
        where: { userId: user.id, isActive: true, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "desc" },
        include: { user: { select: listerSelect } },
      }),
      viewer && !isSelf
        ? prisma.message
            .findFirst({
              where: {
                OR: [
                  { senderId: viewer.id, recipientId: user.id },
                  { senderId: user.id, recipientId: viewer.id },
                ],
              },
              select: { id: true },
            })
            .then(Boolean)
        : Promise.resolve(false),
      prisma.favorite.count({ where: { userId: user.id } }),
      getFavoriteListingIds(viewer?.id),
    ]);

  const myReview = viewer
    ? reviews.find((r) => r.reviewer.id === viewer.id)
    : undefined;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Profile header */}
      <div className="card overflow-hidden">
        <div className="relative h-28 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 sm:h-32">
          <div
            aria-hidden
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.25), transparent 40%), radial-gradient(circle at 80% 10%, rgba(255,255,255,0.2), transparent 35%)",
            }}
          />
        </div>
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col items-center gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:gap-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-indigo-100 shadow-lg ring-4 ring-white sm:h-28 sm:w-28">
              {user.profileImageUrl ? (
                <Image src={user.profileImageUrl} alt={user.name} fill sizes="112px" className="object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center text-4xl font-bold text-indigo-700">
                  {user.name?.[0]?.toUpperCase() ?? "U"}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {user.name}
                {user.pronouns && (
                  <span className="ml-2 text-sm font-normal text-slate-400">({user.pronouns})</span>
                )}
              </h1>
              <p className="mt-0.5 text-slate-500">{user.university}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {rating.count > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 ring-1 ring-inset ring-amber-200">
                <StarRatingDisplay value={rating.average} size={18} />
                <span className="text-sm font-bold text-amber-700">{rating.average.toFixed(1)}</span>
                <span className="text-xs text-amber-600/80">({rating.count})</span>
              </span>
            ) : (
              <span className="badge-gray">No reviews yet</span>
            )}
            <span className="badge-indigo">
              {listings.length} active listing{listings.length === 1 ? "" : "s"}
            </span>
            <span className="badge-gray">{favoritesCount} saved</span>
            <span className="badge-gray">Joined {formatDate(user.createdAt)}</span>
          </div>

          {user.bio && <p className="mt-4 text-sm leading-relaxed text-slate-600">{user.bio}</p>}
        </div>
      </div>

      {/* Listings */}
      {listings.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-900">
            {isSelf ? "Your" : `${user.name.split(" ")[0]}'s`} listings
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} favorited={favorites.has(listing.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Reviews {rating.count > 0 && <span className="text-slate-400">({rating.count})</span>}
          </h2>
          {reviews.length === 0 ? (
            <div className="card mt-4 p-8 text-center text-sm text-slate-500">
              No reviews yet.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {reviews.map((r) => (
                <li key={r.id} className="card card-hover p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white shadow-sm">
                        {r.reviewer.name?.[0]?.toUpperCase() ?? "U"}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{r.reviewer.name}</p>
                        <p className="truncate text-xs text-slate-400">{r.reviewer.university}</p>
                      </div>
                    </div>
                    <StarRatingDisplay value={r.rating} size={16} />
                  </div>
                  {r.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{r.comment}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          {isSelf ? (
            <div className="card p-5 text-sm text-slate-500">This is your public profile.</div>
          ) : !viewer ? (
            <div className="card p-5 text-sm text-slate-600">
              Log in and message {user.name.split(" ")[0]} to leave a review.
            </div>
          ) : hasMessaged ? (
            <ReviewForm
              revieweeId={user.id}
              revieweeName={user.name}
              initialRating={myReview?.rating ?? 0}
              initialComment={myReview?.comment ?? ""}
              isEdit={Boolean(myReview)}
            />
          ) : (
            <div className="card p-5 text-sm text-slate-600">
              You can leave a review once you&apos;ve messaged {user.name.split(" ")[0]} about a
              listing.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
