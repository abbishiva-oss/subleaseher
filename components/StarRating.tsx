"use client";

import { useId, useState } from "react";

const STAR_PATH =
  "M12 17.27l5.18 3.12-1.37-5.9 4.59-3.97-6.04-.52L12 4.5 9.64 10l-6.04.52 4.59 3.97-1.37 5.9z";

function Star({ fill, size, gradId }: { fill: number; size: number; gradId: string }) {
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="block shrink-0" aria-hidden>
      <defs>
        <linearGradient id={gradId}>
          <stop offset={`${clamped * 100}%`} stopColor="#f59e0b" />
          <stop offset={`${clamped * 100}%`} stopColor="#e2e8f0" />
        </linearGradient>
      </defs>
      <path fill={`url(#${gradId})`} d={STAR_PATH} />
    </svg>
  );
}

/** Read-only average display (supports fractional fill). */
export function StarRatingDisplay({
  value,
  size = 16,
  className = "",
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  const base = useId();
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} fill={value - i} size={size} gradId={`${base}-${i}`} />
      ))}
      <span className="sr-only">{value.toFixed(1)} out of 5</span>
    </span>
  );
}

/** Interactive 1–5 star input. */
export function StarRatingInput({
  value,
  onChange,
  size = 28,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}) {
  const base = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="inline-flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Star fill={n <= shown ? 1 : 0} size={size} gradId={`${base}-${n}`} />
        </button>
      ))}
    </div>
  );
}
