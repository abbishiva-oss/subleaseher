"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPriceFromCents, daysUntil } from "@/lib/format";

type Props = {
  listing: {
    id: string;
    title: string;
    location: string;
    price: number;
    isActive: boolean;
    photo: string | null;
    messageCount: number;
    expiresAt: string | null;
  };
};

export default function MyListingRow({ listing }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const days = listing.expiresAt ? daysUntil(listing.expiresAt) : null;
  const expired = days !== null && days <= 0;
  const soon = days !== null && days > 0 && days <= 7;

  async function toggleActive() {
    setBusy(true);
    await fetch(`/api/listings/${listing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !listing.isActive }),
    });
    setBusy(false);
    router.refresh();
  }

  async function renew() {
    setBusy(true);
    await fetch(`/api/listings/${listing.id}/renew`, { method: "POST" });
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    setBusy(true);
    await fetch(`/api/listings/${listing.id}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="card card-hover flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
          {listing.photo && (
            <Image src={listing.photo} alt={listing.title} fill sizes="80px" className="object-cover" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/listings/${listing.id}`} className="truncate font-semibold text-slate-900 hover:underline">
              {listing.title}
            </Link>
            <span className={listing.isActive ? "badge-green" : "badge-gray"}>
              {listing.isActive ? "Active" : "Inactive"}
            </span>
            {expired && <span className="badge bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20">Expired</span>}
          </div>
          <p className="truncate text-sm text-slate-500">{listing.location}</p>
          <p className="text-sm text-slate-600">
            {formatPriceFromCents(listing.price)}/mo · {listing.messageCount} message
            {listing.messageCount === 1 ? "" : "s"}
            {days !== null && !expired && (
              <span className={soon ? "font-medium text-amber-600" : "text-slate-400"}>
                {" "}
                · Expires in {days} day{days === 1 ? "" : "s"}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-shrink-0 flex-wrap gap-1.5 sm:flex-col">
        <Link href={`/listings/${listing.id}/edit`} className="btn-secondary px-3 py-1.5 text-xs">
          Edit
        </Link>
        {expired || soon ? (
          <button onClick={renew} disabled={busy} className="btn-primary px-3 py-1.5 text-xs">
            Renew 30 days
          </button>
        ) : (
          <button onClick={toggleActive} disabled={busy} className="btn-secondary px-3 py-1.5 text-xs">
            {listing.isActive ? "Deactivate" : "Activate"}
          </button>
        )}
        <button onClick={remove} disabled={busy} className="btn px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50">
          Delete
        </button>
      </div>
    </div>
  );
}
