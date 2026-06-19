import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import MyListingRow from "@/components/MyListingRow";

export default async function MyListingsPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const listings = await prisma.listing.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { messages: true } } },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">My listings</h2>
        <Link href="/listings/new" className="text-sm font-semibold text-indigo-600 hover:underline">
          + New
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="card grid place-items-center p-10 text-center">
          <p className="font-semibold text-slate-700">You have no listings yet</p>
          <Link href="/listings/new" className="btn-primary mt-3">
            Post your first sublease
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <MyListingRow
              key={listing.id}
              listing={{
                id: listing.id,
                title: listing.title,
                location: listing.location,
                price: listing.price,
                isActive: listing.isActive,
                photo: listing.photos[0] ?? null,
                messageCount: listing._count.messages,
                expiresAt: listing.expiresAt ? listing.expiresAt.toISOString() : null,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
