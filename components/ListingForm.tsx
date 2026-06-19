"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/ImageUploader";
import { AMENITIES } from "@/lib/amenities";

export type ListingFormValues = {
  title: string;
  description: string;
  priceDollars: string;
  location: string;
  beds: string;
  baths: string;
  rooms: string;
  startDate: string;
  endDate: string;
  photos: string[];
  amenities: string[];
  isActive: boolean;
};

const empty: ListingFormValues = {
  title: "",
  description: "",
  priceDollars: "",
  location: "",
  beds: "1",
  baths: "1",
  rooms: "1",
  startDate: "",
  endDate: "",
  photos: [],
  amenities: [],
  isActive: true,
};

export default function ListingForm({
  initial,
  listingId,
}: {
  initial?: Partial<ListingFormValues>;
  listingId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ListingFormValues>({ ...empty, ...initial });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(listingId);

  function field<K extends keyof ListingFormValues>(key: K) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      title: form.title,
      description: form.description,
      priceDollars: Number(form.priceDollars),
      location: form.location,
      beds: Number(form.beds),
      baths: Number(form.baths),
      rooms: Number(form.rooms),
      startDate: form.startDate,
      endDate: form.endDate,
      photos: form.photos,
      amenities: form.amenities,
      isActive: form.isActive,
    };

    const res = await fetch(
      isEdit ? `/api/listings/${listingId}` : "/api/listings",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Could not save the listing.");
      return;
    }
    router.push(`/listings/${data.listing.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}

      <div>
        <label className="label">Title</label>
        <input className="input" required value={form.title} onChange={field("title")} placeholder="Sunny 1BR near North Campus" />
      </div>

      <div>
        <label className="label">Description</label>
        <textarea className="input min-h-32 resize-y" required value={form.description} onChange={field("description")} placeholder="Describe the space, amenities, roommates, and any rules…" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Price ($ / month)</label>
          <input type="number" min="1" step="1" required className="input" value={form.priceDollars} onChange={field("priceDollars")} />
        </div>
        <div>
          <label className="label">Location</label>
          <input className="input" required value={form.location} onChange={field("location")} placeholder="Ann Arbor, MI" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label">Beds</label>
          <input type="number" min="0" required className="input" value={form.beds} onChange={field("beds")} />
        </div>
        <div>
          <label className="label">Baths</label>
          <input type="number" min="0" required className="input" value={form.baths} onChange={field("baths")} />
        </div>
        <div>
          <label className="label">Total rooms</label>
          <input type="number" min="0" required className="input" value={form.rooms} onChange={field("rooms")} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Start date</label>
          <input type="date" required className="input" value={form.startDate} onChange={field("startDate")} />
        </div>
        <div>
          <label className="label">End date</label>
          <input type="date" required className="input" value={form.endDate} onChange={field("endDate")} />
        </div>
      </div>

      <div>
        <span className="label">Amenities</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {AMENITIES.map((a) => {
            const checked = form.amenities.includes(a.value);
            return (
              <label
                key={a.value}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  checked
                    ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-indigo-600"
                  checked={checked}
                  onChange={() =>
                    setForm((f) => ({
                      ...f,
                      amenities: checked
                        ? f.amenities.filter((x) => x !== a.value)
                        : [...f.amenities, a.value],
                    }))
                  }
                />
                {a.label}
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label">Photos</label>
        <ImageUploader
          value={form.photos}
          onChange={(photos) => setForm((f) => ({ ...f, photos }))}
        />
      </div>

      {isEdit && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
          Listing is active (visible in search)
        </label>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Saving…" : isEdit ? "Save changes" : "Publish listing"}
      </button>
    </form>
  );
}
