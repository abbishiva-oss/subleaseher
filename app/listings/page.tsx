import Link from "next/link";
import { listingFiltersSchema } from "@/lib/validations";
import { getListings, getFavoriteListingIds } from "@/lib/queries";
import { getSessionUser } from "@/lib/session";
import ListingCard from "@/components/ListingCard";
import SearchFilters, { type FilterValues } from "@/components/SearchFilters";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  // Normalize to a flat string record for parsing.
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") flat[k] = v;
    else if (Array.isArray(v) && v[0]) flat[k] = v[0];
  }

  const filters = listingFiltersSchema.parse(flat);
  const [{ listings, pagination }, sessionUser] = await Promise.all([
    getListings(filters),
    getSessionUser(),
  ]);
  const favorites = await getFavoriteListingIds(sessionUser?.id);

  const initial: FilterValues = {
    q: flat.q,
    location: flat.location,
    minPrice: flat.minPrice,
    maxPrice: flat.maxPrice,
    beds: flat.beds,
    startDate: flat.startDate,
    endDate: flat.endDate,
    amenities: flat.amenities ? flat.amenities.split(",").filter(Boolean) : [],
  };

  // Preserve current filters when paginating.
  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(flat).forEach(([k, v]) => {
      if (k !== "page" && v) params.set(k, v);
    });
    params.set("page", String(page));
    return `/listings?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Browse subleases</h1>
          <p className="text-sm text-slate-500">
            {pagination.total} listing{pagination.total === 1 ? "" : "s"} available
          </p>
        </div>
        <Link href="/listings/new" className="btn-primary hidden sm:inline-flex">
          Post a sublease
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <SearchFilters initial={initial} />
        </aside>

        <section>
          {listings.length === 0 ? (
            <div className="card grid place-items-center p-16 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-400 ring-1 ring-indigo-100">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>
              <p className="mt-4 text-lg font-bold text-slate-800">No listings found</p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Try widening your price range, clearing some filters, or check back
                soon — new subleases are posted often.
              </p>
              <Link href="/listings" className="btn-secondary mt-5">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  favorited={favorites.has(listing.id)}
                />
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              {pagination.page > 1 ? (
                <Link href={pageHref(pagination.page - 1)} className="btn-secondary px-4">
                  ← Prev
                </Link>
              ) : (
                <span className="btn-secondary cursor-not-allowed px-4 opacity-40">← Prev</span>
              )}
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                Page <span className="text-indigo-600">{pagination.page}</span> of{" "}
                {pagination.totalPages}
              </span>
              {pagination.page < pagination.totalPages ? (
                <Link href={pageHref(pagination.page + 1)} className="btn-secondary px-4">
                  Next →
                </Link>
              ) : (
                <span className="btn-secondary cursor-not-allowed px-4 opacity-40">Next →</span>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
