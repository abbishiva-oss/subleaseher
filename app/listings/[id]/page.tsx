import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getListingById, getUserRating } from "@/lib/queries";
import { getSessionUser } from "@/lib/session";
import { formatPriceFromCents, formatDateRange } from "@/lib/format";
import { amenityLabel } from "@/lib/amenities";
import PhotoGallery from "@/components/PhotoGallery";
import ContactSeller from "@/components/ContactSeller";
import FavoriteButton from "@/components/FavoriteButton";
import { StarRatingDisplay } from "@/components/StarRating";

type Params = { params: Promise<{ id: string }> };

export default async function ListingDetailPage({ params }: Params) {
  const { id } = await params;
  const [listing, sessionUser] = await Promise.all([
    getListingById(id),
    getSessionUser(),
  ]);

  if (!listing) notFound();

  const isOwner = sessionUser?.id === listing.userId;
  const [rating, favorited] = await Promise.all([
    getUserRating(listing.userId),
    sessionUser && !isOwner
      ? prisma.favorite
          .findUnique({
            where: {
              userId_listingId: { userId: sessionUser.id, listingId: listing.id },
            },
          })
          .then(Boolean)
      : Promise.resolve(false),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/listings" className="text-sm text-slate-500 hover:text-slate-800">
        ← Back to listings
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <PhotoGallery photos={listing.photos} title={listing.title} />

          <div className="mt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{listing.title}</h1>
                <p className="mt-1 text-slate-500">{listing.location}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-slate-900">
                  {formatPriceFromCents(listing.price)}
                </div>
                <div className="text-sm text-slate-500">per month</div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-md">
              <Stat label="Beds" value={listing.beds} />
              <Stat label="Baths" value={listing.baths} />
              <Stat label="Rooms" value={listing.rooms} />
            </div>

            <div className="card mt-5 p-4">
              <p className="text-sm font-medium text-slate-500">Available</p>
              <p className="text-slate-900">
                {formatDateRange(listing.startDate, listing.endDate)}
              </p>
            </div>

            {listing.amenities.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-semibold text-slate-900">Amenities</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.amenities.map((a) => (
                    <span key={a} className="badge-indigo">
                      {amenityLabel(a)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <h2 className="text-lg font-semibold text-slate-900">About this place</h2>
              <p className="mt-2 whitespace-pre-line text-slate-700">
                {listing.description}
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {!isOwner && (
            <div className="card flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Save this listing</p>
                <p className="text-xs text-slate-500">Find it later in your favorites.</p>
              </div>
              <FavoriteButton
                listingId={listing.id}
                initialFavorited={favorited}
                variant="inline"
              />
            </div>
          )}

          <div className="card p-5">
            <h3 className="text-sm font-medium text-slate-500">Listed by</h3>
            <div className="mt-2 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">
                {listing.user.name?.[0]?.toUpperCase() ?? "U"}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">
                  <Link href={`/users/${listing.user.id}`} className="hover:text-indigo-600">
                    {listing.user.name}
                  </Link>
                  {listing.user.pronouns && (
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      ({listing.user.pronouns})
                    </span>
                  )}
                </p>
                <p className="truncate text-sm text-slate-500">{listing.user.university}</p>
                {rating.count > 0 ? (
                  <div className="mt-1 flex items-center gap-1.5">
                    <StarRatingDisplay value={rating.average} size={14} />
                    <span className="text-xs text-slate-500">
                      {rating.average.toFixed(1)} · {rating.count} review
                      {rating.count === 1 ? "" : "s"}
                    </span>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">No reviews yet</p>
                )}
              </div>
            </div>
            {listing.user.bio && (
              <p className="mt-3 text-sm text-slate-600">{listing.user.bio}</p>
            )}
            <Link
              href={`/users/${listing.user.id}`}
              className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
            >
              View profile & reviews →
            </Link>
          </div>

          {isOwner ? (
            <div className="card p-5">
              <p className="text-sm text-slate-600">This is your listing.</p>
              <div className="mt-3 flex gap-2">
                <Link href={`/listings/${listing.id}/edit`} className="btn-secondary flex-1">
                  Edit
                </Link>
                <Link href="/dashboard/listings" className="btn-secondary flex-1">
                  Manage
                </Link>
              </div>
            </div>
          ) : (
            <ContactSeller
              listingId={listing.id}
              recipientId={listing.userId}
              recipientName={listing.user.name}
            />
          )}
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-3 text-center">
      <div className="text-xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}
