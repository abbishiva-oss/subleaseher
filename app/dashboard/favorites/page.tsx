import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { listerSelect } from "@/lib/queries";
import ListingCard from "@/components/ListingCard";

export default async function FavoritesPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { listing: { include: { user: { select: listerSelect } } } },
  });

  const listings = favorites.map((f) => f.listing);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Saved listings</h2>
        <p className="text-sm text-slate-500">Listings you&apos;ve hearted, newest first.</p>
      </div>

      {listings.length === 0 ? (
        <div className="card grid place-items-center p-12 text-center">
          <p className="font-semibold text-slate-700">No saved listings yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart on any listing to save it here.
          </p>
          <Link href="/listings" className="btn-primary mt-4">
            Browse listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} favorited />
          ))}
        </div>
      )}
    </div>
  );
}
