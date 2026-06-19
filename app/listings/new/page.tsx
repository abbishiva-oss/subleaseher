import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import ListingForm from "@/components/ListingForm";

export default async function NewListingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Post a sublease</h1>
      <p className="mt-1 text-sm text-slate-500">
        Share the details so students can find your place.
      </p>
      <div className="mt-6">
        <ListingForm />
      </div>
    </div>
  );
}
