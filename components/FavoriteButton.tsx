"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function FavoriteButton({
  listingId,
  initialFavorited = false,
  variant = "overlay",
  onChange,
}: {
  listingId: string;
  initialFavorited?: boolean;
  variant?: "overlay" | "inline";
  onChange?: (favorited: boolean) => void;
}) {
  const router = useRouter();
  const { status } = useSession();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [busy, setBusy] = useState(false);

  async function toggle(e: React.MouseEvent) {
    // Don't trigger the surrounding card link.
    e.preventDefault();
    e.stopPropagation();

    if (status !== "authenticated") {
      router.push("/login");
      return;
    }
    if (busy) return;

    const next = !favorited;
    setFavorited(next); // optimistic
    setBusy(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setFavorited(data.favorited);
      onChange?.(data.favorited);
    } catch {
      setFavorited(!next); // revert on failure
    } finally {
      setBusy(false);
    }
  }

  const base =
    variant === "overlay"
      ? "absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-md ring-1 ring-black/5 backdrop-blur transition-all hover:scale-110 hover:bg-white active:scale-95"
      : "inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:border-rose-200 hover:bg-rose-50 active:scale-95";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
      className={`${base} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-60`}
      disabled={busy}
    >
      <HeartIcon filled={favorited} />
    </button>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? "#f43f5e" : "none"}
      stroke={filled ? "#f43f5e" : "#64748b"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-colors"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z" />
    </svg>
  );
}
