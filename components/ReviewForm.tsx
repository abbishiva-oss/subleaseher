"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarRatingInput } from "@/components/StarRating";

export default function ReviewForm({
  revieweeId,
  revieweeName,
  initialRating = 0,
  initialComment = "",
  isEdit = false,
}: {
  revieweeId: string;
  revieweeName: string;
  initialRating?: number;
  initialComment?: string;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (rating < 1) {
      setError("Please pick a star rating.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revieweeId, rating, comment }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not submit your review.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <div>
        <h3 className="font-semibold text-slate-900">
          {isEdit ? "Update your review" : `Review ${revieweeName.split(" ")[0]}`}
        </h3>
        <p className="text-sm text-slate-500">Share how your interaction went.</p>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}

      <div>
        <span className="label">Your rating</span>
        <StarRatingInput value={rating} onChange={setRating} />
      </div>

      <div>
        <label className="label">Comment (optional)</label>
        <textarea
          className="input min-h-24 resize-y"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Responsive, easy to coordinate with, accurate listing…"
          maxLength={2000}
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Submitting…" : isEdit ? "Update review" : "Submit review"}
      </button>
    </form>
  );
}
