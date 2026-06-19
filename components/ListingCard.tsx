import Link from "next/link";
import Image from "next/image";
import type { ListingWithUser } from "@/lib/queries";
import { formatPriceFromCents, formatDateRange } from "@/lib/format";
import FavoriteButton from "@/components/FavoriteButton";

export default function ListingCard({
  listing,
  favorited = false,
}: {
  listing: ListingWithUser;
  favorited?: boolean;
}) {
  const photo = listing.photos?.[0];

  return (
    <div className="card card-hover group relative flex flex-col overflow-hidden">
      <FavoriteButton listingId={listing.id} initialFavorited={favorited} />

      <Link href={`/listings/${listing.id}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {photo ? (
            <Image
              src={photo}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-slate-300">
              <HouseIcon />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent opacity-60 transition-opacity group-hover:opacity-100" />
          <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-1.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-900/20 ring-1 ring-white/20">
            {formatPriceFromCents(listing.price)}
            <span className="ml-0.5 text-xs font-semibold text-white/75">/mo</span>
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-1 text-[15px] font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
            {listing.title}
          </h3>
          <p className="mt-1 line-clamp-1 flex items-center gap-1 text-sm text-slate-500">
            <PinIcon />
            {listing.location}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
            <span className="badge-gray">{listing.beds} bed</span>
            <span className="badge-gray">{listing.baths} bath</span>
            <span className="badge-gray">{listing.rooms} rooms</span>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <CalendarIcon />
            {formatDateRange(listing.startDate, listing.endDate)}
          </p>

          <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
              {listing.user.name?.[0]?.toUpperCase() ?? "U"}
            </span>
            <span className="truncate">{listing.user.university}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}

function HouseIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-slate-400"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-slate-400"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
