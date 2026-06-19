import { notFound, redirect } from "next/navigation";
import { getListingById } from "@/lib/queries";
import { getSessionUser } from "@/lib/session";
import ListingForm, { type ListingFormValues } from "@/components/ListingForm";

type Params = { params: Promise<{ id: string }> };

// yyyy-mm-dd for <input type="date">.
function toDateInput(value: Date): string {
  return new Date(value).toISOString().slice(0, 10);
}

export default async function EditListingPage({ params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const listing = await getListingById(id);
  if (!listing) notFound();
  if (listing.userId !== user.id) redirect(`/listings/${id}`);

  const initial: Partial<ListingFormValues> = {
    title: listing.title,
    description: listing.description,
    priceDollars: String(listing.price / 100),
    location: listing.location,
    beds: String(listing.beds),
    baths: String(listing.baths),
    rooms: String(listing.rooms),
    startDate: toDateInput(listing.startDate),
    endDate: toDateInput(listing.endDate),
    photos: listing.photos,
    amenities: listing.amenities,
    isActive: listing.isActive,
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Edit listing</h1>
      <div className="mt-6">
        <ListingForm initial={initial} listingId={listing.id} />
      </div>
    </div>
  );
}
